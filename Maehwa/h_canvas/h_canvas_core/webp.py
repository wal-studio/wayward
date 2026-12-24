"""그린 그림을 webp로 (2026-11-20 사용자 결정 — 손실 화질 90).

Pillow는 엔진이 H-Canvas 폴더의 vendor/에 풀어 둔다(파이썬 3.13 · 64비트용). 불러오지 못하면(다른 판의 파이썬 등)
바꾸지 않고 받은 그대로(png) 저장한다.
"""

from __future__ import annotations

import io

QUALITY = 90

try:
    from PIL import Image  # type: ignore

    HAVE = True
except Exception:  # Pillow가 없거나 이 파이썬 판과 맞지 않는다
    Image = None  # type: ignore
    HAVE = False


def to_webp(data: bytes, ext: str) -> tuple[bytes, str]:
    """png·jpg 그림을 webp로. 이미 webp이거나 바꿀 수 없으면 그대로."""
    if ext == "webp" or not HAVE:
        return data, ext
    try:
        with Image.open(io.BytesIO(data)) as im:  # type: ignore[union-attr]
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
            out = io.BytesIO()
            im.save(out, "WEBP", quality=QUALITY, method=4)
            return out.getvalue(), "webp"
    except Exception:
        return data, ext
