"""내려받기 주소 제한 (2026-12-12 사용자 결정: Hugging Face와 Civitai만).

게임 화면(index.html)이 바뀌어 있어도 H-Canvas가 엉뚱한 곳에서 파일을 받지 않게, 모든 모델·LoRA·GGUF 내려받기는
처음 요청하는 주소가 아래 도메인(과 그 하위 도메인)의 https일 때만 한다. 그 서버가 돌려보내는 저장소(CDN) 주소는 따라간다.
"""

from __future__ import annotations

import urllib.parse

ALLOWED_HOSTS = ("huggingface.co", "hf.co", "civitai.com", "civitai.red")
ALLOW_LOOPBACK = False  # 시험만 켠다 (가짜 서버 http://127.0.0.1:…)
_LOOPBACK = ("127.0.0.1", "localhost", "::1")


def allowed(url: str) -> bool:
    try:
        u = urllib.parse.urlparse(str(url))
    except ValueError:
        return False
    h = (u.hostname or "").lower().rstrip(".")
    if ALLOW_LOOPBACK and h in _LOOPBACK and u.scheme in ("http", "https"):
        return True
    if u.scheme != "https" or not h or u.username or u.password:
        return False
    return any(h == d or h.endswith("." + d) for d in ALLOWED_HOSTS)


def network_path(p: object) -> bool:
    """네트워크 경로(\\\\서버\\공유 · //서버 · \\\\?\\UNC\\…)인가 — 폴더로 쓰면 Windows가 그 서버에 로그인 정보(NTLM 해시)를 보낼 수 있다 (감사 M3, 2026-12-12).
    드라이브 문자로 연결한 네트워크 드라이브(Z:)는 사용자가 직접 연결한 것이라 그대로 둔다"""
    s = str(p or "").strip().strip('"').strip()
    return s.startswith(("\\\\", "//", "\\/", "/\\"))


SAFETENSORS_MAX_HEADER = 100 << 20


def is_safetensors(path: str) -> bool:
    """safetensors 파일인가: 앞 8바이트 = 머리 길이(little-endian), 그 머리는 '{'로 시작하는 JSON. pickle(.ckpt·.pt·.bin)은 여기서 걸린다"""
    try:
        with open(path, "rb") as fh:
            head = fh.read(8)
            if len(head) != 8:
                return False
            n = int.from_bytes(head, "little")
            if n < 2 or n > SAFETENSORS_MAX_HEADER:
                return False
            body = fh.read(n)
        if len(body) != n or not body.lstrip().startswith(b"{"):
            return False
        import json
        return isinstance(json.loads(body.decode("utf-8")), dict)
    except (OSError, ValueError, UnicodeDecodeError):
        return False


def check(url: str) -> str:
    """허락된 주소면 그대로 돌려주고, 아니면 ValueError"""
    if not allowed(url):
        u = urllib.parse.urlparse(str(url))
        raise ValueError(f"내려받기는 Hugging Face(huggingface.co)와 Civitai(civitai.com) 주소만 됩니다: {u.scheme}://{u.hostname or ''}")
    return url
