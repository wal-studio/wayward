"""NovelAI: 토큰은 H-Canvas 폴더의 .state/nai-token.json (브라우저에 두지 않는다). 요청 본문(payload)은 게임 화면이 만든다(src/gen/nai.ts naiPayload)."""

from __future__ import annotations

import base64
import io
import json
import os
import time
import urllib.error
import urllib.request
import zipfile

from . import VERSION

NAI_ENDPOINT = "https://image.novelai.net/ai/generate-image"
NAI_SUBSCRIPTION = "https://image.novelai.net/user/subscription"
# 요청이 누구인지 밝힌다 — 파이썬 기본 머리말(Python-urllib/3.x)은 Cloudflare가 서명으로 막았다(403 Error 1010, DAY ONE F-84). 브라우저인 척하지는 않는다
USER_AGENT = f"H-Canvas/{VERSION} (H-Engine image server)"


def is_blocked(code: int, body: str) -> bool:
    """403이 토큰이 아니라 Cloudflare 차단(1010 browser_signature_banned 등)인가"""
    b = body.lower()
    return code == 403 and ("1010" in b or "browser_signature_banned" in b or "cloudflare" in b)


def blocked_message(code: int, body: str) -> str:
    return f"NovelAI 요청이 막혔다 (Cloudflare {code} — 토큰 문제가 아니다. 잠시 뒤 다시 하고, 계속되면 엔진 판을 알린다): {body[:200]}"


class NaiError(Exception):
    def __init__(self, message: str, blocked: bool = False):
        super().__init__(message)
        self.blocked = blocked


class Nai:
    def __init__(self, state_dir: str):
        self.file = os.path.join(state_dir, "nai-token.json")
        self._quota: tuple[str, float, dict] | None = None

    def token(self) -> str:
        try:
            with open(self.file, encoding="utf-8") as f:
                t = json.load(f).get("token")
            return t.strip() if isinstance(t, str) else ""
        except (OSError, ValueError):
            return ""

    def set_token(self, token: str) -> None:
        self._quota = None
        token = (token or "").strip()
        if not token:
            if os.path.exists(self.file):
                os.remove(self.file)
            return
        os.makedirs(os.path.dirname(self.file), exist_ok=True)
        with open(self.file, "w", encoding="utf-8") as f:
            json.dump({"token": token}, f)

    def _call(self, url: str, body: bytes | None, accept: str) -> tuple[bytes, str]:
        t = self.token()
        if not t:
            raise NaiError("NovelAI 토큰이 없다. 이미지 생성 설정의 NovelAI 칸에 넣는다")
        headers = {"authorization": f"Bearer {t}", "accept": accept, "user-agent": USER_AGENT}
        if body is not None:
            headers["content-type"] = "application/json"
        req = urllib.request.Request(url, data=body, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read(), r.headers.get("content-type", "")
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "replace")
            if is_blocked(e.code, text):
                raise NaiError(blocked_message(e.code, text), True) from None
            raise NaiError(f"NovelAI {e.code}: {text[:400]}") from None
        except (urllib.error.URLError, OSError) as e:
            raise NaiError(f"NovelAI에 연결할 수 없다: {getattr(e, 'reason', e)}") from None

    def generate(self, payload: dict) -> bytes:
        b, ctype = self._call(NAI_ENDPOINT, json.dumps(payload).encode(), "application/octet-stream")
        if "json" in ctype:
            img = (json.loads(b).get("images") or [{}])[0].get("image")
            if not img:
                raise NaiError("NovelAI가 그림을 주지 않았다")
            return base64.b64decode(img)
        try:
            with zipfile.ZipFile(io.BytesIO(b)) as z:
                name = next((n for n in z.namelist() if n.lower().endswith(".png")), None)
                if not name:
                    raise NaiError("NovelAI 답에 PNG가 없다")
                return z.read(name)
        except zipfile.BadZipFile:
            raise NaiError("NovelAI 답의 zip이 깨졌다") from None

    def quota(self, refresh: bool = False) -> dict:
        t = self.token()
        if not t:
            return {"configured": False}
        if not refresh and self._quota and self._quota[0] == t and self._quota[1] > time.time():
            return self._quota[2]
        try:
            b, _ = self._call(NAI_SUBSCRIPTION, None, "application/json")
        except NaiError as e:
            return {"error": str(e), **({"blocked": True} if e.blocked else {})}
        s = json.loads(b)
        left = s.get("trainingStepsLeft") or {}
        total = max(0, int(left.get("fixedTrainingStepsLeft") or 0)) + max(0, int(left.get("purchasedTrainingSteps") or 0))
        tier = s.get("tier")
        value = {"configured": True, "active": s.get("active") is True, "tier": tier if isinstance(tier, int) else None, "anlas": {"total": total}}
        self._quota = (t, time.time() + 4, value)
        return value
