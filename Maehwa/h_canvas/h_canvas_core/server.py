"""H-Canvas HTTP 서버. 게임 화면(파일로 연 index.html·스튜디오의 플레이 화면)이 부른다.

  GET  /ping                         { name: "H-Canvas", version, data, workflows(기본), custom(workflows/custom/ — Custom 프리셋), features(["regions"] — 사람별 칸, MaidLife F-15) }
  GET  /workflows                    워크플로마다 찾은 자리 (또는 오류)
  POST /generate  {…}                그림을 요청한다 → { status: done|queued|running|error, path?, position?, error? }
       comfyUrl, preset{…, name}, style{name}, who, name, positive, negative, seed, loras[{name,strength,clipStrength}], nai?(NovelAI 요청 본문)
       저장: images/{프리셋명}/{스타일명}/{캐릭터명(없으면 '배경')}/{name}.webp (Pillow를 불러오지 못하면 .png)
       regenerate: true면 이미 있어도 다시 그려 그 파일을 바꾼다 (게임 화면의 '다시 그리기')
  GET  /status?path=<경로(확장자 없이)>   → { status, path?, v?(판 — 다시 그리면 바뀐다), … }
  GET  /wait?since=<판>                → { v }  그림 상태가 바뀔 때까지 기다린다 (최대 20초)
  GET  /prompt?path=<경로>            고친 프롬프트 { positive, negative } 또는 {} (그림 옆의 .prompt.json)
  POST /prompt    { path, positive, negative } 저장 · { path, reset: true } 지우기(원본 프롬프트로)
  GET  /images/<경로>                 그림 파일
  POST /check     { comfyUrl, preset } → { version, workflow(찾은 자리), missing(ComfyUI에 없는 노드) }
  GET  /models?comfyUrl=&kind=        ComfyUI 모델 목록
  POST /queue/clear                   기다리는 그림을 버린다 (장면이 빨리 바뀔 때)
  POST /cancel  { paths: [...] }      그 요청들 중 아직 시작하지 않은 것만 뺀다 → { cancelled: [...] } (지나간 장면 — 개척도시 F-55)
  POST /shutdown                      H-Canvas을 끈다
  GET  /loras/settings?comfyUrl=     게임 LoRA 받기 설정 { comfyDir, civitaiKey(있나), root(찾은 ComfyUI loras 폴더 또는 null) } (loras.py)
  POST /loras/settings { comfyDir?, civitaiKey? }  저장 (빈 글은 지운다)
  POST /loras/download { comfyUrl, gameLoras }  빠진 게임 LoRA를 뒤에서 받는다 (이미지 생성 설정의 '다운로드 시작') · GET /loras/progress → { running, current, percent, done, errors }
  POST /loras/check { comfyUrl, gameLoras }  → { civitaiKey, blocked(Civitai가 막은 ID), missing(ComfyUI에 없는 게임 LoRA) } — 화면의 Civitai 키 창 (F-16)
  GET  /nai/status · POST /nai/token · GET /nai/quota[?refresh=1] · POST /nai/generate   NovelAI (src/gen/nai.ts와 같은 길)
  제작자 권장 그림 설정 (game.yaml images.recommend — models.py, docs/MODELS-DOWNLOAD.md):
  POST /models/check { comfyUrl, game, models[{kind,file,civitai,sha256?}] } → { items[{kind,file,have?,size?,dest?,error?}], need, free, civitaiKey }
  POST /models/download { comfyUrl, game, models } 빠진 것을 뒤에서 받는다 · GET /models/progress → { running, current, percent, done, errors }
  POST /models/identify { comfyUrl, files[{kind,name}] } → 제작자 컴퓨터의 모델 파일 sha256 → Civitai 버전 ID (스튜디오의 '권장 설정으로')
  GET  /workflows/custom/file?name= → { data, map? } (Custom 프리셋의 워크플로 — 권장 설정에 싣는다) · POST /workflows/custom/save { name, data, map? } 받은 권장 설정의 워크플로를 workflows/custom/에

ComfyUI로 보낸 요청은 창과 <데이터 폴더>/logs/comfy-YYYY-MM-DD.jsonl에 남긴다 (log.py).

다른 사이트의 페이지가 쓰지 못하게, 요청의 Origin은 이 컴퓨터(127.0.0.1·localhost)나 파일로 연 페이지(null · Electron 등은 file://)여야 한다.
로컬 창구는 Host가 이 컴퓨터(127.0.0.1·localhost·[::1])일 때만 받는다 (DNS 리바인딩 — 남의 도메인을 127.0.0.1로 돌려 같은 출처인 척하는 페이지).
로컬 비밀이 있어야 하는 길 (needs_key — 2026-11-29 사용자 결정):
  /remote/* 모두
  POST /shutdown · /nai/token · /nai/generate · /loras/settings · /loras/download · /loras/check · /models/check · /models/download · /models/identify ·
       /nodes/install · /nodes/consent · /workflows/custom/save · /queue/clear · /prompt · /comfy/allow · /pack/generate · /pack/manifest · /pack/stop
  GET  /nai/quota(토큰으로 NovelAI에 묻는다) · /loras/settings(ComfyUI 폴더 경로·Civitai 키가 있나) · /gen(PC 그림 설정) · /workflows/custom/file(사용자 워크플로)
  POST /generate는 본문에 nai·gameWorkflow·inputs·regenerate가 있을 때만 (프리셋 그림은 비밀 없이 — 재감사 S2)
  그림 읽기도 (H5 — 2026-11-29 사용자 결정): GET /packs/index · /pack/files · /packs/file/* · /images/* · /status · /prompt · /game/* — <img>용으로 /images/*·/packs/file/*만 쿼리 ?k=<비밀>도.
       /ping의 워크플로 이름(workflows·custom)도 비밀이 있을 때만 (기본 답은 그대로)
  그대로 두는 길(비밀 없는 상태): /ping · /generate(프리셋 그림) · /wait · /cancel · /pack/list-errors · /workflows · GET /models · /check · /nai/status(설정됐나 하나뿐) ·
       /loras/progress · /models/progress · /nodes/status
  /ping의 data(자료 폴더 경로)는 Origin 머리글이 없거나(같은 컴퓨터의 프로그램) 비밀이 붙은 요청에만 싣는다
  /cancel은 비밀 없이 둔다: 아직 시작하지 않은 그림을 빼기만 한다(남의 그림을 빼도 다시 청하면 된다 — 낮음)
/remote/*(휴대폰 연결 켜기·코드·기기·설정)와 위 관리 길은 설치마다의 로컬 비밀(헤더 X-HCanvas-Key)도 있어야 한다: Origin null은 파일로 연 게임뿐 아니라
  아무 사이트의 sandbox iframe·data: 페이지도 보내므로 Origin으로 가릴 수 없다. 비밀은 <데이터>/.state/local-key에 두고,
  게임 화면이 읽도록 <데이터>/local-key.js(window.__hcanvasKey)에도 적는다 (배포판: index.html 옆 h_canvas/local-key.js — 파일로 연 게임은 <script>로 읽는다.
  다른 사이트는 이 컴퓨터의 파일을 읽지 못한다). 스튜디오는 자기 H-Canvas의 데이터 폴더에서 읽어 플레이 화면에 준다.
본문 크기 상한: 로컬 64MB · 원격 16MB · /pair 4KB (넘으면 413).
요청의 comfyUrl(쿼리든 본문이든 모든 길): 루프백(127.0.0.0/8·localhost·[::1], 포트 상관없음)이거나 비밀이 붙은 요청으로 등록된 주소만 받는다 — 아니면 400
  (아무 페이지가 H-Canvas를 내부망 요청 중계로 쓰지 못하게 — 2026-11-29 사용자 결정). 등록: POST /remote/gen의 settings.url(게임이 그림 설정을 불러오거나 저장할 때) ·
  POST /comfy/allow { url } (비밀 필요). 목록은 .state/comfy-allow.json. 원격 기기의 요청은 comfyUrl을 보지 않고 이 PC의 주소(comfy_url)를 쓴다.
  comfyUrl은 scheme://host:port만 — 경로·쿼리·조각·user@는 400 (끝의 / 하나는 된다). GET /models의 kind는 영문·숫자·_·- 이름만, 답은 글 목록만. ComfyUI 요청은 리다이렉트를 따르지 않는다 (재감사 S1).
  휴대폰이 쓰는 이 PC의 ComfyUI 주소(comfy_url)는 비밀이 붙은 /remote/gen·/comfy/allow에서만 바뀐다 (비밀 없는 /generate는 바꾸지 않는다 — 재감사 A6).
.state에 쓸 수 없어도 켠다: 이번 실행에만 쓰는 비밀로 (local-key.js를 쓸 수 있으면 게임 화면은 그것으로 — 재감사 C5).

휴대폰 연결 (docs/MOBILE-REMOTE-CANVAS.md — remote.py): 이 창구(로컬)에서만 켜고 끈다
  GET  /remote/status                 { on, port, fingerprint, addresses[{address, kind: lan}], devices[{id,name,created,seen}], pairing?{expires} }
       지금은 집 안 와이파이(LAN)만 (remote.USE_TAILSCALE = False — 2026-11-29 사용자 결정): 주소·QR에 Tailscale을 넣지 않고, 원격 창구는 사설 LAN 대역·루프백에서 온 연결만 받는다
       연결 코드·QR은 여기에 싣지 않는다 — POST /remote/pairing의 답에서만 (한 번 보이고 끝)
  POST /remote/start { port?, host?(0.0.0.0 기본 · 127.0.0.1은 시험용 — 밖에 열지 않는다) } · POST /remote/stop   원격 창구(HTTPS, 기본 8290)를 켜고 끈다 (켠 것은 기억한다 — 다음에 H-Canvas를 켜면 다시 켠다)
  GET  /packs/index[?game=<게임 ID>]  게임 폴더 packs/의 팩 목록 { packs: [pack.js의 내용…], v } — 게임 전체 팩(<id>/pack.js)과 제작자 팩(<폴더>/<종류>/pack.js). v: 가장 늦게 바뀐 pack.js의 시각
  GET  /packs/file/<팩>/<파일>        팩 그림 하나 (packs/ 아래, 그림 파일만) — 휴대폰이 PC의 팩·사전 생성 그림을 받는다 (2단계)
  POST /remote/gen { game, settings }  PC 게임의 지금 그림 설정(프리셋·스타일 — 이미지 생성 설정)을 기억한다 (게임이 설정을 불러오거나 저장할 때 — 로컬 창구만)
  GET  /gen?game=<게임 ID>            그 설정 { settings } (ComfyUI 주소는 빼고) — 휴대폰은 PC의 그림 설정을 그대로 쓴다 (2026-11-29 사용자 결정)
  POST /remote/pairing                새 연결 코드 → status + pairing{code, expires, qr, check} (6자리·QR, 5분 동안 한 번. check: 확인 숫자 — 코드로 짝지을 때 앱이 보이는 숫자와 견준다)
  POST /remote/revoke { id }          짝지은 기기를 끊는다
상태 폴더 (2026-11-29 사용자 결정): 설정·휴대폰 인증서·짝지은 기기는 Canvas(state_dir) — 배포판은 %LOCALAPPDATA%/H-Engine/H-Canvas/<게임 ID>/ (h_canvas.py --id 또는 ../index.html),
  없으면 <데이터>/.state. 로컬 비밀(local-key)만은 늘 <데이터>/.state.
휴대폰 앱이 PC에서 게임을 받는다 (원격 창구, 기기 토큰): GET /game/manifest { id, version, files[{path,size,sha256}], hash } · GET /game/file/<경로>
  — h_canvas/ 옆의 내보낸 게임 폴더 (game_file_ok: h_canvas/·saves/·packs/·export/·숨은 것·local-key.js·start.cmd·sounds.cmd·*.part는 빼고)
LLM 중계 (llm.py — docs/LLM-MODE.md §8, 2026-12-01): POST/GET /llm/config · GET /llm/models · POST /llm/test · POST /llm/chat(SSE를 그대로 흘림) · POST /llm/abort
  — 로컬은 관리 비밀(설정·시험은 로컬만), 원격은 기기 토큰으로 GET /llm/config·/llm/models·POST /llm/chat·/llm/abort. 자세한 것은 llm.py 머리
팩 그림 (팩 화면·사전 생성):
  POST /pack/generate {…/generate와 같다, pack, file, live?, key?, game?, maker?, cast?, part?}  key(팩 키)를 주면 다 그린 뒤(이미 있던 그림이면 바로) H-Canvas가 pack.js에 key → 파일을 넣는다
       (팩 화면을 닫아도). pack.js가 없으면 game으로 { id, game, maker?, cast?, part?, images }를 만든다 — game도 없으면 넣지 않는다. 있는 pack.js에 maker·cast·part가 빠졌으면 채운다.
       읽을 수 없는 pack.js(엄격한 JSON이 아님)는 건드리지 않고 실패로 남긴다 → GET /pack/list-errors { errors[{pack,key,error,at}] } (최근 50). 바꿔치기가 잠겨 있으면(PermissionError) 조금 기다려 다시
  POST /pack/manifest { pack, script }  pack.js 쓰기 — 디스크와 합친다: 디스크 쪽은 실제 있는 파일만, 같은 키는 보낸 쪽이 이긴다(packs.ts mergePackImages와 같다). 다른 칸은 보낸 쪽
  pack.js·index.js를 쓸 때마다 옆에 pack.html·index.html도 (같은 자료 — 파일로 연 배포판은 이것을 격리 틀로 연다, src/gen/plan.ts packPage·packIndexPage와 같은 글).
    켤 때: 엄격한 JSON인 pack.js·index.js마다 페이지가 없거나 오래됐으면 쓴다 (ensure_pack_pages — 못 쓴 팩은 /pack/list-errors)
  원격 창구는 짝지은 기기의 토큰(Authorization: Bearer)이 있어야 하고, remote.ALLOWED의 기능만 받는다 (POST /pair { code | secret, name } → { token, id }만 토큰 없이)
  원격 /generate: ComfyUI 주소는 이 PC의 것. 장면별 워크플로는 그래프를 받지 않고 gameWorkflow.path(게임 폴더 기준 .json)로 이 PC의 게임 폴더에서 읽는다.
    NovelAI(nai)는 PC와 같이 받는다 — PC의 토큰으로 그린다 (2026-11-29 사용자 결정: PC와 똑같이 허용하되 워크플로는 PC 게임 폴더의 것만)
  원격 창구는 동시 연결 상한(remote.MAX_CONNECTIONS)과 연결마다 기한(remote.REQUEST_DEADLINE)이 있다
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import re
import secrets
import select
import json
import os
import shutil
import socket
import ssl
import threading
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

from . import VERSION
from .comfy import Comfy, ComfyError
from .gpu import LocalGpuGate
from .jobs import Jobs, image_path
from .llama_mgr import LlamaManager
from .llm import CHAT_BODY_MAX as LLM_CHAT_MAX, Llm, LlmError
from .log import RequestLog, describe
from .loras import LoraError, Loras
from .models import Models
from .nai import Nai, NaiError
from .nodes import Nodes
from . import regions as regions_mod
from . import remote as remote_mod
from .remote import Remote, QUEUE_CAP, allowed as remote_allowed
from .workflow import Workflow, WorkflowError, add_bg_removal, default_workflow, list_workflows, load_workflow, workflow_from_data

FEATURES = ["regions"]  # /ping이 알리는 기능 — regions: 사람별 칸 (MaidLife F-15). 엔진은 없으면 예전 본문으로
TYPES = {".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg"}

MAX_BODY_LOCAL = 64 * 1024 * 1024  # 로컬 창구 본문 상한 (그림 입력 base64가 실린다)
MAX_BODY_REMOTE = 16 * 1024 * 1024  # 원격 창구
MAX_BODY_PAIR = 4096  # POST /pair — 토큰 없이 받는 본문
LOCAL_HOSTS = ("127.0.0.1", "localhost", "::1")
# 로컬 비밀(X-HCanvas-Key)이 있어야 하는 관리 길 (2026-11-29 사용자 결정 — /remote/*와 같은 비밀): PC의 상태·설정을 바꾸거나, 돈(NovelAI Anlas)이 들거나,
#   비밀(토큰·Civitai 키·폴더 경로)을 다루거나, 파일을 쓰는 길. 게임이 그림을 그리고 보는 길(/ping·/generate·/status·/wait·/images·/cancel·GET /prompt·/packs/*·/pack/files·
#   /workflows·GET /models·/check·/nai/status·/loras/progress·/models/progress·/nodes/status·/workflows/custom/file)은 그대로 — Origin(이 컴퓨터·null)과 Host만 본다
ADMIN_POST = frozenset({
    "/shutdown", "/nai/token", "/nai/generate",
    "/loras/settings", "/loras/download", "/loras/check",
    "/models/check", "/models/download", "/models/identify",
    "/nodes/status", "/nodes/install", "/nodes/consent", "/workflows/custom/save",
    "/queue/clear", "/prompt", "/comfy/allow",
    "/llm/config", "/llm/test", "/llm/chat", "/llm/abort",  # LLM 중계 (llm.py — 2026-12-01). 원격은 기기 토큰으로 /llm/chat·/llm/abort만
    "/llm/models/check", "/llm/models/download", "/llm/models/cancel", "/llm/runtime/start", "/llm/runtime/stop",  # 내장 llama.cpp · 모델 자동 다운로드 (2026-12-04)
    "/pack/generate", "/pack/manifest", "/pack/stop",
    "/bug/save",  # 버그 로그의 세이브 (2026-12-19) — 이 PC의 게임 화면만
})
ADMIN_GET = frozenset({"/nai/quota", "/loras/settings", "/gen", "/workflows/custom/file", "/llm/config", "/llm/models", "/llm/local-models", "/llm/download/progress"})  # /gen: PC 그림 설정 · /workflows/custom/file: 사용자 워크플로 (재감사 — 휴대폰의 GET /gen은 원격 창구의 토큰으로)


# 그림 읽기 길 (H5 — 2026-11-29 사용자 결정: 그림을 읽는 길도 비밀이 있어야). 원격 창구는 기기 토큰으로 (remote.ALLOWED)
READ_GET = frozenset({"/packs/index", "/pack/files", "/status", "/prompt", "/game/manifest"})
READ_PREFIX = ("/images/", "/packs/file/")  # <img>는 머리글을 못 붙인다: 이 둘만 쿼리 ?k=<비밀>도 받는다


def needs_key(method: str, path: str) -> bool:
    """로컬 창구에서 X-HCanvas-Key가 있어야 하는 요청인가 (/remote/* 모두 + ADMIN_POST·ADMIN_GET + 그림 읽기 READ_GET·READ_PREFIX). 미리 묻기(OPTIONS)는 아니다"""
    if method == "OPTIONS":
        return False
    return path.startswith(("/remote/", "/game/")) or (method == "POST" and path in ADMIN_POST) or (method == "GET" and (path in ADMIN_GET or path in READ_GET or path.startswith(READ_PREFIX)))
_WF_NAME = re.compile(r"^[\w.\- ]+$")


class BodyTooLarge(ValueError):
    pass


COMFY_ALLOW_MAX = 20


def comfy_origin(url: str) -> str | None:
    """ComfyUI 주소의 scheme://host:port (소문자, 기본 포트를 채운다). http(s)가 아니거나 호스트가 없으면 None.
    scheme://host:port만 받는다 — 경로·쿼리·조각(#)·사용자 정보(user@)가 있으면 None (끝의 / 하나는 된다). 경로를 붙여 같은 컴퓨터의 다른 길을 대신 읽지 못하게 (재감사 S1)"""
    if "?" in str(url) or "#" in str(url):  # 빈 쿼리·조각('…?', '…#')도 (재감사 3차 H1)
        return None
    try:
        u = urllib.parse.urlparse(str(url).strip())
        if u.scheme not in ("http", "https") or not u.hostname:
            return None
        if u.path not in ("", "/") or u.query or u.fragment or u.params or u.username is not None or u.password is not None or "@" in u.netloc:
            return None
        port = u.port or (443 if u.scheme == "https" else 80)
    except ValueError:
        return None
    host = u.hostname.lower()
    return f"{u.scheme}://{'[' + host + ']' if ':' in host else host}:{port}"


_ABS_PATH = re.compile(r"(?<![\w./\-])(?:[A-Za-z]:[\\/]|\\\\|/)(?:[^\\/:*?\"'<>|\r\n]+[\\/])+([^\s'\"<>|:*?\\/]*)")  # 폴더 이름에는 빈칸도 (예: Blue Blood)


def public_text(msg: str) -> str:
    """비밀 없는 요청에 돌려줄 오류 글 (재감사 3차 H2·H4): ComfyUI가 보낸 본문은 빼고 상태 코드만, 절대 경로는 파일 이름만"""
    t = re.sub(r"\\{2,}", r"\\", str(msg or ""))  # repr(OSError)처럼 두 겹 \\로 적힌 경로도 (재감사 4차 T2)
    m = re.search(r"ComfyUI (\d{3})\b", t)  # 글 가운데에 있어도: 그 뒤(ComfyUI가 보낸 본문)는 버린다
    if m:
        t = t[:m.start()] + f"ComfyUI {m.group(1)}"
    else:
        c = t.find("ComfyUI(")
        if c >= 0 and "연결할 수 없다" in t[c:]:
            t = t[:c] + "ComfyUI에 연결할 수 없다"
    return _ABS_PATH.sub(lambda x: x.group(1) or "…", t)


def read_key(local_key: str) -> str:
    """그림 읽기 전용 열쇠 = HMAC-SHA256(로컬 비밀, "images")의 16진수 (재감사 4차 T4 — 사용자 결정: 따로 둔다). src/canvas.ts canvasReadKey와 같다.
    GET /images/*·/packs/file/*의 쿼리 ?k=로만 받는다 — 주소(로그·기록)에 남아도 관리 길은 열리지 않는다"""
    return hmac.new(local_key.encode(), b"images", hashlib.sha256).hexdigest() if local_key else ""


def public_json(v: Any) -> Any:
    """비밀 없는 요청에 돌려줄 JSON: 글마다 public_text (경로는 파일 이름만, ComfyUI 본문은 빼고 — 재감사 4차 T2)"""
    if isinstance(v, str):
        return public_text(v)
    if isinstance(v, dict):
        return {k: public_json(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [public_json(x) for x in v]
    return v


def comfy_loopback(url: str) -> bool:
    """이 컴퓨터의 ComfyUI인가 (127.0.0.0/8 · localhost · ::1 — 포트 상관없음)"""
    try:
        h = (urllib.parse.urlparse(str(url).strip()).hostname or "").lower()
    except ValueError:
        return False
    if h == "localhost":
        return True
    try:
        import ipaddress
        return ipaddress.ip_address(h).is_loopback
    except ValueError:
        return False


def host_ok(host: str | None, extra: tuple[str, ...] = ()) -> bool:
    """Host 헤더가 이 컴퓨터인가 (포트는 보지 않는다). '[::1]:8288' · 'localhost:8288' · '127.0.0.1'"""
    if not host:
        return False
    h = host.strip().lower()
    if h.startswith("["):
        name = h[1:h.find("]")] if "]" in h else ""
    else:
        name = h.rsplit(":", 1)[0] if h.count(":") == 1 else h
    return name in LOCAL_HOSTS or name in extra


def game_workflow_file(game_dir: str, rel: str) -> str:
    """원격 기기의 장면별 워크플로: 게임 폴더 기준 상대 경로의 .json (밖으로 나가는 경로·숨은 폴더·.json이 아닌 것은 거절)"""
    parts = [x for x in str(rel or "").replace("\\", "/").split("/") if x]
    if not parts or any(x in (".", "..") or x.startswith(".") or _BAD_PATH.search(x) for x in parts) or not parts[-1].lower().endswith(".json") or parts[-1].lower().endswith(".map.json"):
        raise ValueError(f"워크플로 경로가 이상하다: {rel!r} (게임 폴더 기준 .json)")
    root = os.path.realpath(game_dir)
    f = os.path.realpath(os.path.join(root, *parts))
    if os.path.commonpath([root, f]) != root:
        raise ValueError(f"워크플로 경로가 게임 폴더 밖이다: {rel!r}")
    if not os.path.isfile(f):
        raise ValueError(f"PC의 게임 폴더에 워크플로 '{rel}'이 없다")
    return f


_PACK_ID = re.compile(r"^[A-Za-z0-9가-힣_.-]{1,80}$")


def pack_ok(pack: str) -> bool:
    """팩 ID: '<팩>' 또는 '<제작자>-<캐릭터>/<종류>' (한 단계 폴더까지). 조각마다 검사한다"""
    parts = pack.split("/")
    return 1 <= len(parts) <= 2 and all(_PACK_ID.match(x) and not x.startswith(".") for x in parts)


def pack_rel(pack: str, file: str) -> str:
    """packs/ 아래 상대 경로 '<팩>/<파일>' — 팩 ID·파일 경로를 검사한다 (.. · 절대 경로 · 이상한 글자는 거절)"""
    if not pack_ok(pack):
        raise ValueError(f"팩 ID가 이상하다: {pack!r}")
    parts = [x for x in file.replace("\\", "/").split("/") if x]
    if not parts or any(x in (".", "..") or x.startswith(".") or _BAD_PATH.search(x) for x in parts):
        raise ValueError(f"팩 파일 경로가 이상하다: {file!r}")
    return "/".join([pack, *parts])


_BAD_PATH = re.compile(r'[:*?"<>|\x00-\x1f]')


def pack_files(packs_dir: str, pack: str) -> list[str]:
    """그 팩 폴더의 그림 파일 (packs/<팩>/ 아래 상대 경로, / 구분)"""
    if not pack_ok(pack):
        raise ValueError(f"팩 ID가 이상하다: {pack!r}")
    base = os.path.join(packs_dir, pack)
    out: list[str] = []
    for root, _dirs, files in os.walk(base):
        for f in files:
            if os.path.splitext(f)[1].lower() in TYPES:
                out.append(os.path.relpath(os.path.join(root, f), base).replace(os.sep, "/"))
    return sorted(out)


PACK_LOCK = threading.Lock()
PACK_JOB = object()  # /pack/generate가 단 표시 (요청 본문 JSON으로는 만들 수 없는 값 — 재감사 4차 V2)
PACK_WRITE_TRIES = 6
PACK_META = ("maker", "cast", "part")  # 제작자·캐릭터별 팩의 칸 — 게임이 이것으로 팩을 찾는다 (재감사 N1)  # pack.js 읽고-합쳐-쓰기를 한 번에 (팩 화면의 쓰기와 H-Canvas가 다 그린 팩 그림 넣기가 서로 덮지 않게)


def merge_pack_images(disk: Any, mine: dict, files: set[str] | None) -> dict:
    """src/browser/packs.ts mergePackImages와 같은 규칙: 디스크 쪽은 실제 있는 파일만 남기고, 같은 키는 쓰는 쪽(mine)이 이긴다"""
    out = {k: f for k, f in (disk.items() if isinstance(disk, dict) else []) if isinstance(f, str) and (files is None or f in files)}
    out.update(mine)
    return out


class PackListError(ValueError):
    """pack.js를 읽을 수 없어(엄격한 JSON이 아님) 건드리지 않았다 — 그림은 저장됐고 목록에 넣지 못했을 뿐"""


def _read_manifest(packs_dir: str, pack: str) -> dict | None:
    """pack.js의 목록. 파일이 없으면 None. 있는데 읽을 수 없으면(엄격한 JSON이 아님·글자 깨짐) PackListError — 서버는 그런 파일을 덮어쓰지 않는다 (재감사 N5)"""
    f = os.path.join(packs_dir, pack, "pack.js")
    if not os.path.isfile(f):
        return None
    try:
        with open(f, encoding="utf-8") as fh:
            m = parse_pack_script(fh.read())
    except (OSError, UnicodeDecodeError) as e:
        raise PackListError(f"packs/{pack}/pack.js를 읽지 못했다: {e}") from None
    if m is None:
        raise PackListError(f"packs/{pack}/pack.js가 HEnginePack(엄격한 JSON); 꼴이 아니라 건드리지 않았다")
    return m


def _atomic_write(path: str, text: str) -> None:
    """<path>.part에 쓴 뒤 바꿔치기. PermissionError(윈도우 — 브라우저·백신이 그 파일을 열고 있다)면 조금 기다려 다시, 끝내 안 되면 .part를 지우고 알린다 (재감사 N6·H3)"""
    tmp = path + ".part"
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    for i in range(PACK_WRITE_TRIES):
        try:
            os.replace(tmp, path)
            return
        except PermissionError:
            if i == PACK_WRITE_TRIES - 1:
                try:
                    os.remove(tmp)
                except OSError:
                    pass
                raise
            time.sleep(0.2 * (i + 1))


# 자료 쪽 pack.html·index.html (2026-11-29 사용자 결정 — 파일로 연 배포판도 pack.js를 실행하지 않는다): 게임은 이 페이지를 격리 틀(sandbox)로 열어
#   postMessage로 자료만 받는다. src/gen/plan.ts packPage·packIndexPage와 글자 하나까지 같게 (시험: test/fixtures/pack-page-vector.json).
#   JSON은 JSON.stringify처럼 빈칸 없이, '<'·U+2028·U+2029는 \u 꼴로 (</script>로 끊기지 않게)
def page_json(v: Any) -> str:
    return json.dumps(v, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def pack_page(m: Any) -> str:
    return '<!doctype html><meta charset="utf-8"><title>H-Engine pack</title><script>parent.postMessage({hePack:' + page_json(m) + '},"*")</script>\n'


def pack_index_page(found: list) -> str:
    return '<!doctype html><meta charset="utf-8"><title>H-Engine packs</title><script>parent.postMessage({hePacks:' + page_json(found) + '},"*")</script>\n'


def _write_manifest(packs_dir: str, pack: str, m: dict, head: str = "") -> None:
    """pack.js와 그 옆 pack.html(같은 자료 — 파일로 연 게임이 읽는 쪽)을 원자적으로 쓴다 (부르는 쪽이 PACK_LOCK을 쥔다)"""
    d = os.path.join(packs_dir, pack)
    os.makedirs(d, exist_ok=True)
    _atomic_write(os.path.join(d, "pack.js"), (head + "\n" if head else "") + "HEnginePack(" + json.dumps(m, ensure_ascii=False, indent=1) + ");\n")
    _atomic_write(os.path.join(d, "pack.html"), pack_page(m))


def write_pack_manifest(packs_dir: str, pack: str, script: str) -> None:
    """packs/<팩>/pack.js — 팩 화면이 만든 목록 글 (HEnginePack({...}); 꼴만 받는다).
    디스크의 목록과 합쳐 쓴다 (merge_pack_images — 그 사이 H-Canvas가 넣은 그림을 지우지 않게). 다른 칸은 보낸 쪽이 이긴다. 글 앞의 // 줄은 그대로"""
    if not pack_ok(pack):
        raise ValueError(f"팩 ID가 이상하다: {pack!r}")
    lines = script.splitlines()
    body = "\n".join(x for x in lines if not x.startswith("//")).strip()
    if not body.startswith("HEnginePack(") or not body.endswith(");"):
        raise ValueError("팩 목록 글은 HEnginePack({...}); 꼴이어야 한다")
    m = json.loads(body[len("HEnginePack("):-2])  # JSON만 (코드가 섞이지 않게)
    if not isinstance(m, dict) or not isinstance(m.get("images"), dict):
        raise ValueError("팩 목록에 images가 없다")
    head = "\n".join(x for x in lines if x.startswith("//"))
    with PACK_LOCK:
        try:
            disk = _read_manifest(packs_dir, pack)
        except PackListError:  # 읽을 수 없는 pack.js: 팩 화면이 직접 쓰는 것이라 막지는 않되, 옛 파일은 pack.js.broken-<시각>으로 남긴다
            f = os.path.join(packs_dir, pack, "pack.js")
            os.replace(f, f"{f}.broken-{int(time.time())}")
            disk = None
        out = {**(disk or {}), **m, "images": merge_pack_images((disk or {}).get("images"), m["images"], set(pack_files(packs_dir, pack)))}
        if disk and disk.get("cast") not in (None, EXTRAS) and m.get("cast") == EXTRAS and isinstance(disk.get("maker"), str) \
                and pack.split("/")[0] == f"{disk['maker']}-{_FOLDER_SAFE.sub('_', str(disk['cast']))}":
            out["cast"] = disk["cast"]  # 바로잡아 둔 cast를 화면의 옛 목록('*extras')이 되돌리지 않게 (P2·T1)
        _write_manifest(packs_dir, pack, out, head)
        write_pack_index(packs_dir)


EXTRAS = "*extras"  # 조연 팩의 cast (src/browser main.ts·pack-page.ts와 같다). 사람 없는 그림(배경) 팩의 cast는 ''


def pack_meta(src: Any) -> dict:
    """요청의 maker·cast·part. maker·part는 팩 ID처럼 짧은 이름만, cast는 그 밖에 ''(배경)·'*extras'(조연)도 (재감사 3차 P1)"""
    if not isinstance(src, dict):
        return {}
    out: dict = {}
    for k in PACK_META:
        v = src.get(k)
        if isinstance(v, str) and (_PACK_ID.match(v) or (k == "cast" and v in ("", EXTRAS))):
            out[k] = v
    return out


_FOLDER_SAFE = re.compile(r"[^A-Za-z0-9가-힣_.-]+")  # src/browser/main.ts PACK_SAFE — 폴더 이름에 쓰는 캐릭터 ID


def fix_pack_cast(m: dict, pack: str, sent_cast: Any) -> bool:
    """예전 판이 <제작자>-<캐릭터> 폴더의 pack.js에 cast '*extras'를 잘못 적은 것을 바로잡는다 (재감사 3차 P2).
    게임이 보낸 캐릭터 ID(sent_cast)가 있고 폴더 이름이 정확히 <maker>-<그 ID>일 때만 — 이름을 바꾼 조연 팩('mk-조연2' 등)을 캐릭터 팩으로 만들지 않게 (재감사 4차 T1).
    추측으로는 고치지 않는다 (켤 때·목록을 줄 때는 하지 않는다). 고쳤으면 True"""
    if not isinstance(m, dict) or m.get("cast") != EXTRAS or not isinstance(sent_cast, str) or sent_cast in ("", EXTRAS) or not _PACK_ID.match(sent_cast):
        return False
    maker = m.get("maker")
    if not isinstance(maker, str) or not maker or pack.split("/")[0] != f"{maker}-{_FOLDER_SAFE.sub('_', sent_cast)}":
        return False
    m["cast"] = sent_cast
    return True


def add_pack_image(packs_dir: str, pack: str, key: str, file: str, game: str | None = None, meta: Any = None) -> bool:
    """다 그린 팩 그림 하나를 pack.js에 넣는다 (키 → 파일, 같은 키는 바꾼다 — 팩 화면을 닫은 뒤 마저 그린 그림도 팩 방식에서 찾게, 감사 P2).
    pack.js가 아직 없으면 game이 있어야 만든다 ({id, game, maker?, cast?, part?, images}). 있는 pack.js에 maker·cast·part가 빠졌으면 채운다 (재감사 N1).
    읽을 수 없는 pack.js는 건드리지 않고 PackListError (N5). 넣었으면 True"""
    rel = pack_rel(pack, file)  # 경로 검사
    if not isinstance(key, str) or not key or len(key) > 4000:
        raise ValueError("팩 키가 이상하다")
    extra = pack_meta(meta)
    with PACK_LOCK:
        m = _read_manifest(packs_dir, pack)
        if m is None:
            if not game or not _PACK_ID.match(str(game)):
                return False
            m = {"id": pack, "game": str(game), **extra, "images": {}}
        else:
            for k, v in extra.items():
                if m.get(k) is None:  # 빠진 칸만 ('' 배경도 값이다)
                    m[k] = v
        fix_pack_cast(m, pack, (meta or {}).get("cast") if isinstance(meta, dict) else None)  # 게임이 보낸 캐릭터 ID로만 (T1)
        m["images"][key] = rel[len(pack) + 1:]
        _write_manifest(packs_dir, pack, m, "// H-Engine 이미지 팩 목록 (팩 화면과 H-Canvas가 쓴다)")
        write_pack_index(packs_dir)
    return True


def parse_pack_script(text: str) -> dict | None:
    """pack.js의 글 → 목록 (HEnginePack({...}); — 예전 이름 FaithPack도). JSON이 아니거나 id·images가 없으면 None (src/browser/packs.ts parsePackScript와 같다)"""
    for name in ("HEnginePack(", "FaithPack("):
        a, b = text.find(name), text.rfind(");")
        if a < 0 or b <= a:
            continue
        try:
            m = json.loads(text[a + len(name):b])
        except ValueError:
            return None
        return m if isinstance(m, dict) and isinstance(m.get("id"), str) and isinstance(m.get("images"), dict) else None
    return None


def read_packs(packs_dir: str, game: str | None = None) -> dict:
    """packs/의 팩 목록 (휴대폰 — 게임이 <script>로 읽는 pack.js와 같은 내용): 게임 전체 팩 <id>/pack.js · 제작자 팩 <폴더>/<종류>/pack.js.
    game을 주면 그 게임의 팩만. v: 가장 늦게 바뀐 pack.js의 시각(ms) — 바뀌었는지 볼 때"""
    found: list[dict] = []
    newest = 0
    if os.path.isdir(packs_dir):
        for folder in sorted(os.listdir(packs_dir)):
            fd = os.path.join(packs_dir, folder)
            if not os.path.isdir(fd) or not _PACK_ID.match(folder) or folder.startswith("."):
                continue
            files = [os.path.join(fd, "pack.js")] + [os.path.join(fd, part, "pack.js") for part in sorted(os.listdir(fd)) if _PACK_ID.match(part) and not part.startswith(".")]
            for f in files:
                if not os.path.isfile(f):
                    continue
                try:
                    with open(f, encoding="utf-8") as fh:
                        m = parse_pack_script(fh.read())
                except (OSError, UnicodeDecodeError):
                    continue
                if not m or (game and m.get("game") != game):
                    continue
                found.append(m)
                newest = max(newest, int(os.path.getmtime(f) * 1000))
    return {"packs": found, "v": newest}


def write_pack_index(packs_dir: str) -> None:
    """packs/index.js — 제작자·캐릭터별 팩(<폴더>/<종류>/pack.js)의 목록. 게임이 이것을 읽어 그 팩들을 불러온다 (파일로 연 게임은 폴더를 볼 수 없다)"""
    found: list[str] = []
    if os.path.isdir(packs_dir):
        for folder in sorted(os.listdir(packs_dir)):
            fd = os.path.join(packs_dir, folder)
            if not os.path.isdir(fd) or not _PACK_ID.match(folder):
                continue
            for part in sorted(os.listdir(fd)):
                if _PACK_ID.match(part) and os.path.isfile(os.path.join(fd, part, "pack.js")):
                    found.append(folder + "/" + part)
    os.makedirs(packs_dir, exist_ok=True)
    _atomic_write(os.path.join(packs_dir, "index.js"), "// H-Engine 이미지 팩 목록 (H-Canvas가 팩을 그릴 때마다 다시 쓴다). 게임이 이 팩들을 불러온다.\nHEnginePacks(" + json.dumps(found, ensure_ascii=False) + ");\n")
    _atomic_write(os.path.join(packs_dir, "index.html"), pack_index_page(found))  # 파일로 연 게임이 읽는 쪽 (G2)


def ensure_pack_pages(packs_dir: str) -> list[tuple[str, str]]:
    """켤 때 한 번: packs/ 아래 엄격한 JSON인 pack.js·index.js마다 옆의 pack.html·index.html이 없거나 더 오래됐으면 쓴다 (예전 팩·받은 팩 zip — G2).
    pack.js·index.js는 건드리지 않는다. 엄격한 JSON이 아닌 pack.js는 [(팩, 까닭)]로 돌려준다 (파일로 연 게임에서 빠진다)"""
    bad: list[tuple[str, str]] = []
    if not os.path.isdir(packs_dir):
        return bad

    def stale(src: str, page: str) -> bool:
        return not os.path.isfile(page) or os.path.getmtime(page) < os.path.getmtime(src)

    with PACK_LOCK:
        for folder in sorted(os.listdir(packs_dir)):
            fd = os.path.join(packs_dir, folder)
            if not os.path.isdir(fd) or not _PACK_ID.match(folder) or folder.startswith("."):
                continue
            packs = [folder] + [f"{folder}/{part}" for part in sorted(os.listdir(fd)) if _PACK_ID.match(part) and not part.startswith(".") and os.path.isdir(os.path.join(fd, part))]
            for pack in packs:
                js = os.path.join(packs_dir, *pack.split("/"), "pack.js")
                if not os.path.isfile(js):
                    continue
                page = os.path.join(os.path.dirname(js), "pack.html")
                if not stale(js, page):
                    continue
                try:
                    m = _read_manifest(packs_dir, pack)
                except PackListError as e:
                    bad.append((pack, str(e) + " - pack.html을 쓰지 못해 파일로 연 게임에서 빠진다"))
                    continue
                if m is not None:
                    try:
                        _atomic_write(page, pack_page(m))
                    except OSError as e:
                        bad.append((pack, f"pack.html을 쓰지 못했다: {e}"))
        ij = os.path.join(packs_dir, "index.js")
        ih = os.path.join(packs_dir, "index.html")
        if os.path.isfile(ij) and stale(ij, ih):
            try:
                with open(ij, encoding="utf-8") as fh:
                    t = fh.read()
                a, b = t.find("HEnginePacks("), t.rfind(");")
                found = json.loads(t[a + len("HEnginePacks("):b]) if a >= 0 and b > a else None
                if isinstance(found, list) and all(isinstance(x, str) for x in found):
                    _atomic_write(ih, pack_index_page(found))
                else:
                    bad.append(("index", "packs/index.js가 HEnginePacks([...]); 꼴이 아니다"))
            except (OSError, UnicodeDecodeError, ValueError) as e:
                bad.append(("index", f"packs/index.js를 읽지 못했다: {e}"))
    return bad


_GAME_HEAD = '<script id="hengine-game" type="application/json">'
_GAME_TAIL = "</script>"


def _read_game_json(f: str) -> str | None:
    """index.html에서 <script id="hengine-game">의 글만 — 앞에서부터 1MB씩 읽다가 찾으면 멈춘다 (2026-12-12).
    그림을 박아 넣은(game.yaml export.embed) index.html은 수백 MB일 수 있어 통째로 읽지 않는다. 못 찾으면 None"""
    buf, start, pos = "", -1, 0
    with open(f, encoding="utf-8") as fh:
        while True:
            chunk = fh.read(1 << 20)
            if not chunk:
                return None
            buf += chunk
            if start < 0:
                i = buf.find(_GAME_HEAD, max(0, pos - len(_GAME_HEAD)))
                if i < 0:
                    keep = len(_GAME_HEAD)  # 머리가 두 조각에 걸칠 수 있다 — 끝만 남긴다
                    buf, pos = buf[-keep:], keep
                    continue
                start = pos = i + len(_GAME_HEAD)
            j = buf.find(_GAME_TAIL, max(start, pos - len(_GAME_TAIL)))
            if j >= 0:
                return buf[start:j]
            pos = len(buf)


def game_info(game_dir: str) -> dict | None:
    """내보낸 게임 폴더(index.html)의 게임 ID·버전 {id, version} — index.html의 <script id="hengine-game"> (src/export.ts). 없거나 읽지 못하면 None"""
    f = os.path.join(game_dir, "index.html")
    try:
        text = _read_game_json(f)
        d = json.loads(text) if text is not None else None
    except (OSError, UnicodeDecodeError, ValueError):
        return None
    if not isinstance(d, dict) or not isinstance(d.get("owner"), str) or not _PACK_ID.match(d["owner"]):
        return None
    g = d.get("game") if isinstance(d.get("game"), dict) else {}
    return {"id": d["owner"], "version": str(g.get("version") or "")}


def user_state_dir(game_id: str) -> str:
    """버전이 바뀌어도 남는 H-Canvas 상태 폴더 (2026-11-29 사용자 결정): %LOCALAPPDATA%\\H-Engine\\H-Canvas\\<게임 ID> (윈도우 밖: ~/.local/share/H-Engine/H-Canvas/<게임 ID>).
    HCANVAS_STATE_ROOT가 있으면 그 아래 (시험)"""
    gid = str(game_id or "")
    if not _PACK_ID.match(gid) or gid.startswith(".") or gid != gid.rstrip(". ") or gid.split(".")[0].upper() in _WIN_RESERVED:  # 윈도우가 못 쓰는 이름 (NUL·COM1 …·끝 점) — 재감사 4차 T5
        raise ValueError(f"게임 ID가 이상하다: {game_id!r}")
    root = os.environ.get("HCANVAS_STATE_ROOT") or (os.path.join(os.environ["LOCALAPPDATA"], "H-Engine", "H-Canvas") if os.environ.get("LOCALAPPDATA") else os.path.join(os.path.expanduser("~"), ".local", "share", "H-Engine", "H-Canvas"))
    return os.path.join(root, gid.lower())  # 대소문자만 다른 ID가 윈도우에서 같은 폴더를 가리키므로 늘 작은 글자로


_WIN_RESERVED = frozenset({"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(1, 10)), *(f"LPT{i}" for i in range(1, 10))})
_OLD_SECRETS = (os.path.join("remote", "key.pem"), "nai-token.json", "loras.json", "llm-key.json")  # 옮긴 뒤 게임 폴더에 남기지 않는 비밀 (TLS 개인 키·NovelAI 토큰·Civitai 키)


def adopt_state(old: str, new: str) -> bool:
    """처음 켤 때 새 상태 폴더가 비었고 옛 <데이터>/.state가 있으면 옮겨 쓴다 (재감사 4차 T5 — 사용자 결정: 같은 게임 ID면 묻지 않고 물려받는다).
    - 임시 폴더에 다 복사한 뒤 이름을 바꾼다 (중간에 끊겨도 반쯤 옮긴 폴더가 남지 않게).
    - local-key는 데이터 폴더마다 두므로 빼고, 휴대폰 연결 '켜짐'과 짝지은 기기 목록은 물려받지 않는다 (배포판에 손으로 넣은 .state의 기기가 플레이어에게 넘어가지 않게).
    - 옮긴 뒤 옛 폴더의 비밀(TLS 개인 키·NovelAI 토큰·Civitai 키·기기 토큰 해시)은 지운다 — 게임 폴더(압축 파일로 나눠 줄 수 있는 곳)에 남지 않게.
    옮겼으면 True"""
    if not os.path.isdir(old) or (os.path.isdir(new) and os.listdir(new)):
        return False
    parent = os.path.dirname(os.path.abspath(new))
    os.makedirs(parent, exist_ok=True)
    tmp = os.path.join(parent, f".{os.path.basename(new)}.adopt-{os.getpid()}")
    shutil.rmtree(tmp, ignore_errors=True)
    shutil.copytree(old, tmp, ignore=shutil.ignore_patterns("local-key", "local-key.part", "*.part"))
    for n in ("llm.json", "llm-key.json"):  # LLM 주소·모델·키도 물려받지 않는다 (기기처럼 — 재감사 A15)
        try:
            os.remove(os.path.join(tmp, n))
        except OSError:
            pass
    rj = os.path.join(tmp, "remote.json")
    if os.path.isfile(rj):
        try:
            with open(rj, encoding="utf-8") as fh:
                d = json.load(fh)
            if isinstance(d, dict):
                d["on"], d["devices"] = False, []
                with open(rj, "w", encoding="utf-8") as fh:
                    json.dump(d, fh, ensure_ascii=False, indent=1)
        except (OSError, ValueError):
            os.remove(rj)
    if os.path.isdir(new):
        os.rmdir(new)  # 빈 폴더 (위에서 비었는지 봤다)
    os.replace(tmp, new)
    for rel in _OLD_SECRETS:
        try:
            os.remove(os.path.join(old, rel))
        except OSError:
            pass
    orj = os.path.join(old, "remote.json")
    if os.path.isfile(orj):
        try:
            with open(orj, encoding="utf-8") as fh:
                d = json.load(fh)
            if isinstance(d, dict) and d.get("devices"):
                d["devices"] = []
                with open(orj, "w", encoding="utf-8") as fh:
                    json.dump(d, fh, ensure_ascii=False, indent=1)
        except (OSError, ValueError):
            pass
    return True


# 휴대폰 앱이 PC에서 게임을 받는다 (2026-11-29 사용자 결정 — 게임을 고쳐도 새 APK가 필요 없게): 내보낸 게임 폴더(index.html이 있는 곳, h_canvas/의 옆)의 파일.
#   빼는 것: h_canvas/(이 서버·파이썬·그림) · saves/ · packs/(그림은 /packs/*로 따로) · export/ · 숨은 파일·폴더 · local-key.js · start.cmd · sounds.cmd · *.part
GAME_WAIT = 20.0  # /game/manifest가 셈을 기다리는 최대 초 — 넘으면 503 '준비하는 중' (원격 연결 기한 REQUEST_DEADLINE보다 짧게)
GAME_SKIP_DIRS = frozenset({"h_canvas", "saves", "packs", "export", "node_modules"})
GAME_SKIP_FILES = frozenset({"local-key.js", "start.cmd", "sounds.cmd", "desktop.ini", "thumbs.db"})
GAME_TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
              ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
              ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".ico": "image/x-icon", ".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".wav": "audio/wav",
              ".m4a": "audio/mp4", ".opus": "audio/ogg", ".flac": "audio/flac", ".mp4": "video/mp4", ".webm": "video/webm", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf"}


def game_file_ok(rel: str) -> bool:
    """휴대폰에 줄 게임 파일인가 (게임 폴더 기준 '/' 경로 — pack_rel과 같은 검사 + 빼는 폴더·파일)"""
    t = str(rel or "")
    if "\\" in t:  # 윈도우는 \도 폴더 구분이다 — h_canvas\.state\… 로 빼는 폴더를 넘지 못하게 (재감사 4차 V1)
        return False
    parts = [x for x in t.split("/") if x]
    if not parts or any(x in (".", "..") or x.startswith(".") or x != x.rstrip(". ") or _BAD_PATH.search(x) for x in parts):  # 끝의 점·빈칸: 윈도우가 떼어 다른 파일이 된다
        return False
    if len(parts) > 1 and parts[0].lower() in GAME_SKIP_DIRS:
        return False
    name = parts[-1].lower()
    if len(parts) == 1 and name.endswith(".json"):  # 게임 폴더 맨 위의 .json — 플레이어가 둔 세이브·설정일 수 있다
        return False
    return name not in GAME_SKIP_FILES and not name.endswith(".part")


def game_manifest(game_dir: str, cache: dict) -> dict:
    """{ id, version, files[{path, size, sha256}], hash } — 내보낸 게임 폴더의 파일 목록. sha256은 (경로·크기·바뀐 시각)이 같으면 다시 셈하지 않는다(cache)"""
    info = game_info(game_dir)
    if not info:
        raise LookupError("이 H-Canvas 옆에 내보낸 게임(index.html)이 없다")
    files: list[dict] = []
    root = os.path.realpath(game_dir)
    for d, dirs, names in os.walk(root):
        rel_d = os.path.relpath(d, root).replace(os.sep, "/")
        dirs[:] = sorted(x for x in dirs if not x.startswith(".") and not (rel_d == "." and x.lower() in GAME_SKIP_DIRS))
        for n in sorted(names):
            rel = n if rel_d == "." else f"{rel_d}/{n}"
            if not game_file_ok(rel):
                continue
            f = os.path.join(d, n)
            try:
                st = os.stat(f)
            except OSError:
                continue
            key = (rel, st.st_size, st.st_mtime_ns)
            sha = cache.get(key)
            if sha is None:
                h = hashlib.sha256()
                with open(f, "rb") as fh:
                    for chunk in iter(lambda: fh.read(1 << 20), b""):
                        h.update(chunk)  # hashlib은 큰 조각을 셀 때 GIL을 놓는다 — 다른 요청 스레드가 함께 돈다
                        time.sleep(0)  # 한 조각마다 양보 (낮은 우선순위 — 미리 셈하는 동안에도 그림 요청이 늦어지지 않게)
                sha = h.hexdigest()
                cache[key] = sha
            files.append({"path": rel, "size": st.st_size, "sha256": sha})
    whole = hashlib.sha256(json.dumps(files, sort_keys=True).encode()).hexdigest()
    return {**info, "files": files, "hash": whole}


class Canvas:
    def __init__(self, data_dir: str, workflow_dirs: list[str], state_dir: str | None = None):
        self.data_dir = os.path.abspath(data_dir)
        # 상태(.state): 휴대폰 인증서·짝지은 기기·NovelAI 토큰·ComfyUI 주소·허용 목록·LoRA 설정·동의·PC 그림 설정. state_dir을 주면 그곳(배포판: 사용자 폴더 — 버전을 바꿔도 같은 인증서),
        #   없으면 예전처럼 <데이터>/.state (스튜디오의 <게임>/.h_canvas). 로컬 비밀(local-key)만은 늘 <데이터>/.state — 게임 화면(local-key.js)·스튜디오가 그 폴더에서 읽는다
        self.state_dir = os.path.abspath(state_dir) if state_dir else os.path.join(self.data_dir, ".state")
        self.workflow_dirs = [os.path.abspath(d) for d in workflow_dirs]
        self.log = RequestLog(self.data_dir)  # ComfyUI·LLM 요청 기록: 창 + logs/{comfy,llm}-날짜.jsonl
        app_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.llama = LlamaManager(app_dir, lambda m: print(m, flush=True))  # 내장 llama-server + GGUF 모델 다운로더 (2026-12-04)
        self.gpu = LocalGpuGate(
            get_comfy_url=lambda: getattr(self, "comfy_url", "http://127.0.0.1:8188"),
            before_comfy=lambda: self.llm.on_before_comfy() if hasattr(self, "llm") else None,
            should_free_comfy=lambda: self.llm.should_free_comfy() if hasattr(self, "llm") else True,
        )  # 로컬 ComfyUI↔LLM GPU 직렬화 + ComfyUI /free VRAM 해제 + 내장 LLM 선택적 언로드
        self.nai = Nai(self.state_dir)
        self.llm = Llm(self.state_dir, comfy_origin, log=self.log, gpu=self.gpu, llama=self.llama)  # LLM 중계 (llm.py — 설정·키는 상태 폴더, 한 번에 하나)
        self.loras = Loras(self.state_dir, lambda m: print(m, flush=True))  # 게임 LoRA 받기 (game.yaml images.loras)
        self.models = Models(self.loras, self.state_dir, lambda m: print(m, flush=True))  # 제작자 권장 그림 설정의 모델 받기 (images.recommend)
        self.nodes = Nodes(self.state_dir, lambda m: print(m, flush=True))  # 커스텀 노드 팩 설치 (ComfyUI-Manager — 2026-11-27)
        self.packs_dir = os.path.join(os.path.dirname(self.data_dir), "packs")  # 게임 폴더의 packs/ (배포판: h_canvas/의 옆 · 스튜디오: <게임>/.h_canvas의 옆) — 팩 화면의 그림 (2026-11-28)
        self.jobs = Jobs(os.path.join(self.data_dir, "images"), self._run, self.packs_dir, self._saved)
        self._wf_cache: dict[str, tuple[float, Workflow]] = {}
        self._lock = threading.Lock()
        self._node_info: dict[str, tuple[float, set[str] | None]] = {}  # ComfyUI 주소 → (읽은 때, 노드 목록) — 칸 나누기가 쓸 수 있는 노드 (MaidLife F-15)
        self._hooks_broken: set[tuple[str, str]] = set()  # 훅 LoRA가 죽은 (주소, 모델) — 다음부터 칸 프롬프트만 (압축 Anima — MaidLife F-15)
        self.remote = Remote(self, self.state_dir)  # 휴대폰 연결 (remote.py — 기본은 꺼짐)
        self.pc_gen_file = os.path.join(self.state_dir, "pc-gen.json")  # PC 게임의 그림 설정 (게임 ID → 설정) — 휴대폰이 그대로 쓴다
        try:
            with open(self.pc_gen_file, encoding="utf-8") as fh:
                self.pc_gen: dict[str, dict] = json.load(fh)
            if not isinstance(self.pc_gen, dict):
                self.pc_gen = {}
        except (OSError, ValueError):
            self.pc_gen = {}
        # 이 PC의 게임이 마지막으로 쓴 ComfyUI 주소 — 원격 기기의 그림도 이리로 (기기는 주소를 정하지 못한다). 껐다 켜도 기억한다 (.state/comfy-url.json — 감사 M9)
        self.comfy_url_file = os.path.join(self.state_dir, "comfy-url.json")
        self.comfy_url = "http://127.0.0.1:8188"
        try:
            with open(self.comfy_url_file, encoding="utf-8") as fh:
                u = json.load(fh).get("url")
            if isinstance(u, str) and comfy_origin(u):
                self.comfy_url = u
        except (OSError, ValueError, AttributeError):
            pass
        try:  # 예전 팩(pack.js만 있는 것)에 pack.html·index.html을 채운다 — 파일로 연 게임은 그것만 읽는다 (G2)
            for pk, why in ensure_pack_pages(self.packs_dir):
                self.pack_list_failed(pk, "", ValueError(why))
        except OSError as e:
            print(f"H-Canvas: 팩 자료 페이지를 쓰지 못했다 - {e}", flush=True)
        self.game_cache: dict = {}  # 게임 파일의 sha256 (경로·크기·시각 → 값 — game_manifest)
        self.game_lock = threading.Lock()  # 게임 목록은 한 번에 하나만 셈한다: 미리 셈하는 중에 온 /game/manifest는 기다렸다가 그 결과(캐시)를 쓴다 — 두 번 셈하지 않는다
        self.game_dir = os.path.dirname(self.data_dir)  # 게임 폴더 (packs/와 같은 자리 기준) — 원격 기기의 장면별 워크플로는 여기서만 읽는다
        self.local_key = self._local_key()  # /remote/*의 로컬 비밀 (감사 M1)
        self.read_key = read_key(self.local_key)  # 그림 읽기 전용 열쇠: ?k=로는 이것만 받는다 (재감사 4차 T4 — 주소에 실려 남아도 관리 기능은 열리지 않게)

    def game_manifest_now(self) -> dict:
        """게임 파일 목록 (game_manifest) — 한 번에 하나만 (game_lock). 이미 센 파일은 캐시를 쓴다"""
        with self.game_lock:
            m = game_manifest(self.game_dir, self.game_cache)
            self.game_last = (m, frozenset(f["path"] for f in m["files"]))
            self.game_computes = getattr(self, "game_computes", 0) + 1
            return m

    def game_manifest_wait(self, wait: float | None = None) -> dict | None:
        """게임 목록을 뒤에서 셈하고 wait초까지 기다린다 (재감사 4차 AD3). 다 셌으면 목록, 아직이면 None (→ 503 '준비하는 중').
        셈하는 중이면 새로 시작하지 않고 그것을 기다린다 — 요청이 겹쳐도 두 번 셈하지 않고, 처음 셈(수백 MB)이 연결 기한에 끊기지 않는다.
        게임이 없으면 LookupError"""
        if not game_info(self.game_dir):
            raise LookupError("이 H-Canvas 옆에 내보낸 게임(index.html)이 없다")
        with self._lock:
            job = getattr(self, "game_job", None)
            if job is None or job["done"].is_set():
                job = {"done": threading.Event(), "result": None, "error": None}
                self.game_job = job

                def run(j: dict = job) -> None:
                    t0 = time.time()
                    try:
                        j["result"] = self.game_manifest_now()
                        if time.time() - t0 > 2:
                            mb = sum(int(f.get("size") or 0) for f in j["result"]["files"]) / 1048576
                            print(f"H-Canvas: 휴대폰에 줄 게임 목록을 준비했다 - 파일 {len(j['result']['files'])}개 · {mb:.0f}MB · {time.time() - t0:.1f}초", flush=True)
                    except Exception as e:  # noqa: BLE001 - 요청이 오면 다시 셈한다
                        j["error"] = e
                    finally:
                        j["done"].set()
                threading.Thread(target=run, name="game-manifest", daemon=True).start()
        if not job["done"].wait(GAME_WAIT if wait is None else wait):
            return None
        if job["error"] is not None:
            raise job["error"]
        return job["result"]

    def game_paths(self) -> frozenset | None:
        """/game/file이 줄 수 있는 경로: 마지막으로 셈한 목록에 있는 것만 (정확히 같아야 — V1). 아직 없으면 셈해 보고, 준비 중이면 None"""
        last = getattr(self, "game_last", None)
        if last is None:
            if self.game_manifest_wait() is None:
                return None
            last = self.game_last
        return last[1]

    def warm_game_manifest(self) -> threading.Thread | None:
        """켤 때: h_canvas/ 옆에 내보낸 게임이 있으면 뒤에서 게임 파일의 sha256을 미리 셈한다 (휴대폰의 첫 /game/manifest가 기다리지 않게 — 2026-11-29 휴대폰 시험:
        850MB를 처음 셈하느라 앱이 기다리다 포기했다). 켜기·다른 요청을 막지 않는다. 셈하는 일(game_job)을 기다릴 스레드 (게임이 없으면 None)"""
        try:
            self.game_manifest_wait(0)
        except LookupError:
            return None
        job = self.game_job
        t = threading.Thread(target=job["done"].wait, name="game-manifest-warm", daemon=True)
        t.start()
        return t

    def _saved(self, rel: str, saved: str, req: dict) -> None:
        """그림을 저장했다: 팩 그림(/pack/generate — key가 있으면)은 그 팩의 pack.js에 키 → 파일을 넣는다 (팩 화면을 닫아도 — 감사 P2)"""
        if req.get("_pack_job") is PACK_JOB and rel.startswith("@packs/") and req.get("key") and req.get("pack") and req.get("file") is not None:
            ext = os.path.splitext(saved)[1]
            try:
                add_pack_image(self.packs_dir, str(req["pack"]), str(req["key"]), str(req["file"]) + ext, req.get("game"), req)
            except (OSError, ValueError) as e:  # 그림은 저장됐다 — 그 키만 목록에 넣지 못했다고 남긴다 (재감사 N5·N6)
                self.pack_list_failed(str(req["pack"]), str(req["key"]), e)

    def pack_list_failed(self, pack: str, key: str, e: Exception) -> None:
        """pack.js에 넣지 못한 팩 그림: 창에 알리고 최근 50개를 기억한다 (GET /pack/list-errors)"""
        entry = {"pack": pack, "key": key, "error": str(e) or e.__class__.__name__, "at": int(time.time())}
        with self._lock:
            self.pack_errors = (getattr(self, "pack_errors", []) + [entry])[-50:]
        print(f"H-Canvas: 팩 '{pack}'의 그림 '{key}'은 저장했지만 pack.js에 넣지 못했다 - {entry['error']}", flush=True)

    def _local_key(self) -> str:
        """켤 때마다 새로 만드는 로컬 비밀 (감사 H1·H2, 2026-12-12): 옛 .state/local-key는 읽지 않는다 — zip에 심어 둔 키나 한 번 새어 나간 키가
        다음 실행에 쓰이지 않게. .state/local-key(스튜디오가 읽는다)와 local-key.js(게임 화면이 읽는다 — 403이면 다시 읽는다)에 적는다.
        h_canvas.py는 포트를 먼저 잡은 뒤에 Canvas를 만든다 (두 번 켜서 실패한 창이 켜진 창의 키를 바꾸지 않게)"""
        f = os.path.join(self.data_dir, ".state", "local-key")
        key = secrets.token_urlsafe(32)
        try:
            os.makedirs(os.path.dirname(f), exist_ok=True)
            tmp = f + ".part"
            with open(tmp, "w", encoding="ascii") as fh:
                fh.write(key)
            os.replace(tmp, f)
        except OSError as e:  # .state에 쓸 수 없다: 그래도 켠다 — 이번 실행에만 쓰는 비밀 (local-key.js를 쓸 수 있으면 게임 화면은 그것으로, 아니면 관리 길이 막힌다 — 재감사 C5)
            print(f"H-Canvas 경고: 로컬 비밀을 .state에 저장하지 못했다 ({e}) - 이번 실행에만 쓰는 비밀로 켠다. 데이터 폴더({self.data_dir})에 쓸 수 있는지 본다", flush=True)
        js = os.path.join(self.data_dir, "local-key.js")
        text = ("// H-Canvas 로컬 비밀 (이 PC의 게임 화면만 읽는다. 지우면 H-Canvas가 다시 적는다)\nwindow.__hcanvasKey = " + json.dumps(key) + ";\n"
                "// 그림 읽기 전용 열쇠 (<img src=…?k=> — 관리 기능에는 쓰지 못한다, 재감사 4차 T4)\nwindow.__hcanvasReadKey = " + json.dumps(read_key(key)) + ";\n")
        try:
            old = None
            if os.path.isfile(js):
                with open(js, encoding="utf-8") as fh:
                    old = fh.read()
            if old != text:
                with open(js + ".part", "w", encoding="utf-8", newline="\n") as fh:
                    fh.write(text)
                os.replace(js + ".part", js)
        except OSError:
            pass  # 쓸 수 없는 폴더: 스튜디오처럼 .state/local-key로 넘겨 준다
        return key

    # 요청의 comfyUrl 허용 목록 (2026-11-29 사용자 결정 — 아무 페이지가 H-Canvas를 내부망 요청 중계로 쓰지 못하게):
    #   루프백(127.0.0.0/8·localhost·::1, 포트 상관없음) + 비밀(X-HCanvas-Key)이 붙은 요청으로 등록된 주소 (POST /remote/gen의 settings.url · POST /comfy/allow).
    #   등록은 .state/comfy-allow.json에 남는다 (최근 COMFY_ALLOW_MAX개). 비교는 scheme://host:port만
    def _allow_file(self) -> str:
        return os.path.join(self.state_dir, "comfy-allow.json")

    def comfy_allowed(self) -> list[str]:
        try:
            with open(self._allow_file(), encoding="utf-8") as fh:
                v = json.load(fh).get("urls")
            return [x for x in v if isinstance(x, str)] if isinstance(v, list) else []
        except (OSError, ValueError, AttributeError):
            return []

    BUG_KEEP = 10  # 게임마다 남기는 버그 세이브 수

    def bug_save(self, b: dict) -> dict:
        """버그 로그의 세이브 (2026-12-19 사용자 결정): 오류가 난 순간의 세이브를 <데이터>/bug-saves/<게임>/<시각>.json에 남긴다.
        이름은 서버가 정한다. 게임마다 최근 BUG_KEEP개만. 돌려주는 where는 데이터 폴더 이름부터의 상대 경로 (PC 사용자 이름이 로그에 실리지 않게)"""
        save = b.get("save")
        if not isinstance(save, dict):
            raise ValueError("save(세이브)가 JSON 묶음이 아니다")
        game = re.sub(r"[^\w-]", "_", str(b.get("game") or "game"))[:60].strip("_") or "game"  # 게임 ID: 글자·숫자·_·-만 (점·경로 글자 없이)
        folder = os.path.join(self.data_dir, "bug-saves", game)
        os.makedirs(folder, exist_ok=True)
        now = time.time()
        stamp = time.strftime("%Y%m%d-%H%M%S", time.localtime(now)) + f"-{int(now * 1000) % 1000:03d}"  # 늘 같은 길이 — 이름 차례 = 시간 차례 (오래된 것 지우기)
        text = json.dumps(save, ensure_ascii=False)
        for n in range(100):  # 같은 밀리초에 둘이 와도 하나가 지워지지 않게 — 없을 때만 만든다 (감사 L4)
            name = f"{stamp}-{n:02d}.json"
            try:
                with open(os.path.join(folder, name), "x", encoding="utf-8") as f:
                    f.write(text)
                break
            except FileExistsError:
                continue
        else:
            raise ValueError("버그 세이브 이름을 정하지 못했다")
        olds = sorted(x for x in os.listdir(folder) if x.endswith(".json"))
        for x in olds[:-self.BUG_KEEP]:
            try:
                os.remove(os.path.join(folder, x))
            except OSError:
                pass
        return {"ok": True, "where": "/".join([os.path.basename(self.data_dir), "bug-saves", game, name])}

    def allow_comfy(self, url: str) -> bool:
        """비밀이 붙은 요청이 알려 준 ComfyUI 주소를 허용 목록에 넣는다. 루프백이면 넣을 필요가 없다. 주소가 이상하면 ValueError"""
        o = comfy_origin(url)
        if o is None:
            raise ValueError(f"ComfyUI 주소가 이상하다: {url!r} (http://주소:포트)")
        if comfy_loopback(url):
            return False
        with self._lock:
            have = [x for x in self.comfy_allowed() if x != o]
            urls = (have + [o])[-COMFY_ALLOW_MAX:]
            try:
                os.makedirs(os.path.dirname(self._allow_file()), exist_ok=True)
                with open(self._allow_file() + ".part", "w", encoding="utf-8") as fh:
                    json.dump({"urls": urls}, fh, ensure_ascii=False)
                os.replace(self._allow_file() + ".part", self._allow_file())
            except OSError as e:
                raise ValueError(f"ComfyUI 주소를 기억하지 못했다 (.state에 쓸 수 없다: {e})") from None
        return True

    def check_comfy(self, url: Any) -> str | None:
        """요청의 comfyUrl: 루프백이거나 등록된 주소여야 한다 (아니면 ValueError → 400). 돌려주는 것: 다듬은 scheme://host:port — 요청에는 이것을 쓴다 (재감사 3차 H1).
        비었으면 None (기본 127.0.0.1:8188)"""
        if url is None or url == "":
            return None
        o = comfy_origin(url) if isinstance(url, str) else None
        if o is None:
            raise ValueError(f"ComfyUI 주소가 이상하다: {url!r}")
        if comfy_loopback(o) or o in self.comfy_allowed():
            return o
        raise ValueError(f"ComfyUI 주소 '{url}'는 아직 허용되지 않았다 — 게임의 이미지 생성 설정에 이 주소를 넣고 저장한 뒤 다시 한다 (이 PC 밖의 ComfyUI는 설정에 저장해야 쓴다)")

    def set_comfy_url(self, url: str) -> None:
        if not re.match(r"^https?://", url) or url == self.comfy_url:
            return
        self.comfy_url = url
        try:
            os.makedirs(os.path.dirname(self.comfy_url_file), exist_ok=True)
            with open(self.comfy_url_file + ".part", "w", encoding="utf-8") as fh:
                json.dump({"url": url}, fh)
            os.replace(self.comfy_url_file + ".part", self.comfy_url_file)
        except OSError:
            pass

    def remote_game_workflow(self, gw: Any) -> dict:
        """원격 기기의 gameWorkflow: 그래프는 받지 않고 path로 이 PC의 게임 폴더에서 읽는다 → { name, graph, map? } (감사 M3)"""
        if not isinstance(gw, dict) or not isinstance(gw.get("path"), str):
            raise ValueError("원격에서는 장면별 워크플로를 gameWorkflow.path(게임 폴더 기준 .json)로만 보낸다 — 그래프는 받지 않는다")
        f = game_workflow_file(self.game_dir, gw["path"])
        with open(f, encoding="utf-8") as fh:
            graph = json.load(fh)
        if not isinstance(graph, dict):
            raise ValueError(f"워크플로 '{gw['path']}'가 JSON 묶음이 아니다")
        out: dict = {"name": os.path.splitext(os.path.basename(f))[0], "graph": graph}
        mp = f[:-5] + ".map.json"
        if os.path.isfile(mp):
            with open(mp, encoding="utf-8") as fh:
                m = json.load(fh)
            if isinstance(m, dict):
                out["map"] = m
        return out

    # 워크플로: 앞 폴더가 먼저 (데이터 폴더의 workflows/ → H-Canvas의 기본 workflows/).
    #   기본 워크플로(illustrious·anima …)는 workflows/<이름>.json, 사용자 워크플로(Custom 프리셋)는 workflows/custom/<이름>.json
    def workflow_file(self, name: str, custom: bool = False) -> str | None:
        if not _WF_NAME.match(name or "") or ".." in name:  # 이름만 (경로를 타고 다른 .json을 읽지 않게)
            return None
        for d in self.workflow_dirs:
            f = os.path.join(d, "custom", name + ".json") if custom else os.path.join(d, name + ".json")
            if os.path.isfile(f):
                return f
        return None

    def workflow(self, name: str, comfy_url: str | None = None, custom: bool = False) -> Workflow:
        f = self.workflow_file(name, custom)
        if not f:
            where = f"workflows/custom/{name}.json" if custom else f"workflows/{name}.json"
            raise WorkflowError(f"워크플로 '{name}'가 없다 ({where} — 있는 것: {', '.join(self.workflow_names(custom)) or '없음'})")
        m = os.path.getmtime(f)
        mp = f[:-5] + ".map.json"
        if os.path.exists(mp):
            m = max(m, os.path.getmtime(mp))
        with self._lock:
            hit = self._wf_cache.get(f)
            if hit and hit[0] == m:
                return hit[1]
        wf = load_workflow(f, (lambda: Comfy(comfy_url).object_info()) if comfy_url else None)
        with self._lock:
            self._wf_cache[f] = (m, wf)
        return wf

    # 권장 그림 설정의 워크플로 (images.recommend — Custom 프리셋): 제작자 쪽은 읽고, 플레이어 쪽은 데이터 폴더의 workflows/custom/에 쓴다
    def custom_workflow(self, name: str) -> dict:
        if not re.match(r"^[\w.\- ]+$", name or ""):
            raise ValueError("워크플로 이름이 틀렸다")
        f = self.workflow_file(name, True)
        if not f:
            raise WorkflowError(f"워크플로 '{name}'가 없다 (workflows/custom/{name}.json)")
        with open(f, encoding="utf-8") as fh:
            out: dict = {"data": json.load(fh)}
        mp = f[:-5] + ".map.json"
        if os.path.exists(mp):
            with open(mp, encoding="utf-8") as fh:
                out["map"] = json.load(fh)
        return out

    def save_custom_workflow(self, name: str, data: Any, mapping: Any = None) -> str:
        if not re.match(r"^[\w.\- ]+$", name or ""):
            raise ValueError("워크플로 이름이 틀렸다")
        if not isinstance(data, dict):
            raise ValueError("워크플로가 JSON 묶음이 아니다")
        d = os.path.join(self.workflow_dirs[0], "custom")
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, name + ".json"), "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False)
        mp = os.path.join(d, name + ".map.json")
        if isinstance(mapping, dict):
            with open(mp, "w", encoding="utf-8") as fh:
                json.dump(mapping, fh, ensure_ascii=False)
        elif os.path.exists(mp):
            os.remove(mp)
        return name

    def node_names(self, url: str) -> set[str] | None:
        """ComfyUI의 노드 목록 (1분 기억 — 칸 나누기가 쓸 노드가 있나, MaidLife F-15). 읽지 못하면 None"""
        now = time.time()
        with self._lock:
            hit = self._node_info.get(url)
            if hit and now - hit[0] < 60:
                return hit[1]
        try:
            info = Comfy(url).object_info()
            names: set[str] | None = set(info.keys()) if isinstance(info, dict) else None
        except Exception:  # noqa: BLE001 - 닿지 않으면 칸 없이 (그리기에서 오류가 난다)
            names = None
        with self._lock:
            self._node_info[url] = (now, names)
        return names

    def workflow_names(self, custom: bool = False) -> list[str]:
        names: list[str] = []
        for d in self.workflow_dirs:
            for n in list_workflows(os.path.join(d, "custom") if custom else d):
                if n not in names:
                    names.append(n)
        return names

    # 그림 입력 (2026-11-17): 요청의 inputs { 이름: { data: base64, ext } } 중 워크플로에 자리(in:<이름>)가 있는 것만 ComfyUI에 올린다.
    #   파일 이름은 내용의 해시 — 같은 그림은 같은 이름이라 ComfyUI의 input 폴더에 쌓이지 않는다
    def upload_inputs(self, url: str, inputs: Any, wf: Workflow) -> dict[str, str]:
        out: dict[str, str] = {}
        if not isinstance(inputs, dict):
            return out
        slots = wf.slots.get("inputs") or {}
        for name, v in inputs.items():
            key = str(name).lower()
            if key not in slots or not isinstance(v, dict) or not v.get("data"):
                continue
            raw = base64.b64decode(str(v["data"]).split(",", 1)[-1])
            ext = re.sub(r"[^a-z0-9]", "", str(v.get("ext") or "png").lower())[:5] or "png"
            out[key] = Comfy(url).upload_image(raw, f"hcanvas_{hashlib.sha1(raw).hexdigest()[:16]}.{ext}")
        return out

    # 텍스트 입력: 요청의 inputs { 이름: "문자열" | { text: "문자열" } } 중 워크플로의 텍스트 자리(in:<이름>)가 있는 것만 꺼낸다
    def text_inputs(self, inputs: Any, wf: Workflow) -> dict[str, str]:
        out: dict[str, str] = {}
        if not isinstance(inputs, dict):
            return out
        slots = wf.slots.get("text_inputs") or {}
        for name, v in inputs.items():
            key = str(name).lower()
            if key not in slots:
                continue
            if isinstance(v, str):
                out[key] = v
            elif isinstance(v, dict) and isinstance(v.get("text"), str):
                out[key] = v["text"]
        return out

    def _run(self, req: dict) -> tuple[bytes, str]:
        if req.get("nai"):
            meta = {"path": req.get("_path", ""), **({"regenerate": True} if req.get("regenerate") else {})}
            self.log.nai_start(meta)
            t0 = time.time()
            try:
                out = self.nai.generate(req["nai"])
            except Exception as e:
                self.log.nai_done({**meta, "seconds": round(time.time() - t0, 2), "error": str(e) or e.__class__.__name__})
                raise
            self.log.nai_done({**meta, "seconds": round(time.time() - t0, 2)})
            return out, "png"
        preset = req.get("preset") or {}
        if isinstance(req.get("gameWorkflow"), dict):  # 장면별 워크플로 (게임이 실어 보냄 — 2026-11-17)
            gw = req["gameWorkflow"]
            wf = workflow_from_data(str(gw.get("name") or "game"), gw.get("graph"), gw.get("map"), (lambda: Comfy(str(req.get("comfyUrl") or "http://127.0.0.1:8188")).object_info()))
        else:
            wf = self.workflow(default_workflow(preset), req.get("comfyUrl"), preset.get("modelType") == "workflow")
        loras = [{**l, "strength": l.get("strength", 1), "_quality": True} for l in (preset.get("qualityLoras") or [])]  # _quality: 사람 칸 LoRA를 뺄 때 남긴다 (게임 LoRA로 풀려도 — 감사 L4)  # 개수 제한 없음 (개척도시 F-10 — 조용히 자르지 않는다)
        loras += [{**l, "strength": l.get("strength", 0.8)} for l in (req.get("loras") or [])]
        url = str(req.get("comfyUrl") or "http://127.0.0.1:8188")
        loras, extra = self.loras.resolve(req, loras, url)  # 게임 LoRA: 받아 둔 것은 그 이름으로, 없으면 빼고 대신 쓸 프롬프트 (loras.py — 그릴 때는 받지 않는다)
        positive = ", ".join(x for x in [str(req.get("positive", "")).strip(), *extra] if x)
        images = self.upload_inputs(url, req.get("inputs"), wf)
        texts = self.text_inputs(req.get("inputs"), wf)
        # 사람별 칸 (MaidLife F-15): 엔진이 칸을 실어 보냈고, 게임 워크플로가 아니며, 그래프가 단순할 때만. 훅 → 칸 프롬프트만 → 예전 그래프
        rg_people = None if isinstance(req.get("gameWorkflow"), dict) else regions_mod.people_of(req)
        rg_mode: str | None = None
        model_only = preset.get("modelType") == "anima" or g_model_only(wf)
        if rg_people and regions_mod.applicable(wf.graph, wf.slots):
            rg_mode = regions_mod.pick_mode(self.node_names(url), rg_people, model_only)
            if rg_mode == "hooks" and (url, str(preset.get("checkpoint") or "")) in self._hooks_broken:
                rg_mode = "prompt"
                req["_degraded"] = "사람별 LoRA를 걸지 못하는 모델이라 칸 프롬프트만으로 그렸다 (압축 Anima는 ComfyUI-DynamicVRAM-Hooks 노드가 필요하다)"
            if rg_mode:
                rg_people = regions_mod.resolve_people(rg_people, lambda ls: self.loras.resolve(req, ls, url))
        rg_opts = req.get("regions") if isinstance(req.get("regions"), dict) else {}

        def make_graph(mode: str | None) -> dict:
            chain = regions_mod.without_person_loras(loras, rg_people or []) if mode == "hooks" else loras  # 칸에 거는 사람 LoRA는 전체 사슬에서 뺀다
            g = wf.build(preset, positive, str(req.get("negative", "")), int(req.get("seed") or 0), chain, images, style=req.get("style"), texts=texts)
            if mode and rg_people:
                g = regions_mod.apply(g, wf.slots, rg_people, mode=mode, model_only=model_only, base=str(rg_opts.get("base") or ""), feather=float(rg_opts.get("feather") or 0))
            if req.get("bgRemove"):  # 배경 빼기 (RMBG-2.0 — 의상 아이콘 등, 2026-11-27): 저장 직전에 투명하게
                g = add_bg_removal(g, str(req["bgRemove"]))
            return g

        graph = make_graph(rg_mode)
        entry: dict[str, Any] = {"path": req.get("_path", ""), "comfy": url, "workflow": ("custom/" if preset.get("modelType") == "workflow" else "") + wf.name,
                                 **({"regenerate": True} if req.get("regenerate") else {}), **({"regions": rg_mode} if rg_mode else {}), "preset": preset.get("name", ""), "values": describe(graph, wf.slots), "graph": graph}
        self.log.comfy_start(entry)
        t_all = time.time()
        stage_lock = threading.Lock()
        stages: dict[str, float] = {}
        nodes_log: list[dict[str, Any]] = []
        state: dict[str, Any] = {
            "t_queued": None,
            "t_exec": None,
            "cur_node": None,
            "cur_node_type": "",
            "cur_node_t0": None,
            "sample_t0": None,
            "sample_end": None,
            "last_step_log": 0.0,
            "last_step_val": -1,
            "done_logged": False,
            "prep_nodes": 0,
            "ratio": 0.0,
        }
        prog_cb = req.get("_progress")
        prep_total = max(1, sum(1 for n in graph.values() if isinstance(n, dict) and not any(k in str(n.get("class_type") or "") for k in ("Sampler", "VAEDecode", "PreviewImage", "SaveImage", "SaveAnimated", "RMBG"))))

        def push_prog(stage: str, ratio: float, label: str = "", value: int | None = None, mx: int | None = None) -> None:
            if not prog_cb:
                return
            r = max(float(state["ratio"]), min(0.99, ratio))
            state["ratio"] = r
            ev: dict[str, Any] = {"stage": stage, "ratio": round(r, 4)}
            if label:
                ev["label"] = label
            if value is not None and mx:
                ev["value"] = value
                ev["max"] = mx
            prog_cb(ev)

        def node_label(nid: str) -> tuple[str, str]:
            n = graph.get(nid)
            if not isinstance(n, dict):
                return "", ""
            ct = str(n.get("class_type") or "")
            inp = n.get("inputs") if isinstance(n.get("inputs"), dict) else {}
            detail = ""
            for fk in ("ckpt_name", "lora_name", "unet_name", "vae_name", "clip_name"):
                v = inp.get(fk)
                if isinstance(v, str) and v:
                    detail = v.replace("\\", "/").split("/")[-1]
                    break
            if not detail:
                title = str((n.get("_meta") or {}).get("title") or "")
                if title and title != ct:
                    detail = title
            return ct, (f"{ct} ({detail})" if detail else ct)

        def emit_stage(msg: str, now: float) -> None:
            self.log.comfy_stage({"elapsed": round(now - t_all, 2), "message": msg})

        def on_stage(ev: dict[str, Any]) -> None:
            now = time.time()
            st = ev.get("stage")
            with stage_lock:
                if st == "resolved":
                    sec = float(ev.get("seconds") or 0)
                    stages["resolve"] = round(sec, 2)
                    if sec >= 0.05:
                        emit_stage(f"파일 경로 확인 ({sec:.2f}초)", now)
                elif st == "queued":
                    state["t_queued"] = now
                    pid = str(ev.get("prompt_id") or "")
                    emit_stage(f"대기열 등록 (prompt={pid[:8]})" if pid else "대기열 등록", now)
                    push_prog("start", 0.03, "준비 중")
                elif st == "execution_start":
                    if state["t_exec"] is None:
                        state["t_exec"] = now
                    q_sec = round(max(0.0, now - state["t_queued"]), 2) if state["t_queued"] else 0.0
                    if q_sec >= 0.05:
                        stages["queue"] = q_sec
                    emit_stage(f"실행 시작 (대기열 {q_sec:.2f}초)" if q_sec >= 0.05 else "실행 시작", now)
                    push_prog("start", 0.04, "준비 중")
                elif st == "cached":
                    cnt = int(ev.get("count") or 0)
                    if cnt > 0:
                        emit_stage(f"캐시 재사용 (노드 {cnt}개)", now)
                        push_prog("start", 0.06, "준비 중")
                elif st == "node":
                    nid = str(ev.get("node") or "")
                    if state["t_exec"] is None:
                        state["t_exec"] = now
                    prev_sec = 0.0
                    prev_type = ""
                    if state["cur_node"] is not None and state["cur_node_t0"] is not None:
                        prev_sec = round(max(0.0, now - state["cur_node_t0"]), 2)
                        prev_type = state["cur_node_type"] or f"#{state['cur_node']}"
                        nodes_log.append({"node": state["cur_node"], "type": state["cur_node_type"], "seconds": prev_sec})
                    if state["sample_t0"] is not None and state["sample_end"] is None:
                        state["sample_end"] = now
                        stages["sample"] = round(max(0.0, now - state["sample_t0"]), 2)
                    ct, lbl = node_label(nid)
                    prev_txt = f" (직전 {prev_type} {prev_sec:.2f}초)" if prev_sec >= 0.05 else ""
                    emit_stage(f"노드 #{nid} {lbl}{prev_txt}".strip(), now)
                    state["cur_node"] = nid
                    state["cur_node_type"] = ct
                    state["cur_node_t0"] = now
                    if "VAEDecode" in ct:
                        push_prog("post", 0.90, "VAE 디코딩")
                    elif any(k in ct for k in ("PreviewImage", "SaveImage", "SaveAnimated", "RMBG")):
                        push_prog("post", 0.95, "이미지 마무리")
                    elif "Sampler" in ct or "Detailer" in ct:
                        push_prog("start", 0.12 if state["sample_t0"] is None else 0.92, "샘플링 시작" if state["sample_t0"] is None else "후처리 중")
                    elif state["sample_t0"] is not None:
                        push_prog("post", 0.92, "후처리 중")
                    else:
                        state["prep_nodes"] += 1
                        pr = 0.04 + 0.08 * min(1.0, state["prep_nodes"] / prep_total)
                        plbl = "모델 준비 중" if ("Loader" in ct and "Lora" not in ct) else "LoRA 로딩 중" if "Lora" in ct else "프롬프트 처리 중" if "CLIP" in ct else "준비 중"
                        push_prog("start", pr, plbl)
                elif st == "step":
                    val, mx = int(ev.get("value") or 0), int(ev.get("max") or 0)
                    if state["sample_t0"] is None:
                        state["sample_t0"] = state["cur_node_t0"] or now
                        if state["t_exec"] is not None and "prepare" not in stages:
                            stages["prepare"] = round(max(0.0, state["sample_t0"] - state["t_exec"]), 2)
                    if mx > 0:
                        sr = 0.12 + 0.76 * max(0.0, min(1.0, val / mx))
                        push_prog("step", sr, f"샘플링 {val}/{mx}", val, mx)
                    should = (val <= 1 and state["last_step_val"] != val) or (mx > 0 and val >= mx and state["last_step_val"] != val) or (now - state["last_step_log"] >= 1.5 and state["last_step_val"] != val)
                    if should:
                        s_el = now - state["sample_t0"]
                        emit_stage(f"샘플링 {val}/{mx}" if val <= 1 and s_el < 0.05 else f"샘플링 {val}/{mx} ({s_el:.1f}초)", now)
                        state["last_step_log"] = now
                        state["last_step_val"] = val
                    if mx > 0 and val >= mx:
                        state["sample_end"] = now
                        stages["sample"] = round(max(0.0, now - state["sample_t0"]), 2)
                elif st == "execution_done":
                    if state["done_logged"]:
                        return
                    state["done_logged"] = True
                    prev_sec = 0.0
                    prev_type = ""
                    if state["cur_node"] is not None and state["cur_node_t0"] is not None:
                        prev_sec = round(max(0.0, now - state["cur_node_t0"]), 2)
                        prev_type = state["cur_node_type"] or f"#{state['cur_node']}"
                        nodes_log.append({"node": state["cur_node"], "type": state["cur_node_type"], "seconds": prev_sec})
                        state["cur_node"] = None
                    if state["sample_t0"] is not None and state["sample_end"] is None:
                        state["sample_end"] = now
                        stages["sample"] = round(max(0.0, now - state["sample_t0"]), 2)
                    if state["sample_end"] is not None:
                        stages["post"] = round(max(0.0, now - state["sample_end"]), 2)
                    elif state["t_exec"] is not None:
                        stages["prepare"] = round(max(0.0, now - state["t_exec"]), 2)
                    ev_type = str(ev.get("type") or "")
                    done_label = "실행 오류" if ev_type == "execution_error" else "실행 중단" if ev_type == "execution_interrupted" else "실행 완료"
                    prev_txt = f" (직전 {prev_type} {prev_sec:.2f}초)" if prev_sec >= 0.05 else ""
                    emit_stage(f"{done_label}{prev_txt}", now)
                    if ev_type not in ("execution_error", "execution_interrupted"):
                        push_prog("post", 0.97, "이미지 수신 중")
                elif st == "downloaded":
                    kb = int(ev.get("bytes") or 0) / 1024
                    ext = str(ev.get("ext") or "")
                    sec = float(ev.get("seconds") or 0)
                    stages["download"] = round(sec, 2)
                    emit_stage(f"이미지 수신 ({kb:.0f} KB, {ext}, {sec:.2f}초)", now)
                    push_prog("post", 0.99, "저장 중")

        gw_t0 = time.time()
        gpu_held = self.gpu.acquire_comfy(url)
        gpu_wait = round(time.time() - gw_t0, 2)
        gw_extra: dict[str, Any] = {"gpu_wait_seconds": gpu_wait} if gpu_wait >= 0.05 else {}
        if gpu_wait >= 0.05:
            stages["gpu_wait"] = gpu_wait
            emit_stage(f"GPU 락 확보 (대기 {gpu_wait:.2f}초)", time.time())
        try:
            t0 = time.time()
            try:
                try:
                    out = Comfy(url).run(graph, None, on_stage=on_stage)  # _progress는 on_stage에서 통합 진행률(준비·샘플링·후처리)로 보고한다
                except Exception as e0:
                    if rg_mode != "hooks" or not regions_mod.is_hook_error(str(e0)):
                        raise
                    # 압축(mxfp8) Anima의 훅 LoRA 오류 (MaidLife F-15): 훅 없이 칸 프롬프트만으로 한 번 더, 그 모델은 다음부터 바로 칸 프롬프트만
                    self._hooks_broken.add((url, str(preset.get("checkpoint") or "")))
                    req["_degraded"] = f"사람별 LoRA를 걸지 못해 칸 프롬프트만으로 그렸다 ({str(e0)[:160]}) — 압축 Anima는 ComfyUI-DynamicVRAM-Hooks 노드가 필요하다"
                    self.log.comfy_stage({"elapsed": round(time.time() - t_all, 2), "message": "사람별 LoRA 실패 — 칸 프롬프트만으로 다시"})
                    graph = make_graph("prompt")
                    entry["graph"], entry["regions"] = graph, "prompt"
                    out = Comfy(url).run(graph, None, on_stage=on_stage)
            except Exception as e:
                stage_extra = {**({"stages": dict(stages)} if stages else {}), **({"nodes": list(nodes_log)} if nodes_log else {})}
                self.log.comfy({**entry, **gw_extra, **stage_extra, "seconds": round(time.time() - t0, 2), "error": str(e) or e.__class__.__name__})
                raise
            stage_extra = {**({"stages": dict(stages)} if stages else {}), **({"nodes": list(nodes_log)} if nodes_log else {})}
            self.log.comfy({**entry, **gw_extra, **stage_extra, "seconds": round(time.time() - t0, 2)})
            return out
        finally:
            self.gpu.release_comfy(gpu_held)


def g_model_only(wf: Workflow) -> bool:
    """LoRA를 모델에만 거는 그래프 (디퓨전 모델 로더이거나 CLIP 자리가 없다) — 칸 LoRA도 모델에만 (MaidLife F-15)"""
    return wf.graph.get(str(wf.slots.get("model_loader")), {}).get("class_type") == "UNETLoader" or not wf.slots.get("lora_clip")


def allowed_origin(origin: str | None) -> bool:
    # 파일로 연 페이지: 보통 "null"이지만 Electron·일부 Chromium은 "file://"을 보낸다 (매화가 피기까지 F-56 — crossOrigin 그림 읽기가 403).
    #   "file://"은 이 컴퓨터의 파일 페이지만 보낼 수 있어 "null"보다 넓지 않다. 관리 길은 따로 로컬 비밀을 본다
    if not origin or origin in ("null", "file://"):
        return True
    u = urllib.parse.urlparse(origin)
    return u.scheme in ("http", "https") and u.hostname in ("127.0.0.1", "localhost", "::1")


def make_handler(app: Canvas) -> type[BaseHTTPRequestHandler]:
    class Handler(BaseHTTPRequestHandler):
        server_version = "H-Canvas/" + VERSION
        device: dict | None = None  # 원격 창구에서 짝지은 기기 (로컬 창구는 None)

        def log_message(self, fmt: str, *args: Any) -> None:  # 조용히 (오류만 화면에)
            if os.environ.get("CANVAS_DEBUG"):
                super().log_message(fmt, *args)

        def _cors(self) -> None:
            o = self.headers.get("Origin")
            if o:
                self.send_header("Access-Control-Allow-Origin", o)
                self.send_header("Vary", "Origin")
                self.send_header("Access-Control-Allow-Headers", "content-type, authorization, x-hcanvas-key")
                self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
                self.send_header("Access-Control-Allow-Private-Network", "true")

        def _send(self, code: int, body: bytes, ctype: str) -> None:
            self.send_response(code)
            self._cors()
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _send_file(self, f: str, ctype: str) -> None:
            """파일을 조금씩 보낸다 (큰 소리·영상도 메모리에 다 올리지 않게). Range: bytes=a- · a-b (끊긴 받기를 이어서).
            원격 창구: 연결 기한을 파일 크기에 맞춰 늘린다 (1MB/초 기준, 최소 REQUEST_DEADLINE — 큰 파일이 기한에 늘 끊기지 않게)"""
            size = os.path.getsize(f)
            start, end = 0, size - 1
            rng = str(self.headers.get("Range") or "")
            m = re.match(r"^bytes=(\d*)-(\d*)$", rng.strip())
            partial = bool(m and (m.group(1) or m.group(2)))
            if partial:
                if m.group(1):
                    start = int(m.group(1))
                    end = min(int(m.group(2)), size - 1) if m.group(2) else size - 1
                else:  # bytes=-N: 끝의 N바이트
                    start = max(0, size - int(m.group(2)))
                if start >= size or start > end:
                    self.send_response(416)
                    self._cors()
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
            n = end - start + 1 if size else 0
            sock = self.request
            if hasattr(sock, "hc_deadline"):
                sock.hc_deadline = time.time() + max(remote_mod.REQUEST_DEADLINE, n / 1048576 + 30)
            self.send_response(206 if partial else 200)
            self._cors()
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(n))
            self.send_header("Accept-Ranges", "bytes")
            if partial:
                self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            with open(f, "rb") as fh:
                fh.seek(start)
                left = n
                while left > 0:
                    chunk = fh.read(min(1 << 16, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)

        def _dev(self) -> str:
            """LLM 요청의 주인: 짝지은 기기면 그 id, 로컬(이 PC의 게임 화면)이면 'pc'"""
            return str(self.device["id"]) if self.device else "pc"

        def _client_gone(self) -> bool:
            """손님(게임)이 연결을 닫았나 — 상류가 조용한 동안에도 본다 (요청 본문은 이미 다 읽었다: 읽을 것이 생겼다면 닫힘이다)"""
            c = self.connection
            try:
                r, _, _ = select.select([c], [], [], 0)
            except (OSError, ValueError):
                return True
            if not r:
                return False
            old = c.gettimeout()
            try:
                c.settimeout(0.01)
                return c.recv(1) == b""
            except (socket.timeout, ssl.SSLWantReadError, BlockingIOError):
                return False
            except OSError:
                return True
            finally:
                try:
                    c.settimeout(old)
                except OSError:
                    pass

        def _alive(self, idle: float, hard: float) -> None:
            """원격 연결 기한을 지금부터 idle초 뒤로 (흐름 — 조각마다 새로, 상한은 hard). 로컬 창구에는 기한이 없다"""
            sock = self.request
            if hasattr(sock, "hc_deadline"):
                sock.hc_deadline = min(hard + 5, time.time() + idle)

        def _busy(self) -> None:
            """503 '준비하는 중' + Retry-After (게임 목록을 셈하는 동안)"""
            body = json.dumps({"error": "PC가 게임 목록을 준비하는 중이다", "preparing": True, "retryAfter": 3}, ensure_ascii=False).encode("utf-8")
            self.send_response(503)
            self._cors()
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Retry-After", "3")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _json(self, code: int, v: Any) -> None:
            self._send(code, json.dumps(v, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

        max_body = MAX_BODY_LOCAL

        def _body(self, limit: int | None = None) -> Any:
            """JSON 본문. Content-Length가 없거나 상한(limit · max_body)을 넘으면 읽지 않고 오류 (감사 M4)"""
            cap = self.max_body if limit is None else limit
            try:
                n = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                raise ValueError("Content-Length가 이상하다")
            if n < 0:
                raise ValueError("Content-Length가 이상하다")
            if n > cap:
                self.close_connection = True
                raise BodyTooLarge(f"본문이 너무 크다 ({n} > {cap} 바이트)")
            raw = self.rfile.read(n) if n else b""
            if len(raw) < n:
                raise ValueError("본문이 끊겼다")
            return json.loads(raw or b"{}")

        def _drain(self) -> None:
            """거절하기 전에 작은 본문은 읽어 버린다 — 읽지 않은 채 닫으면 보내던 쪽이 '연결이 끊겼다'(WinError 10053)로 답을 못 받는다. 크면 그냥 닫는다"""
            try:
                n = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                n = -1
            if 0 < n <= 65536:
                try:
                    self.rfile.read(n)
                except OSError:
                    pass
            elif n:
                self.close_connection = True

        def _key_ok(self) -> bool:
            """요청에 이 설치의 로컬 비밀이 붙었나 (바이트로 견준다 — 비ASCII 값이면 compare_digest가 TypeError).
            머리글 X-HCanvas-Key, 또는 GET /images/*·/packs/file/*에 한해 쿼리 ?k=<비밀> (<img>는 머리글을 못 붙인다 — H5)"""
            if not app.local_key:
                return False
            want = app.local_key.encode()
            if hmac.compare_digest(str(self.headers.get("X-HCanvas-Key") or "").encode("utf-8", "replace"), want):
                return True
            if self.command == "GET" and self._path_only().startswith(READ_PREFIX):
                k = (urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("k") or [""])[0]
                return hmac.compare_digest(k.encode("utf-8", "replace"), app.read_key.encode())  # 주소의 ?k=는 읽기 전용 열쇠만 (관리 비밀은 머리글로만 — T4)
            return False

        def _trusted(self) -> bool:
            """오류 글을 그대로 보여 줘도 되는 요청: 짝지은 기기(토큰)나 비밀이 붙은 요청"""
            return self.device is not None or self._key_ok()

        def _err(self, e: BaseException) -> str:
            t = str(e) or e.__class__.__name__
            return t if self._trusted() else public_text(t)

        def _path_only(self) -> str:
            return urllib.parse.unquote(urllib.parse.urlparse(self.path).path)

        def _guard(self) -> bool:
            # 로컬 창구: Host는 이 컴퓨터 (DNS 리바인딩 — 감사 M2) · Origin은 이 컴퓨터나 파일로 연 페이지
            bound = str(self.server.server_address[0]) if self.server and self.server.server_address else ""
            if not host_ok(self.headers.get("Host"), (bound,) if bound not in ("", "0.0.0.0", "::") else ()) or not allowed_origin(self.headers.get("Origin")):
                self._drain()
                self._send(403, b"", "text/plain")
                return False
            # 휴대폰 연결 설정(/remote/*)과 관리 길(ADMIN_POST·ADMIN_GET): 로컬 비밀도 (Origin null은 아무 페이지나 보낼 수 있다 — 감사 M1). 미리 묻기(OPTIONS)에는 헤더가 없다
            if needs_key(self.command, self._path_only()):
                if not self._key_ok():
                    self._drain()
                    self._json(403, {"error": "로컬 비밀(X-HCanvas-Key)이 없거나 틀렸다 — 이 PC의 게임 화면·스튜디오에서만 할 수 있다"})
                    return False
            return True

        def do_OPTIONS(self) -> None:
            if not self._guard():
                return
            self.send_response(204)
            self._cors()
            self.end_headers()

        def do_GET(self) -> None:
            if not self._guard():
                return
            u = urllib.parse.urlparse(self.path)
            q = urllib.parse.parse_qs(u.query)
            p = urllib.parse.unquote(u.path)
            try:
                if not self.device and "comfyUrl" in q:  # comfyUrl은 루프백이나 등록된 주소만, 다듬은 값으로 (원격 기기는 늘 이 PC의 주소를 쓴다)
                    cu = app.check_comfy(q["comfyUrl"][0])
                    if cu:
                        q["comfyUrl"] = [cu]
                    else:
                        del q["comfyUrl"]
                if p == "/ping":
                    if self.device:  # 원격 기기: 이 PC의 폴더 경로·워크플로 목록은 알리지 않는다
                        return self._json(200, {"name": "H-Canvas", "version": VERSION, "features": FEATURES, "remote": True, "device": self.device.get("name"), **app.jobs.summary()})
                    show_dir = not self.headers.get("Origin") or self._key_ok()  # 자료 폴더 경로: 같은 컴퓨터의 프로그램(Origin 없음)이나 비밀이 붙은 요청에만 (재감사)
                    names = {"workflows": app.workflow_names(), "custom": app.workflow_names(True)} if self._key_ok() else {}  # 워크플로 이름은 비밀이 있을 때만 (H5)
                    return self._json(200, {"name": "H-Canvas", "version": VERSION, "features": FEATURES, **({"data": app.data_dir} if show_dir else {}), **names, **app.jobs.summary()})
                if p == "/gen":  # PC 게임의 그림 설정 (휴대폰 — ComfyUI 주소는 빼고)
                    g = (q.get("game") or [""])[0]
                    st = app.pc_gen.get(g)
                    if isinstance(st, dict) and not self.device:  # 로컬 창구(비밀이 붙었다 — ADMIN_GET): PC 게임이 새 주소(포트)의 창에서 설정을 되살린다 — 주소까지 그대로 (MaidLife F-24)
                        return self._json(200, {"settings": st})
                    return self._json(200, {"settings": {k: v for k, v in st.items() if k not in ("url", "canvas")}} if isinstance(st, dict) else {})
                if p == "/remote/status":  # 휴대폰 연결 상태 (로컬 창구만 — 원격 창구는 이 길을 받지 않는다)
                    return self._json(200, app.remote.status())
                if p == "/workflows":
                    out = []
                    url = (q.get("comfyUrl") or [None])[0]
                    for custom in (False, True):
                        for n in app.workflow_names(custom):
                            label = ("custom/" if custom else "") + n
                            try:
                                out.append({**app.workflow(n, url, custom).summary(), "name": label})
                            except (WorkflowError, ComfyError, ValueError, OSError) as e:
                                out.append({"name": label, "error": str(e)})
                    return self._json(200, out if self._trusted() else public_json(out))  # 비밀 없으면 설치 경로(source)·오류의 경로는 파일 이름만 (T2)
                if p == "/status":
                    st = app.jobs.status((q.get("path") or [""])[0])
                    if isinstance(st.get("error"), str) and not self._trusted():  # 그림 오류 글: ComfyUI 본문·경로는 빼고 (H2·H4)
                        st = {**st, "error": public_text(st["error"])}
                    return self._json(200, st)
                if p == "/wait":  # 그림 상태가 바뀔 때까지 기다린다 (최대 20초) → { v: 판 } — 화면이 자주 묻지 않고 바뀌는 즉시 안다
                    return self._json(200, {"v": app.jobs.wait(int((q.get("since") or ["0"])[0] or 0))})
                if p == "/prompt":
                    return self._json(200, app.jobs.get_prompt((q.get("path") or [""])[0]) or {})
                if p == "/packs/index":  # 팩 목록 (휴대폰 — 2단계)
                    return self._json(200, read_packs(app.packs_dir, (q.get("game") or [None])[0]))
                if p.startswith("/packs/file/"):  # 팩 그림 하나 (packs/ 아래, 그림 파일만 — 경로는 pack_rel처럼 검사)
                    rest = [x for x in p[len("/packs/file/"):].split("/") if x]
                    if len(rest) < 2:
                        return self._send(404, b"", "text/plain")
                    try:
                        rel = pack_rel(rest[0], "/".join(rest[1:]))  # '<팩>/<파일>'이든 '<폴더>/<종류>/<파일>'이든 packs/ 아래 같은 경로
                    except ValueError:
                        return self._send(404, b"", "text/plain")
                    f = app.jobs.file_of("@packs/" + rel)
                    ext = os.path.splitext(f or "")[1].lower()
                    if not f or ext not in TYPES or not os.path.isfile(f):
                        return self._send(404, b"", "text/plain")
                    with open(f, "rb") as fh:
                        return self._send(200, fh.read(), TYPES[ext])
                if p.startswith("/images/"):
                    f = app.jobs.file_of(p[len("/images/"):])
                    ext = os.path.splitext(f or "")[1].lower()
                    if not f or ext not in TYPES or not os.path.isfile(f):
                        return self._send(404, b"", "text/plain")
                    with open(f, "rb") as fh:
                        return self._send(200, fh.read(), TYPES[ext])
                if p == "/models":
                    kind = (q.get("kind") or ["checkpoints"])[0]
                    if not re.match(r"^[\w-]+$", kind):
                        raise ValueError("kind가 이상하다")
                    comfy = Comfy((q.get("comfyUrl") or ["http://127.0.0.1:8188"])[0])
                    aliases = {"diffusion_models": ("diffusion_models", "unet"), "text_encoders": ("text_encoders", "clip")}.get(kind)
                    if aliases:
                        merged: list[str] = []
                        seen: set[str] = set()
                        last_err: ComfyError | None = None
                        ok_any = False
                        for ak in aliases:
                            try:
                                got = comfy.models(ak)
                                ok_any = True
                                if isinstance(got, list):
                                    for x in got:
                                        if isinstance(x, str) and x not in seen:
                                            seen.add(x)
                                            merged.append(x)
                            except ComfyError as e:
                                last_err = e
                        if not ok_any and last_err is not None:
                            raise last_err
                        return self._json(200, merged)
                    got = comfy.models(kind)
                    return self._json(200, [x for x in got if isinstance(x, str)] if isinstance(got, list) else [])  # 글 목록만 (다른 답을 대신 읽어 주지 않게 — 재감사 S1)
                if p == "/models/progress":
                    return self._json(200, app.models.progress if self._trusted() else public_json(app.models.progress))
                if p == "/workflows/custom/file":
                    return self._json(200, app.custom_workflow((q.get("name") or [""])[0]))
                if p == "/loras/progress":
                    return self._json(200, app.loras.progress if self._trusted() else public_json(app.loras.progress))
                if p == "/loras/settings":
                    return self._json(200, app.loras.public((q.get("comfyUrl") or [None])[0]))
                if p == "/nai/status":
                    return self._json(200, {"configured": bool(app.nai.token())})
                if p == "/nai/quota":
                    return self._json(200, app.nai.quota("refresh=1" in u.query))
                if p == "/llm/config":  # LLM 설정 (키는 돌려주지 않는다 — hasKey만)
                    return self._json(200, app.llm.public())
                if p == "/llm/local-models":
                    return self._json(200, app.llm.local_models_info())
                if p == "/llm/download/progress":
                    return self._json(200, app.llm.download_progress())
                if p == "/llm/models":
                    try:
                        return self._json(200, {"models": app.llm.models()})
                    except LlmError as e:
                        return self._json(e.status, {"error": e.text(not self.device), "code": e.code})  # 상류 글은 이 PC에만 (A10)
                if p == "/game/manifest":  # 휴대폰 앱이 받을 게임 파일 목록 (내보낸 게임 폴더 — 원격 창구는 기기 토큰, 로컬은 비밀)
                    try:
                        m = app.game_manifest_wait()
                    except LookupError as e:
                        return self._json(404, {"error": str(e)})
                    if m is None:  # 아직 셈하는 중 (처음·게임을 다시 내보낸 뒤): 앱은 Retry-After만큼 기다렸다 다시 묻는다 (재감사 4차 AD3)
                        return self._busy()
                    return self._json(200, m)
                if p.startswith("/game/file/"):  # 게임 파일 하나 (game_file_ok — h_canvas/·saves/·packs/·숨은 것·local-key.js 등은 없다)
                    rel = p[len("/game/file/"):]
                    try:
                        listed = app.game_paths()
                    except LookupError:
                        return self._send(404, b"", "text/plain")
                    if listed is None:
                        return self._busy()
                    if rel not in listed or not game_file_ok(rel):  # 목록에 그대로 있는 경로만 (\·끝 점·빈칸·..로 다른 파일을 가리키지 못하게 — V1)
                        return self._send(404, b"", "text/plain")
                    root = os.path.realpath(app.game_dir)
                    f = os.path.realpath(os.path.join(root, *rel.split("/")))
                    if os.path.commonpath([root, f]) != root or not os.path.isfile(f):
                        return self._send(404, b"", "text/plain")
                    return self._send_file(f, GAME_TYPES.get(os.path.splitext(f)[1].lower(), "application/octet-stream"))
                if p == "/pack/list-errors":  # pack.js에 넣지 못한 팩 그림 (최근 50개)
                    errs = list(getattr(app, "pack_errors", []))
                    return self._json(200, {"errors": errs if self._trusted() else [{**x, "error": public_text(x.get("error", ""))} for x in errs]})  # 비밀 없으면 경로는 파일 이름만 (H4)
                if p == "/pack/files":  # 팩 화면: 그 팩 폴더에 있는 그림 파일 (packs/<팩>/ 아래 상대 경로)
                    return self._json(200, {"files": pack_files(app.packs_dir, (q.get("pack") or [""])[0])})
                if p == "/nodes/status":  # 엔진·게임이 쓰는 커스텀 노드 팩의 설치 여부·동의·설치 진행 + 설치된 노드 목록(F-39 · F-40)
                    anima = (q.get("anima") or [""])[0] in ("1", "true", "yes")
                    st = app.nodes.status((q.get("comfyUrl") or ["http://127.0.0.1:8188"])[0], include_anima=anima)
                    return self._json(200, st if self._trusted() else public_json(st))  # ComfyUI 본문·경로는 빼고 (H2·T2)
                return self._send(404, b"", "text/plain")
            except (ComfyError, NaiError, WorkflowError) as e:
                return self._send(502, self._err(e).encode("utf-8"), "text/plain; charset=utf-8")
            except ValueError as e:
                return self._send(400, self._err(e).encode("utf-8"), "text/plain; charset=utf-8")
            except OSError as e:  # 파일을 읽지 못했다 (H3·H4: 비밀이 없으면 경로는 빼고)
                return self._json(500, {"error": self._err(e)})
            except Exception as e:  # noqa: BLE001 - 끊지 말고 답한다
                return self._json(500, {"error": self._err(e)})

        def do_POST(self) -> None:
            if not self._guard():
                return
            p = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
            try:
                b = self._body(LLM_CHAT_MAX if p == "/llm/chat" else None)  # LLM 대화 본문은 2MB까지 (두 창구 모두)
                if not isinstance(b, dict):  # [] · 1 · null 같은 본문 (재감사 3차 H3 — 전에는 AttributeError로 연결이 끊겼다)
                    return self._json(400, {"error": "보낸 내용이 JSON 묶음({...})이 아닙니다", "code": "bad_request"})
                if not self.device and "comfyUrl" in b:  # comfyUrl은 루프백이나 등록된 주소만, 다듬은 값으로 (원격 기기의 것은 아래에서 이 PC의 주소로 바꾼다)
                    cu = app.check_comfy(b.get("comfyUrl"))
                    if cu:
                        b["comfyUrl"] = cu
                    else:
                        b.pop("comfyUrl", None)
                if p.startswith("/llm/"):  # LLM 중계 (llm.py)
                    try:
                        if p == "/llm/chat":
                            return app.llm.chat(self, self._dev(), b, self._client_gone, self._alive)
                        if p == "/llm/abort":
                            return self._json(200, {"ok": app.llm.abort(self._dev(), str(b.get("id") or ""))})
                        if p == "/llm/config" and not self.device:
                            return self._json(200, app.llm.set_config(b))
                        if p == "/llm/test" and not self.device:
                            return self._json(200, app.llm.test())
                        if p == "/llm/models/check" and not self.device:
                            return self._json(200, app.llm.check_download_models(b.get("items") if isinstance(b.get("items"), list) else []))
                        if p == "/llm/models/download" and not self.device:
                            return self._json(200, app.llm.start_model_download(b.get("item") if isinstance(b.get("item"), dict) else b))
                        if p == "/llm/models/cancel" and not self.device:
                            return self._json(200, app.llm.cancel_model_download())
                        if p == "/llm/runtime/start" and not self.device:
                            return self._json(200, app.llm.runtime_start())
                        if p == "/llm/runtime/stop" and not self.device:
                            return self._json(200, app.llm.runtime_stop())
                    except LlmError as e:  # 흐르기 전 오류: { error, code } (상류 글은 이 PC에만 — A8·A10)
                        return self._json(e.status, {"error": e.text(not self.device), "code": e.code})
                    return self._send(404, b"", "text/plain")
                if p == "/bug/save":  # 버그 로그의 세이브 (비밀 필요 — ADMIN_POST, 이 PC만)
                    if self.device:
                        return self._send(404, b"", "text/plain")
                    return self._json(200, app.bug_save(b))
                if p == "/comfy/allow":  # ComfyUI 주소 등록 (비밀 필요 — ADMIN_POST)
                    app.allow_comfy(str(b.get("url") or ""))
                    app.set_comfy_url(comfy_origin(str(b.get("url") or "")) or "")  # 휴대폰이 쓸 이 PC의 주소도 이것으로 (재감사 A6)
                    return self._json(200, {"ok": True, "allowed": app.comfy_allowed()})
                if p == "/nodes/status":  # 게임·권장 설정이 요구하는 추가 커스텀 노드 팩까지 함께 상태 조회 (매화 F-39 · F-40)
                    st = app.nodes.status(str(b.get("comfyUrl") or "http://127.0.0.1:8188"), include_anima=bool(b.get("anima")), extra_packs=b.get("packs"))
                    return self._json(200, st if self._trusted() else public_json(st))
                if p == "/nodes/install":  # 플레이어가 동의했다: 빠진 팩(기본 + Anima + 게임 추가 팩)을 ComfyUI-Manager로 설치하고 ComfyUI를 다시 시작한다 (F-39)
                    return self._json(200, app.nodes.install(str(b.get("comfyUrl") or "http://127.0.0.1:8188"), include_anima=bool(b.get("anima")), extra_packs=b.get("packs")))
                if p == "/nodes/consent":  # 동의하지 않았다 (다시 묻지 않는다) — {"consent": "no"}
                    app.nodes.set_consent("no" if b.get("consent") != "yes" else "yes")
                    return self._json(200, {"consent": app.nodes.consent()})
                if p == "/pack/generate" and isinstance(b, dict):
                    b["_pack_job"] = PACK_JOB  # 서버가 단 표시 — 이 그림이 다 그려지면 pack.js에 넣는다 (_saved). JSON 본문으로는 만들 수 없다 (V2)
                if p == "/pack/generate":  # 팩 화면(pack.html)의 그림 한 장: 본문은 /generate와 같고 pack·file(packs/<팩>/ 아래, 확장자 없이)을 더한다 — 실시간 그림 뒤에 그린다
                    rel = "@packs/" + pack_rel(str(b.get("pack") or ""), str(b.get("file") or ""))
                    if b.get("key") is not None and (not isinstance(b["key"], str) or not b["key"] or len(b["key"]) > 4000):
                        raise ValueError("key(팩 키)가 이상하다")
                    out = app.jobs.submit(rel, b, bool(b.get("regenerate")), "live" if b.get("live") else "pack")
                    if out.get("status") == "done" and b.get("key") and isinstance(out.get("path"), str):  # 이미 있던 그림: 목록에 없을 수 있다 — 지금 넣는다
                        pk = str(b["pack"])
                        try:
                            add_pack_image(app.packs_dir, pk, b["key"], out["path"][len("@packs/" + pk + "/"):], b.get("game"), b)
                        except (OSError, ValueError) as e:
                            app.pack_list_failed(pk, str(b["key"]), e)
                    return self._json(200, {**out, "path": rel})  # live: 게임의 사전 생성이 그 자리에서 그리는 팩 그림 (실시간 그림과 같은 차례 — 2026-11-29)
                if p == "/pack/manifest":  # 팩 목록 파일 packs/<팩>/pack.js (팩 화면이 만든 글 — 게임이 불러 쓴다)
                    write_pack_manifest(app.packs_dir, str(b.get("pack") or ""), str(b.get("script") or ""))
                    return self._json(200, {"ok": True})
                if p == "/pack/stop":  # 팩 화면의 대기열 비우기 (그리는 중인 한 장은 끝까지)
                    return self._json(200, {"cleared": app.jobs.clear_packs()})
                if p == "/generate":
                    for k in ("pack", "key", "file", "game", "_pack_job"):  # 팩 칸은 /pack/generate만 (재감사 4차 V2)
                        b.pop(k, None)
                    preset, style = b.get("preset") or {}, b.get("style") or {}
                    rel = image_path(preset.get("name") or "preset", style.get("name") or "default", b.get("who") or "", b.get("name") or "image")
                    if rel.startswith("@"):  # '@packs/…'는 팩 폴더다 — 실시간 그림은 images/ 안에만 (프리셋 이름 '@packs'로 팩을 덮어쓰지 못하게 — V2)
                        raise ValueError("프리셋 이름이 '@'로 시작하면 안 된다")
                    if self.device:  # 원격 기기: 기기마다 기다리는 그림 상한 · ComfyUI 주소는 이 PC의 것 (기기가 다른 주소로 보내게 하지 않는다)
                        b["comfyUrl"] = app.comfy_url
                        if b.get("gameWorkflow") is not None:  # 장면별 워크플로: 그래프는 받지 않고 PC의 게임 폴더에서 (감사 M3)
                            b["gameWorkflow"] = app.remote_game_workflow(b["gameWorkflow"])
                        out = app.remote.submit(self.device["id"], rel, lambda: app.jobs.submit(rel, b, bool(b.get("regenerate"))))  # 상한 확인과 등록을 한 번에 (감사 M5)
                        if out is None:
                            return self._json(429, {"error": f"기다리는 그림이 {QUEUE_CAP}장이라 더 청할 수 없다"})
                        return self._json(200, out)
                    # 비밀 없는 /generate는 프리셋 그림만: NovelAI(돈)·장면별 워크플로·그림 입력·다시 그리기는 비밀이 있어야 (재감사 S2)
                    if any(b.get(k) for k in ("nai", "gameWorkflow", "inputs", "regenerate")) and not self._key_ok():
                        return self._json(403, {"error": "NovelAI·장면별 워크플로·그림 입력·다시 그리기는 로컬 비밀(X-HCanvas-Key)이 있어야 한다"})
                    # comfyUrl은 이 PC의 주소(휴대폰이 쓰는 app.comfy_url)를 바꾸지 않는다 — /remote/gen·/comfy/allow(비밀)에서만 (재감사 A6)
                    return self._json(200, app.jobs.submit(rel, b, bool(b.get("regenerate"))))
                if p == "/remote/start":  # 휴대폰 연결 켜기 (로컬 창구만)
                    port, host = b.get("port"), b.get("host")
                    if host is not None and host not in ("0.0.0.0", "127.0.0.1"):  # 127.0.0.1: 시험이 루프백에서만 돈다 (밖에 열지 않는다)
                        raise ValueError("host는 0.0.0.0이나 127.0.0.1만")
                    return self._json(200, app.remote.start(int(port) if isinstance(port, int) else None, str(host or "0.0.0.0")))
                if p == "/remote/stop":
                    return self._json(200, app.remote.stop())
                if p == "/remote/gen":  # PC 게임이 알려 주는 지금 그림 설정 (로컬 창구만 — 원격 창구는 이 길을 받지 않는다)
                    g, st = str(b.get("game") or ""), b.get("settings")
                    if not _PACK_ID.match(g) or not isinstance(st, dict) or len(json.dumps(st)) > 500_000:
                        raise ValueError("game·settings가 이상하다")
                    if isinstance(st.get("url"), str) and st["url"].strip() and comfy_origin(st["url"]):  # 플레이어가 그림 설정에 넣은 ComfyUI 주소: 허용 목록에 · 휴대폰이 쓸 이 PC의 주소로 (비밀이 붙은 요청)
                        app.allow_comfy(st["url"])
                        app.set_comfy_url(comfy_origin(st["url"]) or "")
                    if app.pc_gen.get(g) != st:
                        app.pc_gen[g] = st
                        os.makedirs(os.path.dirname(app.pc_gen_file), exist_ok=True)
                        tmp = app.pc_gen_file + ".part"
                        with open(tmp, "w", encoding="utf-8") as fh:
                            json.dump(app.pc_gen, fh, ensure_ascii=False)
                        os.replace(tmp, app.pc_gen_file)
                    return self._json(200, {"ok": True})
                if p == "/remote/pairing":  # 새 연결 코드 (5분 동안 한 번)
                    return self._json(200, app.remote.new_pairing())
                if p == "/remote/revoke":
                    return self._json(200, app.remote.revoke(str(b.get("id") or "")))
                if p == "/prompt":
                    rel = str(b.get("path") or "")
                    if not rel:
                        raise ValueError("path가 없다")
                    app.jobs.set_prompt(rel, None if b.get("reset") else str(b.get("positive") or ""), str(b.get("negative") or ""))
                    return self._json(200, {"ok": True})
                if p == "/check":
                    preset = b.get("preset") or {}
                    url = str(b.get("comfyUrl") or "http://127.0.0.1:8188")
                    c = Comfy(url)
                    wf = app.workflow(default_workflow(preset), url, preset.get("modelType") == "workflow")
                    return self._json(200, {"version": c.version(), "workflow": wf.summary(), "missing": c.missing_nodes(wf.build(preset, "", "", 0, preset.get("qualityLoras") or []))})
                if p == "/shutdown":  # 끄기 (실행기·스튜디오·시험이 부른다)
                    app.llama.stop()
                    self._json(200, {"ok": True})
                    threading.Thread(target=self.server.shutdown, daemon=True).start()
                    return
                if p == "/cancel":  # 아직 시작하지 않은 요청 빼기 (지나간 장면 — images.cancel_left, 개척도시 F-55)
                    paths = [str(x) for x in (b.get("paths") if isinstance(b.get("paths"), list) else []) if isinstance(x, str)]
                    if self.device:  # 원격 기기는 자기가 청한 그림만
                        paths = app.remote.mine(self.device["id"], paths)
                    return self._json(200, {"cancelled": app.jobs.cancel(paths)})
                if p == "/queue/clear":
                    app.jobs.clear_queue()
                    return self._json(200, {"ok": True})
                if p == "/loras/settings":
                    try:
                        app.loras.set(b.get("comfyDir") if isinstance(b.get("comfyDir"), str) else None, b.get("civitaiKey") if isinstance(b.get("civitaiKey"), str) else None)
                    except ValueError as e:  # 네트워크 경로 (감사 M3)
                        return self._json(400, {"ok": False, "error": str(e)})
                    return self._json(200, {"ok": True})
                if p == "/loras/download":
                    return self._json(200, app.loras.start_download(b.get("gameLoras"), str(b.get("comfyUrl") or "http://127.0.0.1:8188")))
                if p == "/models/check":
                    return self._json(200, app.models.check(b, str(b.get("comfyUrl") or "http://127.0.0.1:8188")))
                if p == "/models/download":
                    return self._json(200, app.models.start_download(b, str(b.get("comfyUrl") or "http://127.0.0.1:8188")))
                if p == "/models/identify":
                    return self._json(200, app.models.identify(b.get("files") or [], str(b.get("comfyUrl") or "http://127.0.0.1:8188")))
                if p == "/workflows/custom/save":
                    return self._json(200, {"name": app.save_custom_workflow(str(b.get("name") or ""), b.get("data"), b.get("map"))})
                if p == "/loras/check":
                    return self._json(200, app.loras.check(b.get("gameLoras"), str(b.get("comfyUrl") or "http://127.0.0.1:8188")))
                if p == "/nai/token":
                    app.nai.set_token(str(b.get("token") or ""))
                    return self._json(200, {"ok": True})
                if p == "/nai/generate":
                    return self._send(200, app.nai.generate(b), "image/png")
                return self._send(404, b"", "text/plain")
            except BodyTooLarge as e:
                if p.startswith("/llm/"):
                    return self._json(413, {"error": "보낸 내용이 너무 큽니다", "code": "bad_request"})
                return self._send(413, str(e).encode("utf-8"), "text/plain; charset=utf-8")
            except (ComfyError, NaiError, WorkflowError, LoraError) as e:
                return self._send(502, self._err(e).encode("utf-8"), "text/plain; charset=utf-8")
            except (ValueError, KeyError) as e:
                return self._send(400, self._err(e).encode("utf-8"), "text/plain; charset=utf-8")
            except OSError as e:  # 잠긴 pack.js·index.js, 쓸 수 없는 .state … — 연결을 끊지 말고 JSON으로 답한다 (재감사 3차 H3)
                return self._json(500, {"error": self._err(e)})
            except Exception as e:  # noqa: BLE001 - 끊지 말고 답한다
                return self._json(500, {"error": self._err(e)})

    return Handler


class CanvasServer(ThreadingHTTPServer):
    # 한 포트에 하나만 (2026-11-25): HTTPServer의 기본(SO_REUSEADDR)은 윈도우에서 이미 쓰는 포트도 오류 없이 또 연다 —
    # 나중에 켠 창은 켜진 것처럼 보이지만 요청은 먼저 켠 것(지운 폴더의 옛 H-Canvas 등)이 다 받았다. 윈도우에서는 혼자 쓴다고 정해 연다
    allow_reuse_address = os.name != "nt"

    def server_bind(self) -> None:
        if os.name == "nt":
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def bind(host: str, port: int) -> CanvasServer:
    """포트만 먼저 잡는다 (처리기는 attach로). 이미 켜져 있으면 OSError — 그때는 Canvas를 만들지 않아 켜진 창의 로컬 비밀을 바꾸지 않는다"""
    srv = CanvasServer((host, port), BaseHTTPRequestHandler)
    srv.daemon_threads = True
    return srv


def attach(srv: ThreadingHTTPServer, app: Canvas) -> ThreadingHTTPServer:
    srv.RequestHandlerClass = make_handler(app)
    return srv


def serve(app: Canvas, host: str, port: int) -> ThreadingHTTPServer:
    return attach(bind(host, port), app)


# 휴대폰 연결의 원격 창구 (remote.py): HTTPS · 짝지은 기기의 토큰 · 열어 주는 기능만
def make_remote_handler(app: Canvas) -> type[BaseHTTPRequestHandler]:
    Base = make_handler(app)

    class RemoteHandler(Base):  # type: ignore[valid-type, misc]
        max_body = MAX_BODY_REMOTE

        def _path(self) -> str:
            return urllib.parse.unquote(urllib.parse.urlparse(self.path).path)

        def _guard(self) -> bool:
            p = self._path()
            if self.command == "OPTIONS":  # 미리 묻기(CORS)에는 토큰이 없다 — 열어 주는 길이면 답한다
                ok = remote_allowed("GET", p) or remote_allowed("POST", p) or p == "/pair"
                if not ok:
                    self._send(404, b"", "text/plain")
                return ok
            dev = app.remote.verify(self.headers.get("Authorization"))
            if not dev:
                self._drain()
                self._send(401, b"", "text/plain")
                return False
            if not remote_allowed(self.command, p):
                self._drain()
                self._send(404, b"", "text/plain")  # 원격에서는 없는 길 (끄기·토큰·받기·설치·팩 쓰기·휴대폰 연결 설정 …)
                return False
            self.device = dev
            return True

        def do_POST(self) -> None:
            if self._path() == "/pair":  # 짝짓기: 토큰 없이 연결 코드(또는 QR의 비밀)로 — 본문은 작게만 (감사 M4)
                try:
                    b = self._body(MAX_BODY_PAIR)
                except BodyTooLarge:
                    return self._send(413, b"", "text/plain")
                except ValueError:
                    return self._send(400, b"", "text/plain")
                if not isinstance(b, dict):
                    return self._send(400, b"", "text/plain")
                code, out = app.remote.pair(b.get("code"), b.get("secret"), str(b.get("name") or ""), str(self.client_address[0]))
                return self._json(code, out)
            return super().do_POST()

    return RemoteHandler


class RemoteServer(CanvasServer):
    """HTTPS: 받은 연결마다 그 요청을 맡은 스레드에서 TLS를 맺는다 (느린 기기가 받기를 막지 않게).
    소켓 동작마다 30초, 연결 하나는 remote.REQUEST_DEADLINE초까지 (조금씩 보내며 붙잡는 연결을 끊는다), 동시 연결은 remote.MAX_CONNECTIONS까지 (넘으면 바로 닫는다 — 감사 M4).
    HTTP/1.0이라 연결 하나에 요청 하나다"""

    def __init__(self, addr: tuple[str, int], handler: type[BaseHTTPRequestHandler], ctx: ssl.SSLContext):
        self.ctx = ctx
        self.slots = threading.BoundedSemaphore(remote_mod.MAX_CONNECTIONS)
        self.per_client: dict[str, int] = {}  # 주소마다 붙은 연결 수 (remote.MAX_PER_CLIENT — 재감사 M4)
        self.per_lock = threading.Lock()
        super().__init__(addr, handler)

    def verify_request(self, request, client_address) -> bool:  # type: ignore[override]
        """집 안 네트워크(사설 LAN 대역)와 이 컴퓨터에서 온 연결만 (remote.client_ok — Tailscale·공인 IP·포트 전달은 지금 막는다, 2026-11-29 사용자 결정)"""
        return remote_mod.client_ok(str(client_address[0]))

    def get_request(self):  # type: ignore[override]
        sock, addr = self.socket.accept()
        sock.settimeout(30)
        return self.ctx.wrap_socket(sock, server_side=True, do_handshake_on_connect=False), addr

    def process_request(self, request, client_address) -> None:  # type: ignore[override]
        ip = str(client_address[0])
        with self.per_lock:
            if self.per_client.get(ip, 0) >= remote_mod.MAX_PER_CLIENT:
                self.shutdown_request(request)  # 한 주소가 너무 많이 붙었다
                return
            self.per_client[ip] = self.per_client.get(ip, 0) + 1
        if not self.slots.acquire(blocking=False):
            self._client_done(ip)
            self.shutdown_request(request)  # 붙은 연결이 너무 많다
            return
        try:
            super().process_request(request, client_address)
        except BaseException:
            self.slots.release()
            self._client_done(ip)
            raise

    def _client_done(self, ip: str) -> None:
        with self.per_lock:
            n = self.per_client.get(ip, 0) - 1
            if n > 0:
                self.per_client[ip] = n
            else:
                self.per_client.pop(ip, None)

    def process_request_thread(self, request, client_address) -> None:  # type: ignore[override]
        # 연결 기한: 처음에는 REQUEST_DEADLINE, 큰 파일을 보낼 때는 처리기가 request.hc_deadline을 늘린다 (_send_file)
        request.hc_deadline = time.time() + remote_mod.REQUEST_DEADLINE
        done = threading.Event()

        def watch() -> None:
            while not done.is_set():
                left = request.hc_deadline - time.time()
                if left <= 0:
                    _kill_socket(request)
                    return
                done.wait(min(left, 5.0))
        threading.Thread(target=watch, daemon=True).start()
        try:
            super().process_request_thread(request, client_address)
        finally:
            done.set()
            self.slots.release()
            self._client_done(str(client_address[0]))

    def handle_error(self, request, client_address) -> None:  # 인증서를 믿지 않은 기기·끊긴 연결: 창을 어지럽히지 않는다 (CANVAS_DEBUG면 보인다)
        if os.environ.get("CANVAS_DEBUG"):
            super().handle_error(request, client_address)


def _kill_socket(sock: Any) -> None:
    """기한이 지난 연결: 읽기·쓰기를 끊는다 (맡은 스레드의 읽기가 오류로 끝난다)"""
    try:
        socket.socket.shutdown(sock, socket.SHUT_RDWR)  # TLS를 맺는 중이어도 (SSLSocket.shutdown은 맺기 전이면 오류)
    except OSError:
        pass


def make_remote_server(app: Canvas, host: str, port: int, cert: str, key: str) -> ThreadingHTTPServer:
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    ctx.load_cert_chain(cert, key)
    srv = RemoteServer((host, port), make_remote_handler(app), ctx)
    srv.daemon_threads = True
    return srv
