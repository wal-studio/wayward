"""플레이어가 소리 폴더에 넣은 음원 (2026-11-26 사용자 요청): 게임 배포판(index.html 옆)의 assets/sounds/를 읽어 목록 파일을 적는다.

브라우저로 연 게임은 폴더에 무엇이 있는지 볼 수 없다 — index.html에는 내보낼 때의 목록만 있다. 그래서 이 목록 파일(assets/sounds/player-list.js)을 게임이 읽어 보관함에 더한다.
켤 때 한 번(포트를 열기 전 — 다른 게임의 H-Canvas가 이미 켜져 있어도), 켜 둔 동안 폴더가 바뀌면 다시 적는다. 적어 둔 목록은 H-Canvas를 꺼도 남는다.
"""

from __future__ import annotations

import json
import os
import re
import threading
import time

LIST = "player-list.js"
EXT = re.compile(r"\.(ogg|mp3|wav|m4a|opus|flac)$", re.I)


def game_dir(app_dir: str) -> str | None:
    """h_canvas/ 바로 위가 게임 배포판인가 (index.html과 assets/sounds가 있다)"""
    d = os.path.dirname(os.path.abspath(app_dir))
    return d if os.path.isfile(os.path.join(d, "index.html")) and os.path.isdir(os.path.join(d, "assets", "sounds")) else None


def scan(game: str) -> list[str]:
    """음원 파일들 (assets/sounds/… 게임 폴더 기준, 이름 순)"""
    root = os.path.join(game, "assets", "sounds")
    out: list[str] = []
    for d, dirs, files in os.walk(root):
        dirs.sort()
        rel = os.path.relpath(d, game).replace("\\", "/")
        out += [f"{rel}/{f}" for f in files if EXT.search(f)]
    return sorted(out)


def write_list(game: str) -> int | None:
    """목록 파일을 적는다. 바뀌었으면 음원 수, 그대로면 None (쓸 수 없는 폴더면 조용히 넘어간다)"""
    files = scan(game)
    text = "// H-Engine: assets/sounds/의 음원 목록 (H-Canvas가 적는다 - 지워도 다시 만든다)\nwindow.__hengineSounds = " + json.dumps(files, ensure_ascii=True) + ";\n"
    path = os.path.join(game, "assets", "sounds", LIST)
    try:
        if os.path.isfile(path):
            with open(path, encoding="utf-8") as f:
                if f.read() == text:
                    return None
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
        os.replace(tmp, path)
    except OSError:
        return None
    return len(files)


def watch(app_dir: str, every: float = 3.0) -> str | None:
    """게임 배포판이면 지금 한 번 적고, 켜 둔 동안 바뀌면 다시 적는다. 게임 폴더를 돌려준다 (배포판이 아니면 None)"""
    game = game_dir(app_dir)
    if not game:
        return None

    def once() -> None:
        n = write_list(game)
        if n is not None:
            print(f"소리 폴더(assets/sounds): 음원 {n}개 - 게임을 새로고침하면 보관함에 보인다", flush=True)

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
