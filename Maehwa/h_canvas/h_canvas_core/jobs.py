"""그림 저장과 대기열: images/{프리셋명}/{스타일명}/{캐릭터명}/{파일}. 한 번에 하나씩 차례로 그린다 (ComfyUI·NovelAI 모두).
대기열은 둘: 게임 화면이 청한 그림(실시간)과 팩 화면이 청한 그림(pack.html — 사전 생성·이미지 팩). 실시간 그림이 늘 먼저다 (2026-11-28 사용자 원칙 6).
팩 그림의 경로는 '@packs/<팩>/<파일>' — 게임 폴더의 packs/ 아래에 저장한다(게임이 packs/<팩>/pack.js로 읽는다).
같은 파일을 두 번 요청하면 하나로 합친다. 이미 있는 파일은 다시 그리지 않는다 — 다시 그리기(force)만 새로 그려 그 자리의 파일을 바꾼다.
고친 프롬프트는 그림 옆의 {파일}.prompt.json에 둔다 (게임 화면의 '프롬프트 수정' — 다시 그리기가 그것으로 그린다)."""

from __future__ import annotations

import json
import os
import re
import threading
import time
import traceback
from collections import deque
from typing import Any, Callable

from .webp import to_webp

IMAGE_EXTS = (".png", ".webp", ".jpg")
_BAD = re.compile(r'[\\/:*?"<>|\x00-\x1f]')


def safe_name(s: str) -> str:
    """폴더·파일 이름으로 쓸 수 없는 글자를 _로, 앞뒤 점·빈칸 없이, 60자까지 (src/browser/gen.ts와 같다)"""
    s = re.sub(r"^[\s.]+|[\s.]+$", "", _BAD.sub("_", str(s or "")))
    if len(s) > 60:  # 끝의 해시(-xxxx — 화면이 붙인 그림 구분)는 남긴다: 잘라서 떨어지면 다른 그림이 같은 파일이 된다
        m = re.search(r"-[0-9a-z]{1,13}$", s)
        tail = m.group(0) if m else ""
        s = re.sub(r"[\s.]+$", "", s[:60 - len(tail)]) + tail
    return s or "_"


def image_path(preset: str, style: str, who: str, name: str) -> str:
    # 그림 이름(화면이 만든 그림 키)은 자르지 않는다 — 키 전체가 그림의 정체다 (원작 그림 키, src/gen/prompt.ts imageName)
    return "/".join([safe_name(preset), safe_name(style), safe_name(who or "배경"), safe_key(name)])


def safe_key(s: str) -> str:
    """그림 키: 폴더·파일 이름으로 쓸 수 없는 글자만 _로 (자르지 않는다)"""
    return re.sub(r"^[\s.]+|[\s.]+$", "", _BAD.sub("_", str(s or ""))) or "_"


class Jobs:
    def __init__(self, images_dir: str, run: Callable[[dict], tuple[bytes, str]], packs_dir: str | None = None, on_saved: Callable[[str, str, dict], None] | None = None):
        self.images_dir = images_dir
        self.on_saved = on_saved  # 그림을 저장한 뒤 (경로·저장한 경로(확장자 포함)·요청) — 팩 그림이면 pack.js에 넣는다 (server.py)
        self.packs_dir = packs_dir  # 팩 그림을 둘 곳 (게임 폴더의 packs/) — '@packs/…' 경로
        self.low: deque[str] = deque()  # 팩 화면의 대기열 (실시간 대기열이 비었을 때만)
        self.run = run
        self.lock = threading.Lock()
        self.queue: deque[str] = deque()
        self.req: dict[str, dict] = {}
        self.state: dict[str, dict[str, Any]] = {}  # 경로 → { status: queued|running|error, error }
        self.done_count = 0
        self.degraded: dict[str, str] = {}  # 경로 → 물러서서 그린 까닭 (사람별 LoRA 대신 칸 프롬프트만 — MaidLife F-15). /status의 degraded
        self.wake = threading.Event()
        self.version = 0  # 그림 상태가 바뀔 때마다 오른다 (/wait — 화면이 바뀔 때까지 기다린다)
        self.changed = threading.Condition()
        threading.Thread(target=self._worker, daemon=True).start()

    def bump(self) -> None:
        """상태가 바뀌었다: 기다리는 요청(/wait)을 깨운다"""
        with self.changed:
            self.version += 1
            self.changed.notify_all()

    def wait(self, since: int, timeout: float = 20) -> int:
        """판이 since보다 커질 때까지 기다린다 (최대 timeout초). 지금 판을 돌려준다"""
        with self.changed:
            if self.version <= since:
                self.changed.wait(timeout)
            return self.version

    def file_of(self, rel: str) -> str | None:
        """images/ 아래의 실제 파일 (밖이면 None). '@packs/…'면 packs/ 아래"""
        if rel.startswith("@packs/"):
            if not self.packs_dir:
                return None
            base = os.path.realpath(self.packs_dir)
            rel = rel[len("@packs/"):]
        else:
            base = os.path.realpath(self.images_dir)
        abs_ = os.path.realpath(os.path.join(base, *rel.split("/")))
        return abs_ if abs_.startswith(base + os.sep) else None

    def find(self, rel_noext: str) -> str | None:
        for ext in IMAGE_EXTS:
            f = self.file_of(rel_noext + ext)
            if f and os.path.isfile(f):
                return rel_noext + ext
        return None

    def _done(self, have: str) -> dict:
        """다 그린 그림: 경로와 판(파일 시각 — 다시 그리면 바뀌어 브라우저가 옛 그림을 쓰지 않는다)"""
        f = self.file_of(have)
        rel = have.rsplit(".", 1)[0]
        note = self.degraded.get(rel)
        return {"status": "done", "path": have, "v": int(os.path.getmtime(f) * 1000) if f else 0, **({"degraded": note} if note else {})}

    def submit(self, rel_noext: str, req: dict, force: bool = False, lane: str = "live") -> dict:
        """force: 이미 있어도 다시 그린다 (다 그릴 때까지 옛 그림은 그대로 둔다). lane: live(게임 화면) | pack(팩 화면 — 실시간이 먼저)"""
        with self.lock:
            st = self.state.get(rel_noext)
            if st and st["status"] in ("queued", "running"):
                return {"status": st["status"], "position": self._position(rel_noext)}
        have = None if force else self.find(rel_noext)
        if have:
            return self._done(have)
        with self.lock:
            self.state[rel_noext] = {"status": "queued", **({"force": True} if force else {})}
            self.req[rel_noext] = req
            (self.low if lane == "pack" else self.queue).append(rel_noext)
        self.wake.set()
        self.bump()
        return {"status": "queued", "position": self._position(rel_noext)}

    def status(self, rel_noext: str) -> dict:
        with self.lock:
            st = self.state.get(rel_noext)
            if st and st["status"] in ("queued", "running"):  # 다시 그리는 중이면 옛 그림이 있어도 기다린다
                return {**st, "position": self._position(rel_noext)}
        have = self.find(rel_noext)
        if have and not (st and st["status"] == "error" and st.get("force")):
            return self._done(have)
        if not st:
            return {"status": "none"}
        return {**st, "position": self._position(rel_noext)}

    # 고친 프롬프트 (그림 옆의 .prompt.json): { positive, negative }
    def prompt_file(self, rel_noext: str) -> str | None:
        return self.file_of(rel_noext + ".prompt.json")

    def get_prompt(self, rel_noext: str) -> dict | None:
        f = self.prompt_file(rel_noext)
        if not f or not os.path.isfile(f):
            return None
        try:
            with open(f, encoding="utf-8") as fh:
                v = json.load(fh)
            return {"positive": str(v.get("positive", "")), "negative": str(v.get("negative", ""))}
        except (OSError, ValueError, AttributeError):
            return None

    def set_prompt(self, rel_noext: str, positive: str | None, negative: str | None = None) -> None:
        """positive가 None이면 지운다 (원본 프롬프트로)"""
        f = self.prompt_file(rel_noext)
        if not f:
            raise ValueError("경로가 images/ 밖이다")
        if positive is None:
            if os.path.isfile(f):
                os.remove(f)
            return
        os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, "w", encoding="utf-8") as fh:
            json.dump({"positive": positive, "negative": negative or ""}, fh, ensure_ascii=False, indent=1)

    def _position(self, rel: str) -> int:
        try:
            return list(self.queue).index(rel) + 1
        except ValueError:
            pass
        try:
            return len(self.queue) + list(self.low).index(rel) + 1  # 팩 그림은 실시간 그림 뒤
        except ValueError:
            return 0

    def summary(self) -> dict:
        with self.lock:
            running = [k for k, v in self.state.items() if v["status"] == "running"]
            return {"queued": len(self.queue), "packQueued": len(self.low), "running": running[0] if running else None, "done": self.done_count}

    def cancel(self, rels: list[str]) -> list[str]:
        """아직 그리기 시작하지 않은 요청만 대기열에서 뺀다 (그리는 중인 것은 그대로) — 지나간 장면의 그림 (개척도시 F-55)"""
        out: list[str] = []
        with self.lock:
            for rel in rels:
                lane = self.queue if rel in self.queue else self.low if rel in self.low else None
                if lane is not None and self.state.get(rel, {}).get("status") == "queued":
                    lane.remove(rel)
                    self.state.pop(rel, None)
                    self.req.pop(rel, None)
                    out.append(rel)
        if out:
            self.bump()
        return out

    def clear_queue(self) -> None:
        with self.lock:
            for k in self.queue:
                self.state.pop(k, None)
                self.req.pop(k, None)
            self.queue.clear()

    def clear_packs(self) -> int:
        """팩 화면의 대기열을 비운다 (멈춤 — 그리는 중인 한 장은 끝까지). 뺀 수"""
        with self.lock:
            n = len(self.low)
            for k in self.low:
                self.state.pop(k, None)
                self.req.pop(k, None)
            self.low.clear()
        if n:
            self.bump()
        return n

    def _worker(self) -> None:
        while True:
            with self.lock:
                rel = self.queue.popleft() if self.queue else self.low.popleft() if self.low else None  # 실시간 그림이 먼저 (원칙 6)
                if rel:
                    force = self.state.get(rel, {}).get("force", False)
                    self.state[rel] = {"status": "running", **({"force": True} if force else {})}
                    req = self.req.pop(rel)
            if rel:
                self.bump()
            if not rel:
                self.wake.wait(1)
                self.wake.clear()
                continue
            try:
                def progress(p: dict, rel: str = rel) -> None:  # ComfyUI의 진행(준비·샘플링·후처리 ratio/label 및 단계)을 그 그림의 상태에 — /status가 돌려준다
                    with self.lock:
                        st = self.state.get(rel)
                        if st and st.get("status") == "running":
                            cur = st.get("progress") if isinstance(st.get("progress"), dict) else {}
                            if isinstance(p.get("ratio"), (int, float)):
                                nxt = {
                                    "stage": str(p.get("stage") or cur.get("stage") or "start"),
                                    "ratio": round(max(float(cur.get("ratio") or 0.0), min(0.99, float(p["ratio"]))), 4),
                                    **({"label": str(p["label"])} if p.get("label") else ({"label": cur["label"]} if cur.get("label") else {})),
                                }
                                if p.get("stage") == "step" and p.get("max"):
                                    nxt["value"], nxt["max"] = int(p.get("value") or 0), int(p["max"])
                                elif cur.get("max") and nxt["stage"] == "step":
                                    nxt["value"], nxt["max"] = cur.get("value", 0), cur["max"]
                                st["progress"] = nxt
                            elif p.get("stage") == "step":
                                st["progress"] = {"stage": "step", "value": p["value"], "max": p["max"]}
                            elif "progress" not in st or st["progress"].get("stage") != "step":
                                st["progress"] = {"stage": "start"}
                    self.bump()
                run_req = {**req, "_path": rel, "_progress": progress}  # _path: 기록(logs/)에 남길 그림 경로
                data, ext = self.run(run_req)
                if run_req.get("_degraded"):  # 물러서서 그렸다 (MaidLife F-15)
                    self.degraded[rel] = str(run_req["_degraded"])
                else:
                    self.degraded.pop(rel, None)
                data, ext = to_webp(data, ext)  # webp로 저장 (2026-11-20 사용자 결정 — Pillow가 없으면 그대로)
                f = self.file_of(rel + "." + ext)
                if not f:
                    raise ValueError("저장할 경로가 images/ 밖이다")
                os.makedirs(os.path.dirname(f), exist_ok=True)
                tmp = f + ".part"
                with open(tmp, "wb") as out:
                    out.write(data)
                os.replace(tmp, f)
                for other in IMAGE_EXTS:  # 다시 그려 확장자가 바뀌었으면(옛 png → webp) 옛 파일을 지운다
                    o = self.file_of(rel + other)
                    if o and o != f and os.path.isfile(o):
                        os.remove(o)
                if self.on_saved:
                    try:
                        self.on_saved(rel, rel + "." + ext, req)
                    except Exception as e:  # noqa: BLE001 - 그림은 저장됐다: 목록 쓰기만 실패 (창에 남긴다)
                        print(f"H-Canvas: 그림 '{rel}'은 저장했지만 목록에 넣지 못했다 - {e}", flush=True)
                with self.lock:
                    self.state.pop(rel, None)
                    self.done_count += 1
                self.bump()
            except Exception as e:  # 오류는 그 그림에만 남기고 다음 그림으로
                msg = str(e) or e.__class__.__name__
                if not getattr(e, "quiet", False) and os.environ.get("CANVAS_DEBUG"):
                    traceback.print_exc()
                with self.lock:
                    self.state[rel] = {"status": "error", "error": msg, "at": time.time(), **({"force": True} if force else {})}
                self.bump()
