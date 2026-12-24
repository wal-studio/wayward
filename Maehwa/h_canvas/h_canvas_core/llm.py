"""LLM 중계 (docs/LLM-MODE.md §8·§13 1단계 — 2026-12-01): 플레이어 PC의 OpenAI 호환 서버(llama.cpp server · LM Studio · Ollama · KoboldCpp)를 게임에 잇는다.

  POST /llm/config { url?, model?, key?, firstTokenMs?, totalMs? }  (관리 비밀, 로컬만) → GET과 같은 답
       url: comfy_origin 규칙 (scheme://host:port만, http(s)). 여기서 정한 주소가 곧 등록이다. "" → 지운다
       key: 상류 API 키 — 상태 폴더 llm-key.json에 { origin, key }로 (그 주소에만 보낸다). 주소가 바뀌고 같은 요청에 key가 없으면 지운다.
            평문 http로는 이 컴퓨터(루프백) 밖에 키를 두지도 보내지도 않는다. ASCII만. "" → 지운다. 모든 칸을 먼저 검사하고 쓴다 (다 되거나 아무것도 안 바뀐다)
  GET  /llm/config                    → { url, model, hasKey, firstTokenMs, totalMs }  (키는 돌려주지 않는다)
  GET  /llm/models                    → { models: [id…] }  (상류 GET /v1/models)
  POST /llm/test                      → { ok, models, schema: true|false|null, schemaError?, error?, code? }  (로컬만)
       schema: json_schema 응답이 읽히는 JSON인가 (null: 시험하지 못했다). 모델이 없으면 상류를 부르지 않고 code model_missing. 대기열은 TEST_WAIT초까지
  POST /llm/chat { id, messages[{role,content}], response_format?, temperature?, max_tokens?, priority?: "normal"|"low" }  (본문 CHAT_BODY_MAX까지 — 넘으면 413)
       → text/event-stream: 상류 SSE를 그대로 흘리고 닫는다 (Content-Length·chunked 없음 — 두 창구 모두 HTTP/1.0)
       상류 본문은 서버가 만든다: model(설정) · stream: true · messages · response_format · temperature · max_tokens(4096까지). 상류 길은 늘 /v1/chat/completions
  POST /llm/abort { id }              → { ok }  — 그 기기가 시작한 id만

  오류 (재감사 A8): JSON 답은 늘 { error, code }, 흐르는 중에는 SSE 'data: {"error": 글, "code": …}' 한 덩이를 보내고 닫는다 (앞에 빈 줄).
    code: not_configured(503) · model_missing(503) · queue_full(429) · device_busy(409) · upstream_unreachable(502) · upstream_http(502) ·
          bad_request(400·413) · timeout · aborted · truncated
    상류가 보낸 글은 이 PC(로컬)에만, 키는 ***로 가리고. 휴대폰에는 상태·code만 (A10)
  흐름 (A2·A3·A11): 멈춤은 표시만 하고 흐름을 맡은 스레드가 스스로 닫는다 (다른 스레드가 소켓을 닫지 않는다).
    - 대기 중·조용한 중·흐르는 중에 멈추면 aborted 덩이를 보내고 닫는다 (손님이 떠났으면 아무것도 보내지 않는다). 두 번째 HTTP 답은 없다.
    - 첫 응답 = 내용이 있는 첫 'data:' 줄 — firstTokenMs 안에 없으면 timeout. 그 뒤 data 줄 사이도 firstTokenMs까지. 전체는 totalMs (대기 포함).
    - 상류가 'data: [DONE]' 없이 끝나거나 chunked가 깨지면 truncated.
    - 흐르기 시작하면 이 PC의 손님 소켓에 보내기 기한 SEND_TIMEOUT초 (읽지 않는 손님에 붙잡히지 않게 — A9).
  - 상류 요청은 H-Canvas마다 한 번에 하나 (FIFO — QUEUE_MAX). 기기마다 하나 (대기 포함 — 둘째는 409). 멈춘 요청은 기기 자리를 곧 비운다 (새 요청이 409를 받지 않게 — A7).
  - 원격 연결 기한 (원격 창구): 흐름 시작·상류에 보낼 때·조각을 실제로 보냈을 때만 늘린다 (조용하면 늘리지 않는다), 상한은 totalMs.
  - 상류는 원시 소켓 + select (http.client는 읽기 기한 뒤 엉클어진다). 머리 상한 MAX_HEAD, 이상한 chunk 크기는 truncated. 그림 대기열(jobs)과는 따로다.
"""

from __future__ import annotations

import ipaddress
import json
import os
import re
import select
import socket
import ssl
import threading
import time
import urllib.parse
from collections import deque
from typing import Any, Callable

MAX_TOKENS = 4096
QUEUE_MAX = 8  # 기다릴 수 있는 요청 수 (한 H-Canvas — 넘으면 429 queue_full)
POLL = 0.25
FIRST_DEFAULT = 120_000  # 첫 호출은 모델을 올리느라 오래 걸릴 수 있다
TOTAL_DEFAULT = 300_000
MS_MIN, MS_MAX = 1000, 3_600_000
ROLES = ("system", "user", "assistant")
CHAT_BODY_MAX = 2 * 1024 * 1024  # /llm/chat 본문 상한 (두 창구 모두 — 감사 선택 5)
MAX_HEAD = 64 * 1024  # 상류 답 머리 상한
LINE_MAX = 1024 * 1024  # 흐름의 한 줄 상한 — 넘으면 truncated (R16)
END_GRACE = 1.0  # [DONE]·finish_reason을 본 뒤 남은 것을 기다리는 최대 초 (R9)
SEND_TIMEOUT = 30.0  # 흐르기 시작한 뒤 손님 소켓에 보내기 기한 (A9)
TEST_WAIT = 10.0  # /llm/test가 대기열에서 기다리는 최대 초 (A6)
SUPERSEDE_WAIT = 1.0  # 멈춘 앞 요청이 자리를 비우기를 기다리는 최대 초 (A7)
IDLE_MIN = 30.0  # 원격 연결: 아무것도 보내지 않아도 버티는 최소 초 (흐름 시작·상류에 보낼 때·조각을 보낼 때 새로)
LOG_REPLY_MAX = 256 * 1024  # 기록 파일(logs/llm-날짜.jsonl)에 모을 응답 글 상한
PROGRESS_EVERY = 15.0  # 긴 대기 시 콘솔에 중간 상태(단계·슬롯)를 찍는 간격(초)

STATUS = {"not_configured": 503, "model_missing": 503, "queue_full": 429, "device_busy": 409, "upstream_unreachable": 502,
          "upstream_http": 502, "bad_request": 400, "timeout": 504, "aborted": 409, "truncated": 502}


# 생각(reasoning) 끄기 (2026-12-02 실제 시험: Gemma 4가 답 전에 생각을 길게 써서 짧은 답·JSON이 늦거나 잘렸다).
#   llama.cpp·vLLM의 chat_template_kwargs 관례 — 모르는 서버는 이 칸을 무시한다. LLM 모드는 빠른 짧은 답이 필요하다
NO_THINKING: dict[str, Any] = {"chat_template_kwargs": {"enable_thinking": False}}


class LlmError(Exception):
    """code: 위 STATUS의 열쇠. detail: 상류가 보낸 글 (이 PC에만 보인다 — 키는 가린다)"""

    def __init__(self, code: str, msg: str, detail: str = "", status: int | None = None):
        super().__init__(msg)
        self.code = code
        self.detail = detail
        self.status = status or STATUS.get(code, 400)

    def text(self, local: bool) -> str:
        return f"{self} — {self.detail}" if local and self.detail else str(self)


def trim(t: str, n: int = 300) -> str:
    t = re.sub(r"\s+", " ", str(t or "")).strip()
    return t if len(t) <= n else t[:n] + "…"


def loopback(origin: str) -> bool:
    h = (urllib.parse.urlparse(origin).hostname or "").lower()
    if h == "localhost":
        return True
    try:
        return ipaddress.ip_address(h).is_loopback
    except ValueError:
        return False


def key_ok_for(origin: str) -> bool:
    """이 주소에 키를 둬도(보내도) 되나: https이거나 이 컴퓨터(평문 http로 밖에 키를 보내지 않는다 — A1)"""
    return urllib.parse.urlparse(origin).scheme == "https" or loopback(origin)


class Upstream:
    """상류 HTTP(S) 요청 하나 — 원시 소켓. 이 객체는 만든 스레드만 쓰고 닫는다 (A2)"""

    def __init__(self, origin: str, method: str, path: str, body: bytes | None, key: str, connect_s: float = 10.0):
        u = urllib.parse.urlparse(origin)
        self.host, self.port = u.hostname or "127.0.0.1", u.port or (443 if u.scheme == "https" else 80)
        s = socket.create_connection((self.host, self.port), timeout=connect_s)
        if u.scheme == "https":
            s = ssl.create_default_context().wrap_socket(s, server_hostname=self.host)
        self.sock = s
        host = f"[{self.host}]" if ":" in self.host else self.host  # IPv6는 [ ] (A14)
        head = [f"{method} {path} HTTP/1.1", f"Host: {host}:{self.port}", "Connection: close", "Accept: application/json, text/event-stream"]
        if key:
            head.append(f"Authorization: Bearer {key}")
        if body is not None:
            head += ["Content-Type: application/json", f"Content-Length: {len(body)}"]
        s.settimeout(connect_s)
        s.sendall(("\r\n".join(head) + "\r\n\r\n").encode("latin-1") + (body or b""))
        s.settimeout(0)  # 이제부터는 select로
        self.buf = b""
        self.status = 0
        self.headers: dict[str, str] = {}
        self.chunked = False
        self.left: int | None = None  # Content-Length가 있으면 남은 바이트
        self.eof = False
        self.chunk_left = -1  # chunked: 지금 조각에서 남은 바이트 (-1: 크기 줄을 기다린다 · -2: 조각 끝의 CRLF)
        self.done = False
        self.clean = False  # 끝을 제대로 맺었나 (chunked 0 조각 · Content-Length를 다 받음)

    def close(self) -> None:
        try:
            self.sock.close()
        except OSError:
            pass

    def _fill(self, wait: float) -> bool:
        """wait초까지 받아 buf에 더한다. 닫혔으면 eof. 무언가 받았으면 True"""
        if self.eof:
            return False
        try:
            if self.sock.fileno() < 0:
                self.eof = True
                return False
            pending = isinstance(self.sock, ssl.SSLSocket) and self.sock.pending()
            if not pending:
                r, _, _ = select.select([self.sock], [], [], wait)
                if not r:
                    return False
            data = self.sock.recv(65536)
        except (ssl.SSLWantReadError, BlockingIOError):
            return False
        except (OSError, ValueError):  # 닫힌 fd도 (A2)
            self.eof = True
            return False
        if not data:
            self.eof = True
            return False
        self.buf += data
        return True

    def read_head(self, wait: float) -> bool:
        """머리를 다 받았으면 True (status·headers). wait초 동안 못 받으면 False"""
        while b"\r\n\r\n" not in self.buf:
            if len(self.buf) > MAX_HEAD:
                raise LlmError("upstream_http", "LLM 서버의 답 머리가 너무 큽니다")
            if not self._fill(wait):
                if self.eof:
                    raise LlmError("upstream_unreachable", "LLM 서버가 답 없이 연결을 닫았습니다")
                return False
        head, self.buf = self.buf.split(b"\r\n\r\n", 1)
        if len(head) > MAX_HEAD:
            raise LlmError("upstream_http", "LLM 서버의 답 머리가 너무 큽니다")
        lines = head.decode("latin-1").split("\r\n")
        m = re.match(r"^HTTP/\d\.\d (\d{3})", lines[0])
        if not m:
            raise LlmError("upstream_http", "LLM 서버의 답이 HTTP가 아닙니다")
        self.status = int(m.group(1))
        for ln in lines[1:]:
            k, _, v = ln.partition(":")
            self.headers[k.strip().lower()] = v.strip()
        self.chunked = "chunked" in self.headers.get("transfer-encoding", "").lower()
        if not self.chunked and re.fullmatch(r"\d{1,15}", self.headers.get("content-length", "")):
            self.left = int(self.headers["content-length"])
        return True

    def _broken(self, out: bytes) -> bytes:
        """chunked가 깨졌다: 이미 푼 것은 돌려주고, 다음에 읽을 때 truncated (A3)"""
        self.broken = True
        self.buf = b""
        if not out:
            raise LlmError("truncated", "LLM 서버의 답이 중간에 깨졌습니다")
        return out

    def _dechunk(self) -> bytes:
        """buf에서 chunked 본문을 풀어 낸 만큼 (끝 조각 0이면 done·clean). 이상한 크기는 LlmError truncated (A14)"""
        if getattr(self, "broken", False):
            raise LlmError("truncated", "LLM 서버의 답이 중간에 깨졌습니다")
        out = b""
        while not self.done:
            if self.chunk_left == -1:  # 크기 줄
                i = self.buf.find(b"\r\n")
                if i < 0:
                    if len(self.buf) > 1024:
                        return self._broken(out)
                    break
                line, self.buf = self.buf[:i], self.buf[i + 2:]
                size_s = line.split(b";")[0].strip()
                if not re.fullmatch(rb"[0-9a-fA-F]{1,8}", size_s):
                    return self._broken(out)
                size = int(size_s, 16)
                if size == 0:
                    self.done = self.clean = True
                    break
                self.chunk_left = size
            elif self.chunk_left == -2:  # 조각 끝의 CRLF
                if len(self.buf) < 2:
                    break
                if self.buf[:2] != b"\r\n":
                    return self._broken(out)
                self.buf = self.buf[2:]
                self.chunk_left = -1
            else:
                take = self.buf[:self.chunk_left]
                if not take:
                    break
                out += take
                self.buf = self.buf[len(take):]
                self.chunk_left -= len(take)
                if self.chunk_left == 0:
                    self.chunk_left = -2
        return out

    def _take(self) -> bytes:
        if self.chunked:
            return self._dechunk()
        out, self.buf = self.buf, b""
        if self.left is not None:
            out = out[:self.left]
            self.left -= len(out)
            if self.left <= 0:
                self.done = self.clean = True
        return out

    def read_some(self, wait: float) -> bytes | None:
        """본문 조각 (chunked는 풀어서). wait초 안에 온 것이 없으면 b"", 끝이면 None"""
        if self.done:
            return None
        out = self._take()
        if not out and not self.done:
            if self.eof:
                self.done = True
            else:
                self._fill(wait)
                out = self._take()
                if not out and self.eof and not self.buf:
                    self.done = True
        if self.done and not out:
            return None
        return out

    def read_all(self, until: float, limit: int = 4 << 20, stop: Callable[[], bool] | None = None) -> bytes:
        """끝까지 (until 시각까지). 넘으면 LlmError timeout, stop()이 참이면 LlmError aborted (감사 S5-6)"""
        out = b""
        while True:
            if stop and stop():
                raise LlmError("aborted", "멈췄습니다")
            if time.time() > until:
                raise LlmError("timeout", "LLM 서버가 제때 답하지 않았습니다")
            if not self.status and not self.read_head(POLL):
                continue
            c = self.read_some(POLL)
            if c is None:
                return out
            out += c
            if len(out) > limit:
                raise LlmError("upstream_http", "LLM 서버의 답이 너무 큽니다")


class Llm:
    def __init__(self, state_dir: str, origin_of: Callable[[str], str | None], log: Any = None, gpu: Any = None, llama: Any = None):
        self.state_dir = state_dir
        self.file = os.path.join(state_dir, "llm.json")
        self.key_file = os.path.join(state_dir, "llm-key.json")
        self.origin_of = origin_of  # server.comfy_origin (주소 규칙이 같다)
        self.log = log  # RequestLog (콘솔 + logs/llm-YYYY-MM-DD.jsonl)
        self.gpu = gpu  # LocalGpuGate (로컬 ComfyUI↔LLM GPU 직렬화 + ComfyUI /free)
        self.llama = llama  # LlamaManager (내장 llama-server 실행 + GGUF 모델 관리)
        self.lock = threading.RLock()
        self.cond = threading.Condition(self.lock)
        self.queue: deque[str] = deque()  # 일반(대화) 기다리는 요청 (차례) — 맨 앞이 다음
        self.low_queue: deque[str] = deque()  # 낮은 우선순위(요약 등) 대기열 — 일반 대기열이 비었을 때만 실행
        self.priorities: dict[str, str] = {}  # "dev\nrid" → "normal" | "low"
        self.running: str | None = None  # 지금 상류에 나간 요청
        self.inflight: dict[str, str] = {}  # 기기 → 그 기기의 진행 중 id (대기 포함)
        self.aborted: set[tuple[str, str]] = set()  # (기기, id) 멈춰 달라고 한 것 (흐름 스레드가 보고 스스로 닫는다)

    # ── 설정 ──
    def _read(self, f: str) -> dict:
        try:
            with open(f, encoding="utf-8") as fh:
                d = json.load(fh)
            return d if isinstance(d, dict) else {}
        except (OSError, ValueError):
            return {}

    def _write(self, f: str, d: dict) -> None:
        os.makedirs(self.state_dir, exist_ok=True)
        with open(f + ".part", "w", encoding="utf-8") as fh:
            json.dump(d, fh, ensure_ascii=False)
        os.replace(f + ".part", f)

    def settings(self) -> dict:
        d = self._read(self.file)
        ms = lambda k, dflt: int(d[k]) if isinstance(d.get(k), int) and MS_MIN <= d[k] <= MS_MAX else dflt  # noqa: E731
        url = d.get("url") if isinstance(d.get("url"), str) else ""
        model = d.get("model") if isinstance(d.get("model"), str) else ""
        raw_mode = d.get("mode")
        if raw_mode in ("builtin", "external"):
            mode = raw_mode
        else:
            mode = "builtin" if (not url and self.llama and self.llama.available()) else "external"
        models_dir = d.get("modelsDir") if isinstance(d.get("modelsDir"), str) else ""
        builtin_model = d.get("builtinModel") if isinstance(d.get("builtinModel"), str) else ""
        ctx = d.get("ctxSize")
        ctx_size = int(ctx) if isinstance(ctx, int) and not isinstance(ctx, bool) and 1024 <= ctx <= 65536 else 8192
        gl = d.get("gpuLayers")
        gpu_layers = str(gl) if isinstance(gl, str) and (gl == "auto" or gl.isdigit()) else "auto"
        vm = d.get("vramMode")
        vram_mode = vm if vm in ("reserve", "limit", "comfy") else "reserve"
        vr = d.get("vramReserveMB")
        vram_reserve = int(vr) if isinstance(vr, int) and not isinstance(vr, bool) and 0 <= vr <= 131072 else 2560
        vl = d.get("vramLimitMB")
        vram_limit = int(vl) if isinstance(vl, int) and not isinstance(vl, bool) and 0 <= vl <= 131072 else 0
        flash_attn = True if "flashAttn" not in d else bool(d.get("flashAttn"))
        unload = bool(d.get("unloadOnImage"))
        fcl = d.get("freeComfyOnLlm")
        free_comfy = fcl if fcl in ("auto", "on", "off") else "auto"
        return {
            "mode": mode,
            "url": url,
            "model": model,
            "builtinModel": builtin_model,
            "modelsDir": models_dir,
            "ctxSize": ctx_size,
            "gpuLayers": gpu_layers,
            "vramMode": vram_mode,
            "vramReserveMB": vram_reserve,
            "vramLimitMB": vram_limit,
            "flashAttn": flash_attn,
            "unloadOnImage": unload,
            "freeComfyOnLlm": free_comfy,
            "firstTokenMs": ms("firstTokenMs", FIRST_DEFAULT),
            "totalMs": ms("totalMs", TOTAL_DEFAULT),
        }

    def key(self, origin: str | None = None) -> str:
        """그 주소(없으면 지금 설정한 주소)에 보낼 키. 키를 정한 주소와 다르거나, 평문 http로 이 컴퓨터 밖이면 없다 (A1)"""
        d = self._read(self.key_file)
        k, o = d.get("key"), d.get("origin")
        if d and not isinstance(o, str):  # 주소가 없는 옛 꼴 (R15): 어느 주소의 키인지 모른다 — 지운다
            try:
                os.remove(self.key_file)
            except OSError:
                pass
            return ""
        origin = origin if origin is not None else self.settings()["url"]
        if not isinstance(k, str) or not k or not isinstance(o, str) or o != origin or not key_ok_for(origin):
            return ""
        return k

    def public(self) -> dict:
        from .llama_mgr import default_models_dir
        st = self.settings()
        return {
            **st,
            "hasKey": bool(self.key()),
            "defaultModelsDir": default_models_dir(),
            "builtinAvailable": bool(self.llama and self.llama.available()),
            "builtinStatus": self.llama.status() if self.llama else {"available": False, "running": False, "starting": False, "port": 0, "url": "", "model": "", "backend": "", "error": ""},
        }

    def set_config(self, b: dict) -> dict:
        """모든 칸을 먼저 검사한다 — 하나라도 틀리면 아무것도 바꾸지 않는다 (A13)"""
        bad = lambda what: LlmError("bad_request", what)  # noqa: E731
        cur = self._read(self.file)
        new = dict(cur)
        if "mode" in b:
            mv = b["mode"]
            if mv not in ("builtin", "external"):
                raise bad("실행 방식(mode)은 builtin 또는 external만 쓸 수 있습니다")
            new["mode"] = mv
        if "builtinModel" in b:
            bm = b["builtinModel"]
            if bm is not None and (not isinstance(bm, str) or len(bm) > 260 or any(ord(c) < 32 for c in bm)):
                raise bad("내장 모델 이름이 올바르지 않습니다")
            new["builtinModel"] = (bm or "").strip()
        if "modelsDir" in b:
            md = b["modelsDir"]
            if md is not None and (not isinstance(md, str) or len(md) > 500 or any(ord(c) < 32 for c in md)):
                raise bad("모델 폴더 경로가 올바르지 않습니다")
            from .dl_hosts import network_path
            if network_path(md):  # 감사 M3: \\서버 폴더를 열면 Windows가 로그인 정보를 보낼 수 있다
                raise bad("모델 폴더에 네트워크 경로(\\\\서버\\…)는 쓸 수 없습니다. 드라이브 문자(예: Z:\\)로 연결해 씁니다")
            new["modelsDir"] = (md or "").strip().strip('"')
        if "ctxSize" in b:
            cs = b["ctxSize"]
            if cs is None:
                new.pop("ctxSize", None)
            elif not isinstance(cs, int) or isinstance(cs, bool) or not 1024 <= cs <= 65536:
                raise bad("컨텍스트 길이는 1024에서 65536 사이로 넣습니다")
            else:
                new["ctxSize"] = cs
        if "gpuLayers" in b:
            gl = b["gpuLayers"]
            if gl in (None, "", "auto"):
                new["gpuLayers"] = "auto"
            elif isinstance(gl, int) and not isinstance(gl, bool) and 0 <= gl <= 999:
                new["gpuLayers"] = str(gl)
            elif isinstance(gl, str) and gl.strip().isdigit() and 0 <= int(gl.strip()) <= 999:
                new["gpuLayers"] = gl.strip()
            else:
                raise bad("GPU 레이어는 auto 또는 0 이상 숫자로 넣습니다")
        if "vramMode" in b:
            vm = b["vramMode"]
            if vm not in ("reserve", "limit", "comfy"):
                raise bad("VRAM 모드(vramMode)는 reserve · limit · comfy 중 하나입니다")
            new["vramMode"] = vm
        for k, what in (("vramReserveMB", "남길 VRAM"), ("vramLimitMB", "최대 할당 VRAM")):
            if k in b:
                v = b[k]
                if v is None:
                    new.pop(k, None)
                elif not isinstance(v, int) or isinstance(v, bool) or not 0 <= v <= 131072:
                    raise bad(f"{what} 값은 0에서 131072(MB) 사이 정수로 넣습니다")
                else:
                    new[k] = v
        if "flashAttn" in b:
            new["flashAttn"] = bool(b["flashAttn"])
        if "unloadOnImage" in b:
            new["unloadOnImage"] = bool(b["unloadOnImage"])
        if "freeComfyOnLlm" in b:
            fcl = b["freeComfyOnLlm"]
            if fcl not in ("auto", "on", "off"):
                raise bad("ComfyUI VRAM 비우기(freeComfyOnLlm)는 auto · on · off 중 하나입니다")
            new["freeComfyOnLlm"] = fcl
        if "url" in b:
            u = b["url"]
            if u in (None, ""):
                new["url"] = ""
            else:
                o = self.origin_of(u) if isinstance(u, str) else None
                if not o:
                    raise bad("LLM 주소가 올바르지 않습니다 — http(s)://주소:포트 꼴로 넣습니다 (경로·쿼리 없이)")
                new["url"] = o  # 여기서 정한 주소가 등록이다 (관리 비밀이 붙은 요청 — 로컬만)
        if "model" in b:
            m = b["model"]
            if m is not None and (not isinstance(m, str) or len(m) > 200 or any(ord(c) < 32 for c in m)):
                raise bad("모델 이름이 올바르지 않습니다")
            new["model"] = m or ""
        for k, what in (("firstTokenMs", "첫 응답 기다림"), ("totalMs", "전체 기다림")):
            if k in b:
                v = b[k]
                if v is None:  # 비우면 기본값으로 (화면이 빈 칸을 null로 보낸다)
                    new.pop(k, None)
                    continue
                if not isinstance(v, int) or isinstance(v, bool) or not MS_MIN <= v <= MS_MAX:
                    raise bad(f"{what} 시간은 1초에서 1시간 사이로 넣습니다")
                new[k] = v
        f_ms = new.get("firstTokenMs") if isinstance(new.get("firstTokenMs"), int) else FIRST_DEFAULT
        t_ms = new.get("totalMs") if isinstance(new.get("totalMs"), int) else TOTAL_DEFAULT
        if f_ms > t_ms:
            raise bad("첫 응답 기다림이 전체 기다림보다 깁니다")
        url = new.get("url") if isinstance(new.get("url"), str) else ""
        key_action = None  # None: 그대로 · "": 지운다 · 글: 그 키로
        if "key" in b:
            k = b["key"]
            if k in (None, ""):
                key_action = ""
            else:
                if not isinstance(k, str) or len(k) > 4096 or not all(33 <= ord(c) <= 126 for c in k):
                    raise bad("API 키는 빈칸 없이 영문·숫자·기호(ASCII)로만 넣습니다")
                if not url:
                    raise bad("API 키를 넣으려면 LLM 주소를 먼저 정합니다")
                if not key_ok_for(url):
                    raise bad("이 컴퓨터 밖의 LLM 서버에는 http로 API 키를 보내지 않습니다 — https 주소를 씁니다")
                key_action = k
        elif url != (cur.get("url") or ""):
            key_action = ""  # 주소가 바뀌었는데 키를 함께 주지 않았다: 옛 주소의 키는 버린다 (A1)
        self._write(self.file, new)
        if key_action == "":
            try:
                os.remove(self.key_file)
            except OSError:
                pass
        elif key_action is not None:
            self._write(self.key_file, {"origin": url, "key": key_action})
        if self.llama:
            st_after = self.settings()
            if st_after["mode"] == "external":
                self.llama.stop()
            elif st_after["mode"] == "builtin" and st_after["builtinModel"]:
                # 내장 모드 설정이 저장되면 즉시 백그라운드에서 llama-server를 자동 기동(또는 새 설정으로 재기동)한다 (2026-12-04)
                self.llama.trigger_start_async(
                    st_after["modelsDir"],
                    st_after["builtinModel"],
                    st_after["ctxSize"],
                    st_after["gpuLayers"],
                    st_after["vramMode"],
                    st_after["vramReserveMB"],
                    st_after["vramLimitMB"],
                    st_after["flashAttn"],
                    reason="설정 변경으로 자동 기동",
                )
        return self.public()

    def auto_start_builtin(self) -> bool:
        """H-Canvas 기동 시: 내장 LLM 모드와 모델이 설정되어 있으면 백그라운드에서 llama-server를 자동 기동한다."""
        if not self.llama:
            return False
        st = self.settings()
        if st["mode"] != "builtin" or not st["builtinModel"]:
            return False
        return self.llama.trigger_start_async(
            st["modelsDir"],
            st["builtinModel"],
            st["ctxSize"],
            st["gpuLayers"],
            st["vramMode"],
            st["vramReserveMB"],
            st["vramLimitMB"],
            st["flashAttn"],
            reason="H-Canvas 시작 자동 기동",
        )

    def redact(self, t: str) -> str:
        """상류 글 속의 키를 가린다 (A10)"""
        k = self._read(self.key_file).get("key")
        return t.replace(k, "***") if isinstance(k, str) and k else t

    def _log(self, entry: dict[str, Any]) -> None:
        if not self.log:
            return
        try:
            self.log.llm(entry)
        except Exception:  # noqa: BLE001 - 기록 오류가 LLM 중계를 막지 않게
            pass

    def _log_start(self, entry: dict[str, Any]) -> None:
        if not self.log or not hasattr(self.log, "llm_start"):
            return
        try:
            self.log.llm_start(entry)
        except Exception:  # noqa: BLE001
            pass

    def _log_progress(self, entry: dict[str, Any]) -> None:
        if not self.log or not hasattr(self.log, "llm_progress"):
            return
        try:
            self.log.llm_progress(entry)
        except Exception:  # noqa: BLE001
            pass

    @staticmethod
    def _enum_count(rf: Any) -> int | None:
        if not isinstance(rf, dict):
            return None
        try:
            en = rf.get("json_schema", {}).get("schema", {}).get("properties", {}).get("actions", {}).get("items", {}).get("enum")
            return len(en) if isinstance(en, list) else None
        except AttributeError:
            return None

    @staticmethod
    def _keep_timings(raw: Any) -> dict[str, Any] | None:
        if not isinstance(raw, dict):
            return None
        keys = ("cache_n", "prompt_n", "prompt_ms", "prompt_per_second", "predicted_n", "predicted_ms", "predicted_per_second")
        out = {k: raw[k] for k in keys if isinstance(raw.get(k), (int, float)) and not isinstance(raw.get(k), bool)}
        return out or None

    @staticmethod
    def _keep_usage(raw: Any) -> dict[str, Any] | None:
        if not isinstance(raw, dict):
            return None
        keys = ("prompt_tokens", "completion_tokens", "total_tokens")
        out = {k: raw[k] for k in keys if isinstance(raw.get(k), int) and not isinstance(raw.get(k), bool)}
        return out or None

    def _probe_slots(self, st: dict) -> list[dict[str, Any]] | None:
        """루프백 llama-server의 /slots 상태를 짧게 조회한다 (최적화·타임아웃 원인 진단용). 실패 시 조용히 None."""
        url = st.get("url") or ""
        if not url or not loopback(url):
            return None
        up: Upstream | None = None
        try:
            up = Upstream(url, "GET", "/slots", None, self.key(url), connect_s=0.4)
            raw = up.read_all(time.time() + 0.7, 128 << 10)
            if up.status != 200:
                return None
            data = json.loads(raw)
            if not isinstance(data, list):
                return None
            out: list[dict[str, Any]] = []
            for s in data:
                if not isinstance(s, dict):
                    continue
                nt_list = s.get("next_token")
                nt = nt_list[0] if isinstance(nt_list, list) and nt_list and isinstance(nt_list[0], dict) else {}
                out.append({
                    "id": s.get("id"),
                    "busy": bool(s.get("is_processing")),
                    "task": s.get("id_task"),
                    "n_ctx": s.get("n_ctx"),
                    "prompt_n": s.get("n_prompt_tokens"),
                    "processed": s.get("n_prompt_tokens_processed"),
                    "cache": s.get("n_prompt_tokens_cache"),
                    "decoded": nt.get("n_decoded"),
                })
            return out
        except Exception:  # noqa: BLE001
            return None
        finally:
            if up:
                up.close()

    def _need(self, model: bool = True) -> dict:
        st = self.settings()
        if st["mode"] == "builtin":
            if not self.llama or not self.llama.available():
                raise LlmError("not_configured", "내장 llama-server가 없습니다 — LLM 설정에서 외부 서버를 쓰거나 게임을 다시 내보내세요")
            if model and not st["builtinModel"]:
                raise LlmError("model_missing", "LLM 모델을 먼저 고르거나 다운로드하세요 (LLM 설정)")
            if not model:
                return st
            try:
                url, mname = self.llama.ensure_running(
                    st["modelsDir"],
                    st["builtinModel"],
                    st["ctxSize"],
                    st["gpuLayers"],
                    st["vramMode"],
                    st["vramReserveMB"],
                    st["vramLimitMB"],
                    st["flashAttn"],
                )
            except RuntimeError as e:
                raise LlmError("upstream_unreachable", str(e)) from None
            return {**st, "url": url, "model": mname}
        if not st["url"]:
            raise LlmError("not_configured", "LLM 주소를 아직 정하지 않았습니다 (LLM 설정)")
        if model and not st["model"]:
            raise LlmError("model_missing", "모델을 고르세요")
        return st

    def on_before_comfy(self) -> None:
        """ComfyUI 이미지 생성 직전 훅: unloadOnImage가 켜져 있으면 내장 llama-server를 내려 VRAM을 비운다."""
        if not self.llama:
            return
        st = self.settings()
        if st["mode"] == "builtin" and st["unloadOnImage"]:
            self.llama.stop()

    def should_free_comfy(self) -> bool:
        """로컬 LLM 실행 전 ComfyUI POST /free로 VRAM을 비워야 하는지 판단한다.
        - on: 항상 비움 · off: 비우지 않음
        - auto(기본): 내장 모드에서 ComfyUI 병행(--cpu-moe)이거나, 모델 크기 + 6GB 여유가 GPU 총 VRAM 안에 들어가면 유지(False). 그 외에는 안전하게 비움(True)."""
        st = self.settings()
        pref = st.get("freeComfyOnLlm", "auto")
        if pref == "on":
            return True
        if pref == "off":
            return False
        if st["mode"] == "builtin":
            if st["vramMode"] == "comfy":
                return False
            if self.llama:
                gpu = self.llama.detect_gpu()
                total_mb = int(gpu.get("totalMB") or 0) if isinstance(gpu, dict) else 0
                if total_mb > 0 and st["builtinModel"]:
                    mpath = self.llama.find_model_file(st["modelsDir"], st["builtinModel"])
                    if mpath:
                        try:
                            model_mb = os.path.getsize(mpath) / (1024 * 1024)
                            if model_mb + 6144 <= total_mb:
                                return False
                        except OSError:
                            pass
        return True

    def local_models_info(self) -> dict:
        from .llama_mgr import BUILTIN_PRESETS, default_models_dir
        st = self.settings()
        if not self.llama:
            return {"models": [], "modelsDir": default_models_dir(), "defaultModelsDir": default_models_dir(), "presets": BUILTIN_PRESETS, "runtime": {"available": False, "running": False, "starting": False, "port": 0, "url": "", "model": "", "backend": "", "error": ""}}
        root = self.llama.resolve_models_dir(st["modelsDir"])
        return {
            "models": self.llama.list_local_models(st["modelsDir"]),
            "modelsDir": root,
            "defaultModelsDir": default_models_dir(),
            "presets": BUILTIN_PRESETS,
            "runtime": self.llama.status(),
        }

    def check_download_models(self, items: list) -> dict:
        if not self.llama:
            raise LlmError("not_configured", "내장 LLM 모델 관리자를 사용할 수 없습니다")
        st = self.settings()
        return self.llama.check_models(items, st["modelsDir"])

    def start_model_download(self, item: dict) -> dict:
        if not self.llama:
            raise LlmError("not_configured", "내장 LLM 모델 관리자를 사용할 수 없습니다")
        st = self.settings()
        try:
            return self.llama.start_download(item, st["modelsDir"])
        except ValueError as e:
            raise LlmError("bad_request", str(e)) from None

    def cancel_model_download(self) -> dict:
        if not self.llama:
            return {"ok": True}
        return self.llama.cancel_download()

    def download_progress(self) -> dict:
        if not self.llama:
            return {"running": False, "current": None, "file": None, "downloaded": 0, "total": 0, "percent": None, "speedBps": 0, "done": [], "errors": []}
        return dict(self.llama.progress)

    def runtime_start(self) -> dict:
        st = self._need(model=True)
        return {"ok": True, "url": st["url"], "model": st["model"], "runtime": self.llama.status() if self.llama else {}}

    def runtime_stop(self) -> dict:
        if self.llama:
            self.llama.stop()
        return {"ok": True, "runtime": self.llama.status() if self.llama else {}}

    # ── 대기열 ──
    def _abort_key(self, me: str) -> None:
        if "\n" not in me:
            return
        d, r = me.split("\n", 1)
        self.aborted.add((d, r))

    def begin(self, dev: str, rid: str, priority: str = "normal") -> None:
        """기기마다 하나 · 대기열 자리.
        - 일반(normal) 요청은 같은 기기의 낮은 우선순위(low, 요약) 요청을 자동으로 멈추고 자리를 이어받는다.
        - 일반 요청이 들어올 때 실행 중이거나 대기열을 채운 low 요청은 양보한다(abort).
        - 멈춘 앞 요청은 자리를 곧 비우므로 SUPERSEDE_WAIT까지 기다린다 (A7). 안 되면 LlmError (409·429)"""
        until = time.time() + SUPERSEDE_WAIT
        me = f"{dev}\n{rid}"
        with self.cond:
            while dev in self.inflight:
                old = self.inflight[dev]
                old_me = f"{dev}\n{old}"
                if priority == "normal" and self.priorities.get(old_me) == "low" and (dev, old) not in self.aborted:
                    self.aborted.add((dev, old))
                    self.cond.notify_all()
                if (dev, old) not in self.aborted or time.time() > until:
                    raise LlmError("device_busy", "이 기기의 LLM 요청이 이미 진행 중입니다")
                self.cond.wait(0.05)
            total_queued = len(self.queue) + len(self.low_queue)
            if total_queued >= QUEUE_MAX:
                if priority == "normal" and self.low_queue:
                    evicted = self.low_queue.pop()
                    self._abort_key(evicted)
                    self.cond.notify_all()
                else:
                    raise LlmError("queue_full", "LLM 대기열이 가득 찼습니다 — 잠시 뒤에 다시 해 주세요")
            if priority == "normal" and self.running and self.priorities.get(self.running) == "low":
                self._abort_key(self.running)
                self.cond.notify_all()
            self.inflight[dev] = rid
            self.priorities[me] = priority
            if priority == "low":
                self.low_queue.append(me)
            else:
                self.queue.append(me)
            self.aborted.discard((dev, rid))

    def wait_turn(self, dev: str, rid: str, gone: Callable[[], bool], until: float, priority: str = "normal") -> bool:
        """차례가 올 때까지 기다린다. low 우선순위는 일반(queue)이 비었을 때만 실행한다.
        멈춤·손님 떠남·기한이면 False (대기열에서 뺀다). gone()은 잠금 밖에서 부른다 (A14)"""
        me = f"{dev}\n{rid}"
        q = self.low_queue if priority == "low" else self.queue
        while True:
            with self.cond:
                if (dev, rid) in self.aborted or time.time() > until:
                    stop = True
                elif self.running is None and q and q[0] == me and (priority != "low" or not self.queue):
                    q.popleft()
                    self.running = me
                    return True
                else:
                    stop = False
                if not stop:
                    self.cond.wait(POLL)
            if stop or gone():
                break
        with self.cond:
            try:
                q.remove(me)
            except ValueError:
                pass
            self.cond.notify_all()
        return False

    def end(self, dev: str, rid: str) -> None:
        me = f"{dev}\n{rid}"
        with self.cond:
            if self.running == me:
                self.running = None
            for q in (self.queue, self.low_queue):
                try:
                    q.remove(me)
                except ValueError:
                    pass
            self.priorities.pop(me, None)
            if self.inflight.get(dev) == rid:
                del self.inflight[dev]
            self.aborted.discard((dev, rid))
            self.cond.notify_all()

    def abort(self, dev: str, rid: str) -> bool:
        """그 기기가 시작한 id만 — 표시만 한다 (흐름 스레드가 POLL초 안에 보고 스스로 닫는다 — A2)"""
        with self.cond:
            if self.inflight.get(dev) != rid:
                return False
            self.aborted.add((dev, rid))
            self.cond.notify_all()
        return True

    def abort_device(self, dev: str) -> None:
        """끊은 기기의 요청을 멈춘다 (기기 끊기 — remote.revoke)"""
        with self.cond:
            rid = self.inflight.get(dev)
        if rid:
            self.abort(dev, rid)

    def is_aborted(self, dev: str, rid: str) -> bool:
        with self.lock:
            return (dev, rid) in self.aborted

    # ── 상류 ──
    def _connect(self, st: dict, method: str, path: str, body: bytes | None) -> Upstream:
        try:
            return Upstream(st["url"], method, path, body, self.key(st["url"]))
        except OSError as e:
            raise LlmError("upstream_unreachable", "LLM 서버에 닿지 않습니다", self.redact(trim(str(e))))

    def models(self) -> list[str]:
        st = self._need(model=False)
        if st["mode"] == "builtin":
            return [m["file"] for m in self.llama.list_local_models(st["modelsDir"])] if self.llama else []
        up = self._connect(st, "GET", "/v1/models", None)
        try:
            body = up.read_all(time.time() + 15)
        finally:
            up.close()
        if up.status != 200:
            raise LlmError("upstream_http", f"LLM 서버가 {up.status}로 답했습니다", self.redact(trim(body.decode("utf-8", "replace"))))
        try:
            d = json.loads(body)
        except ValueError:
            raise LlmError("upstream_http", "LLM 서버의 모델 목록이 JSON이 아닙니다")
        rows = d.get("data") if isinstance(d, dict) else None
        rows = rows if isinstance(rows, list) else (d.get("models") if isinstance(d, dict) and isinstance(d.get("models"), list) else [])
        return [str(x.get("id") or x.get("name")) for x in rows if isinstance(x, dict) and (x.get("id") or x.get("name"))]

    def _chat_payload(self, b: dict, model: str, *, builtin: bool = False, slot: int | None = None) -> tuple[dict[str, Any], bytes]:
        """상류 본문: 설정의 model · stream: true · 받은 칸 중 messages·response_format·temperature·max_tokens(4096까지)만.
        내장 llama-server(builtin=True)에는 cache_prompt와 id_slot(0=대화, 1=요약)을 붙여 요약이 메인 대화 KV 캐시를 덮어쓰지 않도록 보호한다."""
        msgs = b.get("messages")
        if not isinstance(msgs, list) or not msgs or len(msgs) > 500:
            raise LlmError("bad_request", "보낸 대화 내용이 비었거나 너무 깁니다")
        clean = []
        for m in msgs:
            if not isinstance(m, dict) or m.get("role") not in ROLES or not isinstance(m.get("content"), str):
                raise LlmError("bad_request", "보낸 대화 내용의 꼴이 올바르지 않습니다")
            clean.append({"role": m["role"], "content": m["content"]})
        out: dict[str, Any] = {"model": model, "messages": clean, "stream": True, **NO_THINKING}
        if builtin:
            out["cache_prompt"] = True
            if slot is not None:
                out["id_slot"] = int(slot)
        if isinstance(b.get("response_format"), dict):
            out["response_format"] = b["response_format"]
        t = b.get("temperature")
        if isinstance(t, (int, float)) and not isinstance(t, bool) and 0 <= t <= 2:
            out["temperature"] = t
        mt = b.get("max_tokens")
        out["max_tokens"] = min(int(mt), MAX_TOKENS) if isinstance(mt, int) and not isinstance(mt, bool) and mt > 0 else MAX_TOKENS
        return out, json.dumps(out, ensure_ascii=False).encode("utf-8")

    def chat_body(self, b: dict, model: str) -> bytes:
        return self._chat_payload(b, model)[1]

    def test(self) -> dict:
        """시험 단추: 닿나 · 모델 목록 · json_schema 응답이 읽히나 (A6). 대기열은 TEST_WAIT초까지"""
        t0 = time.time()
        st_now = self.settings()
        out: dict[str, Any] = {"ok": False, "models": [], "schema": None}
        try:
            try:
                st = self._need()
            except LlmError as e:
                out.update({"error": str(e), "code": e.code})
                return out  # 모델이 없으면 상류를 부르지 않는다
            try:
                if st["mode"] == "builtin":
                    up = self._connect(st, "GET", "/v1/models", None)
                    try:
                        raw_m = up.read_all(time.time() + 15)
                    finally:
                        up.close()
                    if up.status != 200:
                        raise LlmError("upstream_http", f"내장 LLM 서버가 {up.status}로 답했습니다", self.redact(trim(raw_m.decode("utf-8", "replace"))))
                    dm = json.loads(raw_m)
                    rows = dm.get("data") if isinstance(dm, dict) and isinstance(dm.get("data"), list) else []
                    out["models"] = [str(x.get("id") or x.get("name")) for x in rows if isinstance(x, dict) and (x.get("id") or x.get("name"))] or [st["model"]]
                else:
                    out["models"] = self.models()
                out["ok"] = True
            except LlmError as e:
                out.update({"error": e.text(True), "code": e.code, "schemaError": "LLM 서버에 닿지 않아 시험하지 못했습니다"})
                return out
            if st["mode"] != "builtin" and st["model"] not in out["models"]:
                out["error"] = f"모델 '{st['model']}'이 LLM 서버의 목록에 없습니다"
                out["code"] = "model_missing"
            body = json.dumps({"model": st["model"], "stream": False, "max_tokens": 64, "temperature": 0, **NO_THINKING,
                               "messages": [{"role": "user", "content": 'Answer with the JSON object {"ok": true} and nothing else.'}],
                               "response_format": {"type": "json_schema", "json_schema": {"name": "check", "strict": True, "schema": {"type": "object", "properties": {"ok": {"type": "boolean"}}, "required": ["ok"], "additionalProperties": False}}}}).encode()
            rid = f"test-{time.time()}"
            try:
                self.begin("test", rid)
            except LlmError as e:
                out.update({"schemaError": str(e), "error": str(e), "code": e.code})
                return out
            try:
                if not self.wait_turn("test", rid, lambda: False, time.time() + TEST_WAIT):
                    out["schemaError"] = out["error"] = "LLM이 다른 요청으로 바빠 형식을 시험하지 못했습니다"
                    out["code"] = "queue_full"
                    return out
                up = self._connect(st, "POST", "/v1/chat/completions", body)
                try:
                    raw = up.read_all(time.time() + st["firstTokenMs"] / 1000)
                finally:
                    up.close()
                if up.status != 200:
                    raise LlmError("upstream_http", f"LLM 서버가 {up.status}로 답했습니다", self.redact(trim(raw.decode("utf-8", "replace"))))
                try:
                    v = json.loads(json.loads(raw)["choices"][0]["message"]["content"])
                    out["schema"] = isinstance(v, dict) and isinstance(v.get("ok"), bool)
                except (ValueError, KeyError, IndexError, TypeError):
                    out["schema"] = False
                if not out["schema"]:
                    out["schemaError"] = "JSON 형식을 정해도 답이 그 꼴이 아닙니다 (이 서버는 json_schema를 지키지 않는 것 같습니다)"
                    out.setdefault("error", out["schemaError"])
            except LlmError as e:
                out["schemaError"] = e.text(True)
                out.setdefault("error", out["schemaError"])
                out.setdefault("code", e.code)
            finally:
                self.end("test", rid)
            return out
        finally:
            log_e: dict[str, Any] = {
                "kind": "test",
                "url": st_now["url"],
                "model": st_now["model"],
                "ok": out["ok"],
                "schema": out["schema"],
                "seconds": round(time.time() - t0, 3),
            }
            if out.get("error"):
                log_e["error"] = self.redact(str(out["error"]))
            if out.get("code"):
                log_e["code"] = out["code"]
            self._log(log_e)

    def chat(self, h: Any, dev: str, b: dict, gone: Callable[[], bool], alive: Callable[[float, float], None]) -> None:
        """POST /llm/chat. h: 요청 처리기. gone(): 손님(게임)이 떠났나. alive(초, 상한 시각): 원격 연결 기한을 지금부터 이만큼 뒤로.
        흐르기 전 오류는 LlmError (처리기가 JSON으로), 흐른 뒤에는 SSE 오류 덩이로"""
        local = dev == "pc"  # 상류가 보낸 글은 이 PC에만 (A10)
        t0 = time.time()
        rid = b.get("id")
        priority = b.get("priority", "normal")
        st_now = self.settings()
        kind = "classify" if isinstance(b.get("response_format"), dict) else ("summary" if priority == "low" else "write")
        payload: dict[str, Any] | None = None
        try:
            if not isinstance(rid, str) or not rid or len(rid) > 100:
                raise LlmError("bad_request", "요청 번호가 올바르지 않습니다")
            if priority not in ("normal", "low"):
                raise LlmError("bad_request", "우선순위(priority)는 normal 또는 low만 쓸 수 있습니다")
            st = self._need()
            payload, body = self._chat_payload(b, st["model"], builtin=(st["mode"] == "builtin"), slot=(1 if priority == "low" else 0))
            self.begin(dev, rid, priority)
        except LlmError as e:
            pre_log: dict[str, Any] = {
                "kind": kind,
                "device": dev,
                "url": st_now["url"],
                "model": st_now["model"],
                "seconds": round(time.time() - t0, 3),
                "code": e.code,
                "error": self.redact(e.text(True)),
            }
            if isinstance(rid, str) and rid:
                pre_log["id"] = rid[:100]
            if priority in ("normal", "low"):
                pre_log["priority"] = priority
            if payload is not None:
                pre_log["messages"] = payload["messages"]
                pre_log["max_tokens"] = payload["max_tokens"]
                if "temperature" in payload:
                    pre_log["temperature"] = payload["temperature"]
                if "response_format" in payload:
                    pre_log["response_format"] = payload["response_format"]
            self._log(pre_log)
            raise
        first_s, total_s = st["firstTokenMs"] / 1000, st["totalMs"] / 1000
        hard = t0 + total_s  # 모든 것의 상한 (대기열 포함)
        idle = max(IDLE_MIN, first_s + 10)  # 원격 연결: 이만큼 아무것도 보내지 않으면 끊긴다 — 우리 timeout(first_s)이 먼저 온다
        chars = sum(len(m["content"]) for m in payload["messages"])
        body_bytes = len(body)
        enum_count = self._enum_count(payload.get("response_format"))
        up: Upstream | None = None
        started = False
        wrote = False
        phase = "queue"
        turn_at: float | None = None
        gpu_at: float | None = None
        conn_at: float | None = None
        head_at: float | None = None
        gpu_held = False
        comfy_freed = False
        reply_parts: list[str] = []
        reply_len = 0
        reply_truncated = False
        first_at: float | None = None
        first_data_at: float | None = None
        chunks = 0
        reasoning_chars = 0
        timings: dict[str, Any] | None = None
        usage: dict[str, Any] | None = None
        slots_snap: list[dict[str, Any]] | None = None
        finish: str | None = None
        err_code: str | None = None
        err_msg: str | None = None
        next_progress = t0 + PROGRESS_EVERY

        self._log_start({
            "kind": kind,
            "id": rid,
            "device": dev,
            "url": st["url"],
            "model": st["model"],
            "priority": priority,
            "messages": payload["messages"],
            "chars": chars,
            "body_bytes": body_bytes,
            "max_tokens": payload["max_tokens"],
            **({"temperature": payload["temperature"]} if "temperature" in payload else {}),
            **({"has_schema": True} if "response_format" in payload else {}),
            **({"enum_count": enum_count} if enum_count is not None else {}),
        })

        def maybe_progress(now: float) -> None:
            nonlocal next_progress
            if now < next_progress:
                return
            next_progress = now + PROGRESS_EVERY
            if not self.log or not getattr(self.log, "echo", False):
                return
            self._log_progress({
                "id": rid,
                "phase": phase,
                "seconds": round(now - t0, 1),
                "chunks": chunks,
                "reasoning_chars": reasoning_chars,
                "slots": self._probe_slots(st),
            })

        def capture_slots() -> None:
            nonlocal slots_snap
            if slots_snap is None:
                slots_snap = self._probe_slots(st)

        def record_err(code: str, msg: str) -> None:
            nonlocal err_code, err_msg
            if err_code is None:
                err_code = code
                err_msg = msg

        def add_reply(piece: str) -> None:
            nonlocal reply_len, reply_truncated
            if not piece:
                return
            if reply_len >= LOG_REPLY_MAX:
                reply_truncated = True
                return
            take = LOG_REPLY_MAX - reply_len
            if len(piece) > take:
                reply_parts.append(piece[:take])
                reply_len += take
                reply_truncated = True
            else:
                reply_parts.append(piece)
                reply_len += len(piece)

        def start() -> None:
            nonlocal started
            if started:
                return
            started = True
            h.close_connection = True
            h.send_response(200)
            h._cors()
            h.send_header("Content-Type", "text/event-stream; charset=utf-8")
            h.send_header("Cache-Control", "no-store")
            h.send_header("X-Accel-Buffering", "no")
            h.send_header("Connection", "close")
            h.end_headers()  # Content-Length·chunked 없음 — 닫을 때까지 흐른다
            if local:
                try:
                    h.connection.settimeout(SEND_TIMEOUT)  # 읽지 않는 손님에 붙잡히지 않게 (A9)
                except OSError:
                    pass

        def event(code: str, msg: str) -> None:
            if code == "timeout":
                capture_slots()
            record_err(code, msg)
            start()
            data = json.dumps({"error": msg, "code": code}, ensure_ascii=False)
            h.wfile.write((("\n\n" if wrote else "") + "data: " + data + "\n\n").encode("utf-8"))  # 앞에 빈 줄 둘: 상류가 줄 가운데에서 끊겼어도 그 줄과 섞이지 않게 (R3)
            h.wfile.flush()

        def fail(e: LlmError) -> None:
            record_err(e.code, e.text(True))
            if not started:
                raise e
            event(e.code, e.text(local))

        def quit_now() -> bool:
            """멈춤(표시)·손님 떠남 — 멈춤이고 손님이 있으면 aborted 덩이를 보낸다. 끝내야 하면 True"""
            if self.is_aborted(dev, rid):
                record_err("aborted", "멈췄습니다")
                if not gone():
                    event("aborted", "멈췄습니다")
                return True
            if gone():
                record_err("client_gone", "클라이언트 연결이 끊어졌습니다")
                return True
            return False

        try:
            alive(idle, hard)
            q_until = min(hard, time.time() + idle - 2)  # 원격 연결 기한 전에 (대기 중에는 기한을 늘리지 않는다)
            if not self.wait_turn(dev, rid, gone, q_until, priority):
                if self.is_aborted(dev, rid):
                    record_err("aborted", "멈췄습니다")
                    if not gone():
                        event("aborted", "멈췄습니다")
                elif gone():
                    record_err("client_gone", "클라이언트 연결이 끊어졌습니다")
                else:
                    event("timeout", "LLM 차례를 기다리다 시간이 다 됐습니다")
                return
            turn_at = time.time()
            if quit_now():
                return
            if self.gpu:
                phase = "gpu_wait"
                ok_gpu, gpu_held, comfy_freed = self.gpu.acquire_llm(
                    st["url"],
                    lambda: self.is_aborted(dev, rid) or gone(),
                    hard,
                    on_wait=maybe_progress,
                )
                gpu_at = time.time()
                if not ok_gpu:
                    if self.is_aborted(dev, rid):
                        record_err("aborted", "멈췄습니다")
                        if not gone():
                            event("aborted", "멈췄습니다")
                    elif gone():
                        record_err("client_gone", "클라이언트 연결이 끊어졌습니다")
                    else:
                        event("timeout", "ComfyUI 그림 생성이 끝나기를 기다리다 시간이 다 됐습니다")
                    return
                if quit_now():
                    return
            phase = "connect"
            alive(idle, hard)  # 대기에 기한을 거의 다 쓴 요청을 감시가 잇는 사이에 끊지 않게 (R10)
            up = self._connect(st, "POST", "/v1/chat/completions", body)
            conn_at = time.time()
            phase = "head"
            alive(idle, hard)
            first_by = min(hard, conn_at + first_s)
            # 머리: 상류가 프롬프트를 읽는 동안 조용할 수 있다 — 그동안 멈춤·손님·기한을 본다 (잠금 밖)
            while True:
                if quit_now():
                    return
                now = time.time()
                if now > first_by:
                    return event("timeout", "LLM의 첫 응답이 너무 늦습니다")
                maybe_progress(now)
                try:
                    if up.read_head(POLL):
                        break
                except LlmError as e:
                    if quit_now():
                        return
                    return fail(e)
            head_at = time.time()
            stop_read = lambda: self.is_aborted(dev, rid) or gone()  # noqa: E731
            if up.status != 200:
                try:
                    raw = up.read_all(time.time() + 5, 64 << 10, stop=stop_read)
                except LlmError:
                    if quit_now():
                        return
                    raw = b""
                return fail(LlmError("upstream_http", f"LLM 서버가 {up.status}로 답했습니다", self.redact(trim(raw.decode("utf-8", "replace")))))
            ctype = up.headers.get("content-type", "").lower()
            if "text/event-stream" not in ctype:  # stream:true를 무시하고 JSON 하나로 답했다: SSE로 바꿔 보낸다 (R1)
                phase = "first_token"
                try:
                    raw = up.read_all(hard, 4 << 20, stop=stop_read)
                except LlmError as e:
                    if quit_now():
                        return
                    return fail(e)
                try:
                    d = json.loads(raw)
                except ValueError:
                    d = None
                if not isinstance(d, dict) or d.get("error") is not None or not isinstance(d.get("choices"), list) or not d["choices"]:
                    detail = d.get("error") if isinstance(d, dict) else raw.decode("utf-8", "replace")
                    if isinstance(detail, dict):
                        detail = detail.get("message") or json.dumps(detail, ensure_ascii=False)
                    return fail(LlmError("upstream_http", "LLM 서버의 답이 올바르지 않습니다", self.redact(trim(str(detail)))))
                tm = self._keep_timings(d.get("timings"))
                if tm:
                    timings = tm
                us = self._keep_usage(d.get("usage"))
                if us:
                    usage = us
                c0 = d["choices"][0] if isinstance(d["choices"][0], dict) else {}
                msg = c0.get("message") if isinstance(c0.get("message"), dict) else {}
                content = msg.get("content") if isinstance(msg.get("content"), str) else (c0.get("text") if isinstance(c0.get("text"), str) else "")
                finish = str(c0.get("finish_reason") or "stop")
                first_at = time.time()
                chunks = 1
                phase = "done"
                add_reply(content)
                chunk = {"choices": [{"index": 0, "delta": {"role": "assistant", "content": content}, "finish_reason": finish}]}
                start()
                h.wfile.write(("data: " + json.dumps(chunk, ensure_ascii=False) + "\n\ndata: [DONE]\n\n").encode("utf-8"))
                h.wfile.flush()
                return
            phase = "first_token"
            start()
            line = b""
            got = False  # 내용이 있는 data 줄이 왔나 (첫 응답 — A11)
            ended = False  # [DONE]이나 finish_reason을 봤다 — 깨끗한 끝 (R1·R7)
            end_by = 0.0  # 끝을 본 뒤 이때까지만 남은 것을 흘리고 닫는다 (상류가 연결을 열어 두어도 — R9)
            last_data = time.time()
            while True:
                if quit_now():
                    return
                try:
                    c = up.read_some(POLL)
                except LlmError as e:
                    if ended:
                        phase = "done"
                        return  # 끝을 본 뒤의 찌꺼기 — 답은 다 왔다
                    return fail(e)
                now = time.time()
                if c is None:  # 상류가 끝냈다
                    if not ended:
                        event("truncated", "LLM의 답이 중간에 끊겼습니다")  # [DONE]·finish_reason 없이 끝났다 (A3·R7)
                    else:
                        phase = "done"
                    return
                if c:
                    h.wfile.write(c)
                    h.wfile.flush()
                    wrote = True
                    alive(idle, hard)  # 실제로 보냈을 때만 (감사 선택 6)
                    line += c
                    *rows, line = line.split(b"\n")
                    if len(line) > LINE_MAX:  # 줄바꿈 없이 너무 긴 줄 (R16)
                        return event("truncated", "LLM의 답 한 줄이 너무 깁니다")
                    for r in rows:
                        r = r.strip()
                        if not r.startswith(b"data:"):
                            continue
                        row_payload = r[5:].strip()
                        if row_payload == b"[DONE]":
                            ended = True
                        elif row_payload:
                            got = True
                            chunks += 1
                            last_data = now
                            if first_data_at is None:
                                first_data_at = now
                                phase = "stream"
                            try:
                                obj = json.loads(row_payload)
                                if isinstance(obj, dict):
                                    tm = self._keep_timings(obj.get("timings"))
                                    if tm:
                                        timings = tm
                                    us = self._keep_usage(obj.get("usage"))
                                    if us:
                                        usage = us
                                    ch = obj.get("choices")
                                    if isinstance(ch, list):
                                        for x in ch:
                                            if not isinstance(x, dict):
                                                continue
                                            delta = x.get("delta")
                                            if isinstance(delta, dict):
                                                rc = delta.get("reasoning_content")
                                                if isinstance(rc, str) and rc:
                                                    reasoning_chars += len(rc)
                                            piece = delta.get("content") if isinstance(delta, dict) else x.get("text")
                                            if isinstance(piece, str) and piece:
                                                if first_at is None:
                                                    first_at = now
                                                add_reply(piece)
                                            fr = x.get("finish_reason")
                                            if fr:
                                                ended = True
                                                finish = str(fr)
                            except (ValueError, AttributeError):
                                pass
                    if ended and not end_by:
                        end_by = now + END_GRACE
                if ended:
                    if now > (end_by or now + END_GRACE):
                        phase = "done"
                        return  # 끝을 봤다 — 상류가 열어 두어도 닫고 자리를 비운다 (R9)
                    continue
                if now > hard:
                    return event("timeout", "LLM의 답이 전체 기다림 시간을 넘었습니다")
                if not got and now > first_by:
                    return event("timeout", "LLM의 첫 응답이 너무 늦습니다")
                if got and now - last_data > first_s:
                    return event("timeout", "LLM의 답이 중간에 멈췄습니다")
                maybe_progress(now)
        except LlmError as e:
            record_err(e.code, e.text(True))
            if started:
                try:
                    event(e.code, e.text(local))
                except OSError:
                    pass
                return
            raise
        except OSError as e:  # 손님이 떠났다·보내기 기한 (A9) — 상류는 아래에서 닫는다
            record_err("client_gone", str(e) or "연결이 끊어졌습니다")
            if started:
                return
            raise
        except Exception as e:  # noqa: BLE001 - 흐르기 시작했으면 두 번째 HTTP 답을 쓰지 않는다 (R14)
            record_err("upstream_http", str(e))
            if not started:
                raise
            try:
                event("upstream_http", "LLM 답을 넘기다 문제가 생겼습니다" + (f" — {trim(str(e))}" if local else ""))
            except OSError:
                pass
        finally:
            if up:
                up.close()
            if self.gpu and gpu_held:
                self.gpu.release_llm(gpu_held)
            self.end(dev, rid)
            log_e: dict[str, Any] = {
                "kind": kind,
                "id": rid,
                "device": dev,
                "url": st["url"],
                "model": st["model"],
                "priority": priority,
                "messages": payload["messages"],
                "chars": chars,
                "body_bytes": body_bytes,
                "max_tokens": payload["max_tokens"],
                "phase": phase,
                "chunks": chunks,
                "seconds": round(time.time() - t0, 3),
            }
            if enum_count is not None:
                log_e["enum_count"] = enum_count
            if "temperature" in payload:
                log_e["temperature"] = payload["temperature"]
            if "response_format" in payload:
                log_e["response_format"] = payload["response_format"]
            if turn_at is not None:
                log_e["queue_seconds"] = round(turn_at - t0, 3)
            if gpu_at is not None and turn_at is not None:
                gw = round(gpu_at - turn_at, 3)
                if gw >= 0.01:
                    log_e["gpu_wait_seconds"] = gw
            if comfy_freed:
                log_e["comfy_freed"] = True
            if conn_at is not None and (gpu_at or turn_at) is not None:
                log_e["connect_seconds"] = round(conn_at - (gpu_at or turn_at), 3)
            if head_at is not None:
                log_e["head_seconds"] = round(head_at - t0, 3)
            ft = first_at if first_at is not None else first_data_at
            if ft is not None:
                log_e["first_seconds"] = round(ft - t0, 3)
            if reasoning_chars > 0:
                log_e["reasoning_chars"] = reasoning_chars
            if timings:
                log_e["timings"] = timings
            if usage:
                log_e["usage"] = usage
            if slots_snap:
                log_e["slots"] = slots_snap
            reply = "".join(reply_parts)
            if reply:
                log_e["reply"] = self.redact(reply)
                if reply_truncated:
                    log_e["reply_truncated"] = True
            if finish:
                log_e["finish"] = finish
            if err_code or err_msg:
                log_e["error"] = self.redact(err_msg or err_code or "")
                if err_code:
                    log_e["code"] = err_code
            self._log(log_e)
