"""ComfyUI HTTP API 호출 (공개 API만: /prompt · /history · /view · /object_info · /system_stats · /models).
진행은 ComfyUI의 웹소켓(/ws — 실행 시작·샘플링 단계)을 듣는다: 표준 라이브러리만으로 받는 최소한의 수신기. 안 되면 진행 없이 그대로 그린다."""

from __future__ import annotations

import base64
import http.client
import json
import os
import re
import socket
import ssl
import struct
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from typing import Any


MODEL_EXTS = (".safetensors", ".ckpt", ".pt", ".pth", ".bin", ".gguf", ".sft")


def match_model_file(name: str, files: list[str]) -> str | None:
    """프리셋에 적은 모델·LoRA 이름을 서버 목록의 파일과 맞춘다 (엔진 src/gen/model-names.ts matchModelFile과 같은 규칙 — The Shelter F-162).
    차례: 그대로 → 대소문자만 다름(경로 포함) → 확장자를 뺀 이름(경로 포함) → 파일 이름만(하위 폴더 무시) → 확장자를 뺀 파일 이름 → 띄어쓰기·._- 무시.
    확장자는 이름에 모델 확장자가 없을 때만 무시한다. 뒤 네 단계는 하나만 맞을 때만."""
    raw = str(name or "").strip()
    if not raw:
        return None
    if raw in files:
        return raw

    def norm(s: str) -> str:
        return str(s).strip().replace("\\", "/").lower()

    def ext_of(s: str) -> str:
        return next((e for e in MODEL_EXTS if s.endswith(e)), "")

    def no_ext(s: str) -> str:
        return s[: len(s) - len(ext_of(s))]

    def base_of(s: str) -> str:
        return s.split("/")[-1]

    def loose(s: str) -> str:
        return re.sub(r"[\s._-]+", "", s)

    n = norm(raw)
    has_ext = bool(ext_of(n))
    allf = [(f, norm(f)) for f in files]

    def key(s: str) -> str:
        return s if has_ext else no_ext(s)

    def first(pred: Any) -> str | None:
        return next((f for f, fn in allf if pred(fn)), None)

    def only(pred: Any) -> str | None:
        hit = [f for f, fn in allf if pred(fn)]
        return hit[0] if len(hit) == 1 else None

    nb = base_of(n)
    nl = loose(no_ext(nb) if has_ext else nb)
    for found in (
        first(lambda fn: fn == n),
        only(lambda fn: key(fn) == n),
        only(lambda fn: base_of(fn) == nb),
        only(lambda fn: key(base_of(fn)) == nb),
        only(lambda fn: loose(no_ext(base_of(fn))) == nl and (not has_ext or ext_of(fn) == ext_of(n))) if nl else None,
    ):
        if found is not None:
            return found
    return None


class ComfyError(Exception):
    pass


class ComfyTransientError(ComfyError):
    """ComfyUI 연결 끊김·타임아웃 등 일시적 통신 오류 (대기 루프에서 재시도 가능)."""
    pass


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    """ComfyUI 요청은 리다이렉트를 따르지 않는다 — 허용한 주소에서 다른 곳(같은 컴퓨터의 다른 길 등)으로 넘겨져 그 답을 대신 읽지 않게 (재감사 S1)"""

    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: ANN001
        raise urllib.error.HTTPError(req.full_url, code, f"리다이렉트는 따르지 않는다 ({newurl})", headers, fp)


_OPENER = urllib.request.build_opener(_NoRedirect)


def _open(req: urllib.request.Request, timeout: float):
    return _OPENER.open(req, timeout=timeout)


class Comfy:
    def __init__(self, base: str, timeout: float = 600):
        if not base.startswith(("http://", "https://")):
            raise ComfyError("ComfyUI 주소는 http:// 또는 https://로 시작한다")
        self.base = base.rstrip("/")
        self.timeout = timeout
        self.client_id = "canvas-" + uuid.uuid4().hex[:8]

    _RETRY_DELAY = 1.5
    _VIEW_TIMEOUT = 60.0

    def _req(self, path: str, body: Any = None, raw: bool = False, timeout: float = 30.0) -> Any:
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base + path, data=data, headers={"content-type": "application/json"} if data else {})
        try:
            with _open(req, timeout) as r:
                b = r.read()
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")
            try:
                j = json.loads(detail)
                detail = node_errors(j.get("node_errors")) or j.get("error", {}).get("message") or detail
            except Exception:
                pass
            raise ComfyError(f"ComfyUI {e.code}: {detail[:400]}") from None
        except (urllib.error.URLError, OSError, TimeoutError, http.client.HTTPException) as e:
            raise ComfyTransientError(f"ComfyUI({self.base})에 연결할 수 없다: {getattr(e, 'reason', e)}") from None
        return b if raw else json.loads(b or b"null")

    def upload_image(self, data: bytes, filename: str) -> str:
        """그림을 ComfyUI의 input 폴더에 올린다 (/upload/image — 같은 이름이면 덮어쓴다). 올라간 파일 이름"""
        boundary = "----hcanvas" + uuid.uuid4().hex
        head = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"{filename}\"\r\nContent-Type: application/octet-stream\r\n\r\n").encode()
        tail = (f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"overwrite\"\r\n\r\ntrue\r\n--{boundary}--\r\n").encode()
        req = urllib.request.Request(self.base + "/upload/image", data=head + data + tail, headers={"content-type": f"multipart/form-data; boundary={boundary}"})
        try:
            with _open(req, 60) as r:
                j = json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            raise ComfyError(f"ComfyUI {e.code}: 그림 올리기 실패 — {e.read().decode('utf-8', 'replace')[:200]}") from None
        except (urllib.error.URLError, OSError) as e:
            raise ComfyError(f"ComfyUI({self.base})에 연결할 수 없다: {getattr(e, 'reason', e)}") from None
        name = str(j.get("name") or filename)
        sub = str(j.get("subfolder") or "")
        return f"{sub}/{name}" if sub else name

    def object_info(self) -> dict:
        return self._req("/object_info")

    def version(self) -> str:
        s = self._req("/system_stats")
        return str(s.get("system", {}).get("comfyui_version", "?"))

    def models(self, kind: str) -> list[str]:
        return self._req("/models/" + urllib.parse.quote(kind))

    # 모델 파일 이름 맞추기 (개척도시 F-94 — 엔진 src/gen/comfy.ts resolveFiles와 같은 규칙): 프리셋·권장 설정은 파일 이름만 적는데,
    #   플레이어는 ComfyUI에서 하위 폴더(예: loras/style/…)에 정리해 두는 일이 많다. 목록에 그 이름이 없고 하위 폴더에 같은 파일 이름이
    #   하나만 있으면 그 경로로 바꾼다(둘 이상이면 그대로 — ComfyUI가 알린다). 체크포인트 목록에 없고 디퓨전 모델 폴더에만 있으면
    #   디퓨전 모델로 불러온다(그 노드의 CLIP·VAE 출력을 쓰지 않을 때만)
    _FIELDS = {"ckpt_name": ["checkpoints"], "lora_name": ["loras"], "unet_name": ["diffusion_models", "unet"], "clip_name": ["text_encoders", "clip"], "vae_name": ["vae"], "control_net_name": ["controlnet"]}  # control_net_name: 권장 설정이 controlnet/hengine/에 받은 것 (매화 F-37)

    def _list(self, kind: str) -> list[str]:
        cache = self.__dict__.setdefault("_lists", {})
        if kind not in cache:
            try:
                got = self.models(kind)
                cache[kind] = [str(x) for x in got] if isinstance(got, list) else []
            except ComfyError:
                cache[kind] = []
        return cache[kind]

    def resolve_files(self, graph: dict) -> dict:
        def find(name: str, kinds: list[str]) -> str | None:
            for k in kinds:
                hit = match_model_file(name, self._list(k))  # 대소문자·하위 폴더·확장자 없는 이름 (The Shelter F-162)
                if hit:
                    return hit
            return None

        out = json.loads(json.dumps(graph))

        def uses_output(nid: str, slot: int) -> bool:
            return any(isinstance(v, list) and len(v) >= 2 and v[0] == nid and v[1] == slot for n in out.values() for v in (n.get("inputs") or {}).values())

        for nid, node in list(out.items()):
            inputs = node.get("inputs") or {}
            for field, kinds in self._FIELDS.items():
                name = inputs.get(field)
                if not isinstance(name, str) or not name:
                    continue
                hit = find(name, kinds)
                if hit:
                    inputs[field] = hit
                    continue
                if field == "ckpt_name" and not uses_output(nid, 1) and not uses_output(nid, 2):
                    d = find(name, self._FIELDS["unet_name"])
                    if d:
                        out[nid] = {"inputs": {"unet_name": d, "weight_dtype": "default"}, "class_type": "UNETLoader", "_meta": {"title": "Load Diffusion Model"}}
        return out

    def missing_nodes(self, graph: dict) -> list[str]:
        info = self.object_info()
        return sorted({n["class_type"] for n in graph.values() if n["class_type"] not in info})

    def run(self, graph: dict, on_progress: Any = None, on_stage: Any = None) -> tuple[bytes, str]:
        """그래프를 큐에 넣고 끝날 때까지 기다려 첫 그림 (바이트, 형식).
        on_progress({stage, value, max}): 진행을 알린다 — stage: queued 차례를 기다림 · start 실행 시작(모델 불러오기 등) · step 샘플링 value/max
        on_stage({stage, ...}): ComfyUI 세부 단계(resolved·queued·execution_start·cached·node·step·execution_done·downloaded)를 알린다."""
        t_res = time.time()
        graph = self.resolve_files(graph)  # 하위 폴더에 둔 모델·LoRA (개척도시 F-94)
        if on_stage:
            on_stage({"stage": "resolved", "seconds": round(time.time() - t_res, 3)})
        listener = ProgressListener(self.base, self.client_id, on_progress, on_stage) if (on_progress or on_stage) else None
        if listener:
            listener.start()
            listener.ready.wait(0.5)
        try:
            return self._run(graph, listener, on_stage)
        finally:
            if listener:
                listener.stop()

    def _run(self, graph: dict, listener: "ProgressListener | None", on_stage: Any = None) -> tuple[bytes, str]:
        # front: 게임의 실시간 생성 그림은 ComfyUI 대기열 맨 앞에 — 이미지 팩 도구(사전 생성·팩)가 대기열을 채워도 게임이 먼저 (2026-11-28 사용자 결정)
        r = self._req("/prompt", {"prompt": graph, "client_id": self.client_id, "front": True})
        pid = r.get("prompt_id")
        if not pid:
            raise ComfyError("ComfyUI가 작업 번호를 주지 않았다: " + (node_errors(r.get("node_errors")) or json.dumps(r)[:300]))
        if listener:
            listener.prompt_id = pid
        if on_stage:
            on_stage({"stage": "queued", "prompt_id": pid})
        # 대기열(queue_pending)에 줄 서 있는 동안은 타임아웃에서 제외하고, 실제로 실행이 시작된 시각부터 self.timeout을 잰다 (test F-39)
        queued_at = time.time()
        started_at: float | None = None
        last_q_check = 0.0
        max_queue_wait = max(self.timeout * 6, 3600)
        last_transient: str | None = None

        def remaining_time(now_val: float) -> float:
            if started_at is not None:
                return self.timeout - (now_val - started_at)
            return max_queue_wait - (now_val - queued_at)

        while True:
            now_t = time.time()
            if started_at is None:
                if listener and listener.started.is_set():
                    started_at = now_t
                elif now_t - last_q_check >= 2.0:
                    last_q_check = now_t
                    try:
                        qinfo = self._req("/queue")
                        pending_ids = {row[1] for row in (qinfo.get("queue_pending") or []) if isinstance(row, list) and len(row) > 1}
                        if pid not in pending_ids:
                            started_at = now_t
                    except Exception:
                        pass
            if started_at is not None and now_t - started_at >= self.timeout:
                break
            if started_at is None and now_t - queued_at >= max_queue_wait:
                break
            try:
                h = self._req("/history/" + urllib.parse.quote(pid))
            except ComfyTransientError as e:
                last_transient = str(e)
                if on_stage:
                    on_stage({"stage": "retry", "endpoint": "history", "error": last_transient})
                rem = remaining_time(time.time())
                if rem <= 0:
                    break
                time.sleep(min(self._RETRY_DELAY, rem))
                continue
            last_transient = None
            item = h.get(pid) if isinstance(h, dict) else None
            if item:
                st = item.get("status", {})
                if st.get("status_str") == "error":
                    msgs = [m for m in st.get("messages", []) if m and m[0] == "execution_error"]
                    raise ComfyError("ComfyUI 실행 오류: " + (msgs[0][1].get("exception_message", "") if msgs else "?"))
                view_retry = False
                for out in item.get("outputs", {}).values():
                    for img in out.get("images", []):
                        q = urllib.parse.urlencode({"filename": img["filename"], "subfolder": img.get("subfolder", ""), "type": img.get("type", "output")})
                        t_dl = time.time()
                        try:
                            b = self._req("/view?" + q, raw=True, timeout=self._VIEW_TIMEOUT)
                        except ComfyTransientError as e:
                            last_transient = str(e)
                            if on_stage:
                                on_stage({"stage": "retry", "endpoint": "view", "error": last_transient})
                            rem = remaining_time(time.time())
                            if rem <= 0:
                                break
                            time.sleep(min(self._RETRY_DELAY, rem))
                            view_retry = True
                            break
                        ext = "webp" if b[:4] == b"RIFF" else "png"
                        if on_stage:
                            on_stage({"stage": "downloaded", "bytes": len(b), "ext": ext, "seconds": round(time.time() - t_dl, 3)})
                        return b, ext
                    if view_retry or (last_transient and remaining_time(time.time()) <= 0):
                        break
                if view_retry:
                    continue
                if last_transient and remaining_time(time.time()) <= 0:
                    break
                if st.get("completed"):
                    raise ComfyError("ComfyUI가 그림을 내지 않았다 (출력 노드를 확인한다)")
            # 다 그렸는지: ComfyUI의 실행 끝 신호(웹소켓)를 기다렸다가 바로 다시 본다 (2026-11-11 사용자 결정 — 폴링 대신 신호).
            #   신호 뒤에도 기록(/history)이 아직이면 짧게 다시, 웹소켓이 안 되면 0.1초마다 묻는다. 신호를 놓쳐도 2초마다 한 번은 본다
            if listener and listener.alive:
                if listener.done.is_set():
                    time.sleep(0.05)
                else:
                    listener.done.wait(2)
            else:
                time.sleep(0.1)
        if last_transient:
            raise ComfyError(f"ComfyUI가 너무 오래 걸린다 (마지막 연결 오류: {last_transient})")
        raise ComfyError("ComfyUI가 너무 오래 걸린다")


class ProgressListener:
    """ComfyUI 웹소켓(/ws?clientId=…)에서 이 작업의 진행 메시지만 읽는다 (받기 전용, 텍스트 프레임 — 미리보기 그림 같은 이진 프레임은 버린다)."""

    def __init__(self, base: str, client_id: str, on_progress: Any, on_stage: Any = None):
        self.base, self.client_id, self.on_progress, self.on_stage = base, client_id, on_progress, on_stage
        self.prompt_id: str | None = None
        self._stop = threading.Event()
        self.started = threading.Event()
        self._sock: socket.socket | None = None
        self._rest = b""
        self.alive = False  # 웹소켓에 붙어 듣고 있다
        self.ready = threading.Event()  # 웹소켓 연결 시도 완료 (성공·실패 모두)
        self.done = threading.Event()  # ComfyUI가 이 작업의 실행을 끝냈다 (성공·오류·중단)

    def start(self) -> None:
        threading.Thread(target=self._loop, daemon=True).start()

    def stop(self) -> None:
        self._stop.set()
        try:
            if self._sock:
                self._sock.close()
        except OSError:
            pass

    def _connect(self) -> socket.socket:
        u = urllib.parse.urlparse(self.base)
        host, port = u.hostname or "127.0.0.1", u.port or (443 if u.scheme == "https" else 80)
        s = socket.create_connection((host, port), timeout=10)
        if u.scheme == "https":
            s = ssl.create_default_context().wrap_socket(s, server_hostname=host)
        key = base64.b64encode(os.urandom(16)).decode()
        path = (u.path.rstrip("/") or "") + "/ws?clientId=" + urllib.parse.quote(self.client_id)
        s.sendall((f"GET {path} HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                   f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        head = b""
        while b"\r\n\r\n" not in head:
            chunk = s.recv(1024)
            if not chunk:
                raise OSError("웹소켓 연결이 닫혔다")
            head += chunk
        if b" 101 " not in head.split(b"\r\n", 1)[0]:
            raise OSError("웹소켓으로 바꾸지 못했다")
        self._rest = head.split(b"\r\n\r\n", 1)[1]
        s.settimeout(1)
        return s

    def _read(self, n: int) -> bytes:
        buf = self._rest[:n]
        self._rest = self._rest[n:]
        while len(buf) < n:
            if self._stop.is_set():
                raise OSError("stop")
            try:
                chunk = self._sock.recv(n - len(buf))  # type: ignore[union-attr]
            except socket.timeout:
                continue
            if not chunk:
                raise OSError("웹소켓이 닫혔다")
            buf += chunk
        return buf

    def _loop(self) -> None:
        try:
            self._sock = self._connect()
            self.alive = True
            self.ready.set()
            text = b""
            while not self._stop.is_set():
                b0, b1 = self._read(2)
                op, n = b0 & 0x0F, b1 & 0x7F
                if n == 126:
                    n = struct.unpack(">H", self._read(2))[0]
                elif n == 127:
                    n = struct.unpack(">Q", self._read(8))[0]
                mask = self._read(4) if b1 & 0x80 else b""
                data = self._read(n)
                if mask:
                    data = bytes(c ^ mask[i % 4] for i, c in enumerate(data))
                if op == 8:  # 닫기
                    return
                if op == 9:  # 핑 → 퐁 (클라이언트 프레임은 마스크를 쓴다)
                    m = os.urandom(4)
                    self._sock.sendall(bytes([0x8A, 0x80 | len(data)]) + m + bytes(c ^ m[i % 4] for i, c in enumerate(data)))
                    continue
                if op in (1, 0):  # 글 (이어지는 조각 포함)
                    text += data
                    if b0 & 0x80:
                        self._message(text)
                        text = b""
                # 2(이진 — 미리보기 그림)는 버린다
        except Exception:  # 진행을 못 받아도 그림은 그린다 (끝은 /history로 묻는다)
            pass
        finally:
            self.alive = False
            self.ready.set()
            self.done.set()  # 기다리던 쪽을 깨운다

    def _message(self, raw: bytes) -> None:
        try:
            m = json.loads(raw.decode("utf-8", "replace"))
        except ValueError:
            return
        d = m.get("data") or {}
        if self.prompt_id and d.get("prompt_id") not in (None, self.prompt_id):
            return
        t = m.get("type")
        mine = bool(self.prompt_id) and d.get("prompt_id") == self.prompt_id
        if t in ("executing", "progress") and (mine or not self.prompt_id):
            self.started.set()
        if t in ("execution_success", "execution_error", "execution_interrupted") and mine:
            if self.on_stage:
                self.on_stage({"stage": "execution_done", "type": t})
            self.done.set()  # 실행 끝
        elif t == "executing" and d.get("node") is None and mine:
            if self.on_stage:
                self.on_stage({"stage": "execution_done", "type": "executing_none"})
            self.done.set()  # 실행 끝 (예전 ComfyUI: 노드가 없는 executing)
        elif t == "execution_start":
            if mine or not self.prompt_id:
                self.started.set()
            if self.on_progress:
                self.on_progress({"stage": "start"})
            if self.on_stage:
                self.on_stage({"stage": "execution_start"})
        elif t == "execution_cached" and mine:
            self.started.set()
            nodes = d.get("nodes")
            if self.on_stage and isinstance(nodes, list):
                self.on_stage({"stage": "cached", "count": len(nodes)})
        elif t == "executing" and d.get("node") is not None and mine:
            nid = str(d.get("node"))
            if self.on_progress:
                self.on_progress({"stage": "start", "node": nid})
            if self.on_stage:
                self.on_stage({"stage": "node", "node": nid})
        elif t == "progress" and d.get("max"):
            val, mx = int(d.get("value") or 0), int(d["max"])
            if self.on_progress:
                self.on_progress({"stage": "step", "value": val, "max": mx})
            if self.on_stage:
                self.on_stage({"stage": "step", "value": val, "max": mx})


def node_errors(errs: Any) -> str:
    if not isinstance(errs, dict):
        return ""
    out = []
    for nid, e in errs.items():
        for x in e.get("errors", []):
            out.append(f"{nid}번 {e.get('class_type', '')}: {x.get('message', '')} {x.get('details', '')}".strip())
    return "; ".join(out)
