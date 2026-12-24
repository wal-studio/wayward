"""H-Canvas 실행: python h_canvas.py [--port 8288] [--host 127.0.0.1] [--data 폴더] [--workflows 폴더 …] [--check 워크플로.json]

  --data       그림(images/)을 둘 폴더. 기본은 이 파일이 있는 폴더 (배포판의 h_canvas/)
  --id         게임 ID. 주면(또는 배포판이라 ../index.html에서 찾으면) 설정·휴대폰 인증서·짝지은 기기(.state)를 사용자 폴더
               %LOCALAPPDATA%/H-Engine/H-Canvas/<게임 ID>/에 둔다 — 새 버전을 다른 폴더에 풀어도 같은 인증서라 휴대폰을 다시 짝짓지 않는다.
               처음에는 옛 <data>/.state를 복사해 온다(지우지 않는다). 찾지 못하면 예전처럼 <data>/.state
  --workflows  워크플로를 찾을 폴더 (앞 폴더가 먼저). 기본은 <data>/workflows 다음 이 파일 옆 workflows/
  --open       켠 뒤 브라우저로 열 파일 (start.cmd가 게임의 index.html을 준다)
  --check      워크플로 JSON 하나를 읽어 찾은 자리를 보이고 끝낸다 (AI·사용자가 바꾼 워크플로를 확인할 때).
               --comfy http://127.0.0.1:8188을 주면 일반 저장 형식도 읽고, ComfyUI에 없는 노드를 알린다
"""

from __future__ import annotations

import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
if os.path.isdir(os.path.join(HERE, "vendor")):  # 엔진이 풀어 둔 Pillow (그림을 webp로 저장 — 2026-11-20). 시스템 site-packages에 맞는 Pillow가 있으면 먼저 쓰도록 뒤에 붙인다 (개척도시 F-189)
    sys.path.append(os.path.join(HERE, "vendor"))

from h_canvas_core import VERSION  # noqa: E402
from h_canvas_core.comfy import Comfy, ComfyError  # noqa: E402
from h_canvas_core import mods, sounds  # noqa: E402
from h_canvas_core.server import Canvas, adopt_state, attach, bind, game_info, user_state_dir  # noqa: E402
from h_canvas_core.workflow import WorkflowError, load_workflow  # noqa: E402


def main() -> int:
    ap = argparse.ArgumentParser(prog="H-Canvas", description="H-Engine 그림 생성 서버")
    ap.add_argument("--port", type=int, default=8288)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--data", default=HERE)
    ap.add_argument("--id")
    ap.add_argument("--workflows", action="append")
    ap.add_argument("--check")
    ap.add_argument("--comfy")
    ap.add_argument("--open")
    ap.add_argument("--console", action="store_true")
    a = ap.parse_args()
    if a.console and os.name == "nt":
        try:
            import ctypes
            k32 = ctypes.windll.kernel32
            u32 = ctypes.windll.user32
            # Bun/Node가 CREATE_NO_WINDOW나 SW_HIDE로 띄운 경우에도 눈에 보이는 새 콘솔 창을 연다
            if not k32.GetConsoleWindow():
                k32.FreeConsole()
                k32.AllocConsole()
            hwnd = k32.GetConsoleWindow()
            if hwnd:
                u32.ShowWindow(hwnd, 5)  # SW_SHOW
            k32.SetConsoleOutputCP(65001)
            k32.SetConsoleCP(65001)
            k32.SetConsoleTitleW(f"H-Canvas (Studio :{a.port})")
            sys.stdout = open("CONOUT$", "w", encoding="utf-8", buffering=1)
            sys.stderr = open("CONOUT$", "w", encoding="utf-8", buffering=1)
        except Exception:
            pass
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    if a.check:
        try:
            wf = load_workflow(a.check, (lambda: Comfy(a.comfy).object_info()) if a.comfy else None)
            out = wf.summary()
            if a.comfy:
                out["missing"] = Comfy(a.comfy).missing_nodes(wf.build({}, "", "", 0, []))
            print(json.dumps(out, ensure_ascii=False, indent=1))
            return 0
        except (WorkflowError, ComfyError, OSError, ValueError) as e:
            print(f"오류: {e}", file=sys.stderr)
            return 1
    sounds.watch(HERE)  # 게임 배포판이면 소리 폴더의 목록을 적는다 (플레이어가 넣은 음원)
    mods.watch(HERE)  # 게임 배포판이면 모드 폴더의 목록(mods/mods.js)을 적는다 (넣거나 새 판으로 바꾼 모드)
    dirs = a.workflows or [os.path.join(a.data, "workflows"), os.path.join(HERE, "workflows")]
    gid = a.id or ((game_info(os.path.dirname(os.path.abspath(a.data))) or {}).get("id") if os.path.abspath(a.data) == HERE else None)  # 배포판: ../index.html의 게임 ID
    state = None
    if gid:
        try:
            state = user_state_dir(gid)
            if adopt_state(os.path.join(os.path.abspath(a.data), ".state"), state):
                print(f"H-Canvas: 설정을 사용자 폴더로 옮겨 쓴다 ({state}) - 옛 .state의 비밀은 지웠다. 휴대폰은 한 번 다시 짝짓는다", flush=True)
            os.makedirs(state, exist_ok=True)  # 만들 수 없으면 아래에서 예전처럼 <data>/.state (재감사 4차 T5 — 나중에 쓸 때가 아니라 지금 정한다)
            probe = os.path.join(state, ".probe")
            with open(probe, "w", encoding="ascii") as fh:
                fh.write("x")
            os.remove(probe)
        except (OSError, ValueError) as e:
            print(f"H-Canvas: 사용자 폴더({state or gid})를 쓰지 못해 예전처럼 데이터 폴더의 .state를 쓴다 - {e}", flush=True)
            state = None
    try:  # 포트를 먼저 잡는다 — 이미 켜져 있으면 Canvas(로컬 비밀을 새로 만들어 적는다)를 만들지 않고 끝낸다
        srv = bind(a.host, a.port)
    except OSError as e:
        print(f"H-Canvas을 켤 수 없다 ({a.host}:{a.port}): {e} — 이미 켜져 있거나 다른 프로그램이 그 포트를 쓴다", file=sys.stderr)
        return 1
    app = Canvas(a.data, list(dict.fromkeys(dirs)), state)
    attach(srv, app)
    print(f"H-Canvas {VERSION}: http://{a.host}:{a.port}  (그림: {os.path.join(app.data_dir, 'images')})", flush=True)
    print("이 창을 닫으면 H-Canvas이 끝난다.", flush=True)
    app.warm_game_manifest()  # 내보낸 게임이 옆에 있으면: 휴대폰에 줄 게임 파일의 sha256을 뒤에서 미리 셈한다 (켜기·요청을 막지 않는다)
    app.llm.auto_start_builtin()  # 내장 LLM 모드가 설정되어 있으면 H-Canvas 시작과 함께 백그라운드에서 llama-server를 자동 기동한다 (2026-12-04)
    if app.remote.data.get("on"):  # 휴대폰 연결을 켜 두었다 (remote.py — 끌 때까지 기억한다)
        try:
            app.remote.start()
        except (OSError, ValueError) as e:
            print(f"휴대폰 연결을 켤 수 없다: {e}", file=sys.stderr, flush=True)
    if a.open and os.path.exists(a.open):
        import pathlib, webbrowser
        webbrowser.open(pathlib.Path(os.path.abspath(a.open)).as_uri())
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        try:
            app.llama.stop()
        except Exception:
            pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
