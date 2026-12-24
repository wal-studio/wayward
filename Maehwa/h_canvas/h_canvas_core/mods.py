"""게임 배포판의 모드 폴더 (2026-12-21 사용자 요청): mods/*.js를 읽어 mods/mods.js(모드 목록)를 적는다.

브라우저로 연 게임은 폴더에 무엇이 있는지 볼 수 없다 — mods/mods.js에 적힌 파일만 읽는다. 그래서 모드 파일을 넣거나 새 판으로 바꿀 때마다
목록을 손으로 고쳐야 했다. H-Canvas(start.cmd)가 켤 때 한 번, 켜 둔 동안 폴더가 바뀌면 다시 적는다 (소리 폴더 목록과 같은 방식 — sounds.py).

- 모드 묶음(HEngineMod({...}) — 예전 이름 FaithMod)만 적는다. 읽지 못한 파일은 빼고 알린다
- 같은 모드 ID의 파일이 여럿이면(night-1.0.0.js와 night-1.1.0.js) 버전이 높은 것 하나만 (같으면 나중에 고친 파일)
- 순서는 있던 목록을 따른다. 새 판으로 바뀐 모드는 그 자리에, 새 모드는 끝에 (게임 안 순서는 모드 화면이 따로 기억한다)
- mods/ 폴더가 없으면 아무것도 하지 않는다
"""

from __future__ import annotations

import json
import os
import re
import threading
import time

LIST = "mods.js"
HEADS = ("HEngineMod(", "FaithMod(")


def game_dir(app_dir: str) -> str | None:
    """h_canvas/ 바로 위가 모드 폴더가 있는 게임 배포판인가 (index.html과 mods/)"""
    d = os.path.dirname(os.path.abspath(app_dir))
    return d if os.path.isfile(os.path.join(d, "index.html")) and os.path.isdir(os.path.join(d, "mods")) else None


def manifest(path: str) -> dict | None:
    """모드 묶음 파일의 선언 (id, version). 모드 묶음이 아니면 None"""
    try:
        with open(path, encoding="utf-8") as f:
            text = f.read()
    except (OSError, UnicodeDecodeError):
        return None
    head = next((h for h in HEADS if h in text), None)
    if not head:
        return None
    a, b = text.index(head) + len(head), text.rfind(")")
    try:
        m = json.loads(text[a:b]).get("manifest") or {}
    except (ValueError, AttributeError):
        return None
    return m if isinstance(m.get("id"), str) and m["id"] and m.get("version") is not None else None


def _ver(v: object) -> tuple:
    return tuple(int(x) if x.isdigit() else -1 for x in re.split(r"[.\-+]", str(v)))


def _listed(mods: str) -> list[str]:
    """있던 mods.js의 파일 순서"""
    try:
        with open(os.path.join(mods, LIST), encoding="utf-8") as f:
            text = f.read()
        a = text.index("ModList(") + len("ModList(")
        got = json.loads(text[a:text.rindex(")")])
        return [str(x) for x in got] if isinstance(got, list) else []
    except (OSError, ValueError, UnicodeDecodeError):
        return []


def scan(game: str) -> tuple[list[str], list[str]]:
    """(목록에 적을 파일들, 모드 묶음이 아니라 뺀 파일들)"""
    mods = os.path.join(game, "mods")
    best: dict[str, tuple[tuple, float, str]] = {}
    bad: list[str] = []
    for f in sorted(os.listdir(mods)):
        p = os.path.join(mods, f)
        if f == LIST or not f.lower().endswith(".js") or not os.path.isfile(p) or f.startswith("."):
            continue
        m = manifest(p)
        if not m:
            bad.append(f)
            continue
        key = (_ver(m["version"]), os.path.getmtime(p), f)
        if m["id"] not in best or key[:2] > best[m["id"]][:2]:
            best[m["id"]] = key
    files = {k: v[2] for k, v in best.items()}
    old = _listed(mods)
    old_id = {}
    for f in old:
        m = manifest(os.path.join(mods, f)) if os.path.isfile(os.path.join(mods, f)) else None
        if m:
            old_id[f] = m["id"]
    out: list[str] = []
    for f in old:  # 있던 순서: 그대로 있으면 그 파일, 새 판으로 바뀌었으면 새 파일
        mid = old_id.get(f) or next((k for k, v in files.items() if v == f), None)
        if mid in files and files[mid] not in out:
            out.append(files[mid])
    out += sorted(v for v in files.values() if v not in out)
    return out, bad


def write_list(game: str) -> tuple[int, list[str]] | None:
    """목록 파일을 적는다. 바뀌었으면 (모드 수, 뺀 파일들), 그대로면 None (쓸 수 없는 폴더면 조용히 넘어간다)"""
    mods = os.path.join(game, "mods")
    try:
        files, bad = scan(game)
    except OSError:
        return None
    path = os.path.join(mods, LIST)
    if not files and not os.path.isfile(path):
        return None
    text = "// 이 게임의 mods/ 폴더에 있는 모드 목록 (H-Canvas가 적는다 - 모드 파일을 넣거나 빼면 다시 만든다)\nHEngineModList(" + json.dumps(files, ensure_ascii=True, indent=1) + ");\n"
    try:
        if os.path.isfile(path):
            with open(path, encoding="utf-8") as f:
                if f.read() == text:
                    return None
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
        os.replace(tmp, path)
    except (OSError, UnicodeDecodeError):
        return None
    return len(files), bad


def _sig(game: str) -> tuple:
    mods = os.path.join(game, "mods")
    try:
        return tuple(sorted((f, os.path.getmtime(os.path.join(mods, f)), os.path.getsize(os.path.join(mods, f))) for f in os.listdir(mods) if f.lower().endswith(".js") and f != LIST))
    except OSError:
        return ()


def watch(app_dir: str, every: float = 3.0) -> str | None:
    """게임 배포판이면 지금 한 번 적고, 켜 둔 동안 모드 파일이 바뀌면 다시 적는다. 게임 폴더를 돌려준다 (아니면 None)"""
    game = game_dir(app_dir)
    if not game:
        return None
    last: list[tuple] = [()]

    def once() -> None:
        s = _sig(game)
        if s == last[0]:
            return
        last[0] = s
        r = write_list(game)
        if r is not None:
            n, bad = r
            print(f"모드 폴더(mods): 모드 {n}개 - 게임을 새로고침하면 모드 화면에 보인다", flush=True)
            for f in bad:
                print(f"  모드 묶음이 아니라 뺐다: mods/{f} (hengine mod build로 만든 .js만)", flush=True)

    once()

    def loop() -> None:
        while True:
            time.sleep(every)
            try:
                once()
            except Exception:  # noqa: BLE001 - 폴더를 옮기는 중 등: 다음에 다시
                pass

    threading.Thread(target=loop, daemon=True).start()
    return game
