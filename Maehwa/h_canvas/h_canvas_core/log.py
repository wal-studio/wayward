"""ComfyUI·LLM 요청 기록 (H-Canvas가 ComfyUI·LLM 서버로 보내는 정보와 결과를 남긴다).

- ComfyUI:
  - 창(콘솔): 그림마다 몇 줄 — 어느 그림·워크플로·모델·시드·Steps·CFG·샘플러·크기·LoRA·프롬프트, 끝나면 걸린 시간이나 오류.
  - 파일: <데이터 폴더>/logs/comfy-YYYY-MM-DD.jsonl — 요청마다 한 줄(JSON): 위 값 + ComfyUI에 보낸 그래프 전체(graph) + 결과.
  값은 실제로 보낸 그래프에서 읽는다 (Custom 워크플로처럼 프리셋이 아닌 워크플로의 값을 쓰는 경우도 그대로).
- LLM:
  - 창(콘솔): 요청마다 몇 줄 — 종류(분류/서술/요약/시험)·모델·주소·메시지 수·입력/응답 앞부분·걸린 시간(첫 토큰)·오류.
  - 파일: <데이터 폴더>/logs/llm-YYYY-MM-DD.jsonl — 요청마다 한 줄(JSON): 보낸 messages·response_format·설정 + 받은 reply + 결과.
  API 키는 기록하지 않으며, 오류·응답 속 키도 가린다.
"""

from __future__ import annotations

import json
import os
import threading
import time
from typing import Any

LORA_TYPES = ("LoraLoader", "LoraLoaderModelOnly")


def describe(graph: dict, slots: dict) -> dict:
    """그래프에서 실제 값 읽기: 자리(slots: 이름 → [노드, 입력] 또는 seed는 그 목록)의 값과 LoRA 노드"""
    def at(slot: str) -> Any:
        a = slots.get(slot)
        if not a:
            return None
        if slot == "seed":
            a = a[0] if a else None
            if not a:
                return None
        node = graph.get(str(a[0]))
        v = node.get("inputs", {}).get(a[1]) if isinstance(node, dict) else None
        return None if isinstance(v, list) else v  # 다른 노드와 이은 칸이면 값이 아니다

    out = {k: at(k) for k in ("checkpoint", "text_encoder", "vae", "seed", "steps", "cfg", "sampler", "scheduler", "width", "height", "clip_skip", "positive", "negative")}
    out["loras"] = [{"name": n["inputs"].get("lora_name"), "strength": n["inputs"].get("strength_model")}
                    for n in graph.values() if isinstance(n, dict) and n.get("class_type") in LORA_TYPES]
    return {k: v for k, v in out.items() if v is not None and v != []}


class RequestLog:
    def __init__(self, data_dir: str, echo: bool = True):
        self.dir = os.path.join(data_dir, "logs")
        self.echo = echo
        self.lock = threading.Lock()

    def file(self) -> str:
        return os.path.join(self.dir, time.strftime("comfy-%Y-%m-%d.jsonl"))

    def llm_file(self) -> str:
        return os.path.join(self.dir, time.strftime("llm-%Y-%m-%d.jsonl"))

    def comfy_start(self, entry: dict) -> None:
        """ComfyUI 그림 생성 시작을 콘솔에 즉시 출력한다."""
        with self.lock:
            if not self.echo:
                return
            self._print_comfy_start({"time": time.strftime("%Y-%m-%d %H:%M:%S"), **entry})

    def comfy_stage(self, entry: dict) -> None:
        """ComfyUI 생성 도중 단계별 진행(GPU대기·대기열·노드 실행·샘플링·다운로드 등)을 콘솔에 즉시 출력한다."""
        with self.lock:
            if not self.echo:
                return
            self._print_comfy_stage({"time": time.strftime("%Y-%m-%d %H:%M:%S"), **entry})

    def nai_start(self, entry: dict) -> None:
        """NovelAI 그림 생성 시작을 콘솔에 즉시 출력한다."""
        with self.lock:
            if not self.echo:
                return
            t = time.strftime("%H:%M:%S")
            print(f"[{t}] NovelAI {'다시 그리기 ' if entry.get('regenerate') else ''}시작: {entry.get('path', '?')}", flush=True)

    def nai_done(self, entry: dict) -> None:
        """NovelAI 그림 생성 완료/오류를 콘솔에 출력한다."""
        with self.lock:
            if not self.echo:
                return
            t = time.strftime("%H:%M:%S")
            sec = entry.get("seconds", 0)
            if "error" in entry:
                print(f"[{t}] NovelAI 오류 ({sec:.1f}초): {entry.get('path', '?')} — {entry['error']}", flush=True)
            else:
                print(f"[{t}] NovelAI 완료 ({sec:.1f}초): {entry.get('path', '?')}", flush=True)

    def comfy(self, entry: dict) -> None:
        """한 요청: entry = { path, comfy, workflow, regenerate?, values(describe), graph, seconds?, error? }"""
        entry = {"time": time.strftime("%Y-%m-%d %H:%M:%S"), **entry}
        with self.lock:
            if self.echo:
                self._print(entry)
            try:
                os.makedirs(self.dir, exist_ok=True)
                with open(self.file(), "a", encoding="utf-8") as f:
                    f.write(json.dumps(entry, ensure_ascii=False) + "\n")
            except OSError as e:  # 기록을 못 남겨도 그림은 그린다
                print(f"  (기록 파일을 쓸 수 없다: {e})", flush=True)

    def llm_start(self, entry: dict) -> None:
        """LLM 요청 시작을 콘솔에 즉시 출력한다 (긴 대기 중에도 무엇이 진행 중인지 바로 확인)."""
        with self.lock:
            if not self.echo:
                return
            self._print_llm_start({"time": time.strftime("%Y-%m-%d %H:%M:%S"), **entry})

    def llm_progress(self, entry: dict) -> None:
        """LLM 요청이 오래 걸릴 때 중간 대기 상태(단계·슬롯)를 콘솔에 출력한다."""
        with self.lock:
            if not self.echo:
                return
            self._print_llm_progress({"time": time.strftime("%Y-%m-%d %H:%M:%S"), **entry})

    def llm(self, entry: dict) -> None:
        """LLM 한 요청: entry = { kind, id?, device?, url?, model?, priority?, temperature?, max_tokens?, messages?, response_format?, chars?, body_bytes?, enum_count?, phase?, queue_seconds?, connect_seconds?, head_seconds?, first_seconds?, seconds?, chunks?, reasoning_chars?, timings?, usage?, slots?, reply?, finish?, error?, code?, ok?, schema? }"""
        entry = {"time": time.strftime("%Y-%m-%d %H:%M:%S"), **entry}
        with self.lock:
            if self.echo:
                self._print_llm(entry)
            try:
                os.makedirs(self.dir, exist_ok=True)
                with open(self.llm_file(), "a", encoding="utf-8") as f:
                    f.write(json.dumps(entry, ensure_ascii=False) + "\n")
            except OSError as e:  # 기록을 못 남겨도 LLM 응답은 넘긴다
                print(f"  (기록 파일을 쓸 수 없다: {e})", flush=True)

    @staticmethod
    def _short(text: str, limit: int = 220) -> str:
        s = " ".join(text.split())
        return s if len(s) <= limit else s[:limit] + "…"

    @classmethod
    def _llm_input_preview(cls, kind: str, msgs: Any) -> str:
        if not isinstance(msgs, list) or not msgs:
            return ""
        last = next((m for m in reversed(msgs) if isinstance(m, dict) and m.get("role") == "user"), msgs[-1])
        content = last.get("content") if isinstance(last, dict) else None
        if not isinstance(content, str) or not content.strip():
            return ""
        if kind == "classify":
            for marker in ("[플레이어의 입력]", "[Player Input]"):
                idx = content.find(marker)
                if idx >= 0:
                    tail = content[idx + len(marker):].strip()
                    first_block = tail.split("\n\n", 1)[0].strip()
                    if first_block:
                        return cls._short(first_block, 200)
        elif kind == "write":
            for marker in ("[판정 결과]", "[Results]"):
                idx = content.find(marker)
                if idx >= 0:
                    tail = content[idx + len(marker):].strip()
                    first_block = tail.split("\n\n", 1)[0].strip()
                    if first_block:
                        return cls._short(first_block, 200)
        return cls._short(content, 200)

    @staticmethod
    def _llm_meta(e: dict) -> str:
        msgs = e.get("messages")
        n_msgs = len(msgs) if isinstance(msgs, list) else e.get("msg_count")
        size_txt = ""
        if isinstance(e.get("chars"), int):
            kb = f"/{e['body_bytes'] / 1024:.1f}KB" if isinstance(e.get("body_bytes"), int) else ""
            size_txt = f"{e['chars']:,}자{kb}"
        schema_txt = ""
        if isinstance(e.get("response_format"), dict) or e.get("has_schema"):
            ec = e.get("enum_count")
            schema_txt = f"json_schema(enum {ec})" if isinstance(ec, int) and ec > 0 else "json_schema"
        meta = [x for x in (
            f"메시지 {n_msgs}개" if isinstance(n_msgs, int) else "",
            size_txt,
            f"temp {e['temperature']}" if "temperature" in e else "",
            f"max {e['max_tokens']}" if "max_tokens" in e else "",
            schema_txt,
            "low" if e.get("priority") == "low" else "",
        ) if x]
        return " · ".join(meta)

    @staticmethod
    def _fmt_slots(slots: Any) -> str:
        if not isinstance(slots, list) or not slots:
            return ""
        parts = []
        for s in slots:
            if not isinstance(s, dict):
                continue
            sid = s.get("id", "?")
            state = "처리중" if s.get("busy") else "대기"
            bits = [x for x in (
                f"task={s['task']}" if s.get("task") is not None else "",
                f"prompt={s['prompt_n']}" if isinstance(s.get("prompt_n"), int) and s["prompt_n"] > 0 else "",
                f"proc={s['processed']}" if isinstance(s.get("processed"), int) and s["processed"] > 0 else "",
                f"cache={s['cache']}" if isinstance(s.get("cache"), int) and s["cache"] > 0 else "",
                f"dec={s['decoded']}" if isinstance(s.get("decoded"), int) and s["decoded"] > 0 else "",
            ) if x]
            if s.get("busy") or bits:
                parts.append(f"#{sid} {state}" + (f"({', '.join(bits)})" if bits else ""))
        return " | ".join(parts)

    @classmethod
    def _print_llm_start(cls, e: dict) -> None:
        kind = e.get("kind") or "chat"
        label = {"classify": "분류", "write": "서술", "summary": "요약", "test": "시험"}.get(kind, str(kind))
        rid = str(e.get("id") or "")
        info = [x for x in (
            e.get("url") or "",
            f"id={rid[:8]}" if rid else "",
            str(e["device"]) if e.get("device") and e.get("device") != "pc" else "",
        ) if x]
        lines = [f"[{e['time'][11:]}] LLM {label} 시작: {e.get('model') or '?'}" + (f"  ({', '.join(info)})" if info else "")]
        meta = cls._llm_meta(e)
        if meta:
            lines.append("  " + meta)
        prev = cls._llm_input_preview(kind, e.get("messages"))
        if prev:
            lines.append(f"  입력: {prev}")
        print("\n".join(lines), flush=True)

    @classmethod
    def _print_llm_progress(cls, e: dict) -> None:
        rid = str(e.get("id") or "")
        sec = e.get("seconds", 0)
        phase = e.get("phase") or "?"
        bits = [f"단계={phase}"]
        if isinstance(e.get("chunks"), int) and e["chunks"] > 0:
            bits.append(f"조각={e['chunks']}")
        if isinstance(e.get("reasoning_chars"), int) and e["reasoning_chars"] > 0:
            bits.append(f"생각={e['reasoning_chars']}자")
        sl = cls._fmt_slots(e.get("slots"))
        if sl:
            bits.append(f"슬롯: {sl}")
        tag = f"({rid[:8]}) " if rid else ""
        print(f"[{e['time'][11:]}]   … {tag}대기 {sec:.1f}초 · {' · '.join(bits)}", flush=True)

    @classmethod
    def _print_llm(cls, e: dict) -> None:
        kind = e.get("kind") or "chat"
        label = {"classify": "분류", "write": "서술", "summary": "요약", "test": "시험"}.get(kind, str(kind))
        rid = str(e.get("id") or "")
        info = [x for x in (
            e.get("url") or "",
            f"id={rid[:8]}" if rid else "",
            str(e["device"]) if e.get("device") and e.get("device") != "pc" else "",
        ) if x]
        head = f"[{e['time'][11:]}] LLM {label}: {e.get('model') or '?'}" + (f"  ({', '.join(info)})" if info else "")
        lines = [head]
        meta = cls._llm_meta(e)
        if meta:
            lines.append("  " + meta)
        prev = cls._llm_input_preview(kind, e.get("messages"))
        if prev:
            lines.append(f"  입력: {prev}")
        if isinstance(e.get("reply"), str) and e["reply"]:
            lines.append(f"  응답: {cls._short(e['reply'], 240)}")
        if isinstance(e.get("reasoning_chars"), int) and e["reasoning_chars"] > 0:
            lines.append(f"  (참고: reasoning_content {e['reasoning_chars']}자 수신됨)")
        phase_bits = [x for x in (
            f"대기 {e['queue_seconds']:.2f}초" if isinstance(e.get("queue_seconds"), (int, float)) and e["queue_seconds"] >= 0.05 else "",
            f"GPU대기 {e['gpu_wait_seconds']:.2f}초" if isinstance(e.get("gpu_wait_seconds"), (int, float)) and e["gpu_wait_seconds"] >= 0.05 else "",
            "ComfyUI VRAM 비움" if e.get("comfy_freed") else "",
            f"연결 {e['connect_seconds']:.2f}초" if isinstance(e.get("connect_seconds"), (int, float)) and e["connect_seconds"] >= 0.05 else "",
            f"헤더 {e['head_seconds']:.2f}초" if isinstance(e.get("head_seconds"), (int, float)) else "",
            f"첫토큰 {e['first_seconds']:.2f}초" if isinstance(e.get("first_seconds"), (int, float)) else "",
            f"조각 {e['chunks']}개" if isinstance(e.get("chunks"), int) and e["chunks"] > 0 else "",
        ) if x]
        if phase_bits:
            lines.append("  단계: " + " · ".join(phase_bits))
        tm = e.get("timings")
        us = e.get("usage")
        tok_bits = []
        if isinstance(tm, dict):
            if isinstance(tm.get("cache_n"), int):
                tok_bits.append(f"캐시 {tm['cache_n']}")
            if isinstance(tm.get("prompt_n"), int):
                p_tps = f", {tm['prompt_per_second']:.1f} tok/s" if isinstance(tm.get("prompt_per_second"), (int, float)) else ""
                p_ms = f"{tm['prompt_ms'] / 1000:.2f}초" if isinstance(tm.get("prompt_ms"), (int, float)) else ""
                p_ex = f" ({p_ms}{p_tps})" if (p_ms or p_tps) else ""
                tok_bits.append(f"프롬프트 {tm['prompt_n']}{p_ex}")
            if isinstance(tm.get("predicted_n"), int):
                g_tps = f", {tm['predicted_per_second']:.1f} tok/s" if isinstance(tm.get("predicted_per_second"), (int, float)) else ""
                g_ms = f"{tm['predicted_ms'] / 1000:.2f}초" if isinstance(tm.get("predicted_ms"), (int, float)) else ""
                g_ex = f" ({g_ms}{g_tps})" if (g_ms or g_tps) else ""
                tok_bits.append(f"생성 {tm['predicted_n']}{g_ex}")
        elif isinstance(us, dict):
            if isinstance(us.get("prompt_tokens"), int):
                tok_bits.append(f"프롬프트 {us['prompt_tokens']}")
            if isinstance(us.get("completion_tokens"), int):
                tok_bits.append(f"생성 {us['completion_tokens']}")
        if tok_bits:
            lines.append("  토큰: " + " · ".join(tok_bits))
        sl = cls._fmt_slots(e.get("slots"))
        if sl:
            lines.append(f"  슬롯: {sl}")
        sec = e.get("seconds", 0)
        if "error" in e:
            code = f", {e['code']}" if e.get("code") else ""
            ph = f", 단계={e['phase']}" if e.get("phase") else ""
            lines.append(f"  → 오류 ({sec:.1f}초{code}{ph}): {cls._short(str(e['error']), 240)}")
        elif kind == "test":
            lines.append(f"  → 완료 {sec:.1f}초 (연결={'성공' if e.get('ok') else '실패'}, 스키마={e.get('schema')})")
        else:
            extra = [x for x in (
                f"첫 토큰 {e['first_seconds']:.1f}초" if isinstance(e.get("first_seconds"), (int, float)) else "",
                str(e["finish"]) if e.get("finish") else "",
            ) if x]
            lines.append(f"  → 완료 {sec:.1f}초" + (f" ({', '.join(extra)})" if extra else ""))
        print("\n".join(lines), flush=True)

    @staticmethod
    def _print_comfy_start(e: dict) -> None:
        v = e.get("values", {})
        head = f"[{e['time'][11:]}] ComfyUI {'다시 그리기 ' if e.get('regenerate') else ''}생성 시작: {e.get('path', '?')}  (워크플로 {e.get('workflow', '?')}, {e.get('comfy', '')})"
        size = f"{v['width']}x{v['height']}" if "width" in v and "height" in v else ""
        samp = " · ".join(x for x in (
            f"시드 {v['seed']}" if "seed" in v else "", f"Steps {v['steps']}" if "steps" in v else "", f"CFG {v['cfg']}" if "cfg" in v else "",
            str(v.get("sampler", "")) + (f"/{v['scheduler']}" if "scheduler" in v else ""), size) if x)
        lines = [head]
        if samp:
            lines.append(f"  {samp}")
        print("\n".join(lines), flush=True)

    @staticmethod
    def _print_comfy_stage(e: dict) -> None:
        elapsed = e.get("elapsed")
        el = f"[{elapsed:.1f}초] " if isinstance(elapsed, (int, float)) else ""
        msg = str(e.get("message") or "")
        if not msg:
            return
        print(f"[{e['time'][11:]}]   · {el}{msg}", flush=True)

    @staticmethod
    def _print(e: dict) -> None:
        v = e.get("values", {})
        head = f"[{e['time'][11:]}] ComfyUI {'다시 그리기' if e.get('regenerate') else '요청'}: {e.get('path', '?')}  (워크플로 {e.get('workflow', '?')}, {e.get('comfy', '')})"
        model = " · ".join(str(v[k]) for k in ("checkpoint", "text_encoder", "vae") if k in v)
        size = f"{v['width']}x{v['height']}" if "width" in v and "height" in v else ""
        samp = " · ".join(x for x in (
            f"시드 {v['seed']}" if "seed" in v else "", f"Steps {v['steps']}" if "steps" in v else "", f"CFG {v['cfg']}" if "cfg" in v else "",
            str(v.get("sampler", "")) + (f"/{v['scheduler']}" if "scheduler" in v else ""), size, f"Clip Skip {v['clip_skip']}" if "clip_skip" in v else "") if x)
        lines = [head]
        if model:
            lines.append(f"  모델: {model}")
        if samp:
            lines.append(f"  {samp}")
        if v.get("loras"):
            lines.append("  LoRA: " + ", ".join(f"{l['name']}({l['strength']})" for l in v["loras"]))
        if "positive" in v:
            lines.append(f"  + {v['positive']}")
        if "negative" in v:
            lines.append(f"  - {v['negative']}")
        st = e.get("stages")
        if isinstance(st, dict):
            stage_labels = (
                ("gpu_wait", "GPU대기"),
                ("resolve", "파일확인"),
                ("queue", "대기열"),
                ("prepare", "준비"),
                ("sample", "샘플링"),
                ("post", "후처리"),
                ("download", "수신"),
            )
            bits = [f"{lbl} {st[k]:.2f}초" for k, lbl in stage_labels if isinstance(st.get(k), (int, float)) and st[k] >= 0.05]
            if bits:
                lines.append("  단계: " + " · ".join(bits))
        gw = f" (GPU대기 {e['gpu_wait_seconds']:.1f}초)" if not isinstance(st, dict) and isinstance(e.get("gpu_wait_seconds"), (int, float)) and e["gpu_wait_seconds"] >= 0.05 else ""
        if "error" in e:
            lines.append(f"  → 오류 ({e.get('seconds', 0):.1f}초){gw}: {e['error']}")
        else:
            lines.append(f"  → 완료 {e.get('seconds', 0):.1f}초{gw}")
        print("\n".join(lines), flush=True)
