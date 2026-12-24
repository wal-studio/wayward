"""내장 llama.cpp(llama-server) 프로세스 관리 + GGUF 모델 자동 다운로드 (2026-12-04).

- 바이너리: <h_canvas>/llama/llama-server.exe (Vulkan + CPU 백엔드, MIT 라이선스 — 엔진 내장·내보내기 포함).
- 모델 저장 폴더: PC 공용 폴더(%APPDATA%/hengine/llm-models · 비Windows ~/.config/hengine/llm-models),
  사용자가 설정(modelsDir)에서 변경 가능. 여러 게임이 같은 GGUF 파일을 공유한다.
- 다운로드: 엔진 기본 추천 프리셋 + 게임 권장 모델(game.yaml llm.recommend) + 직접 Hugging Face/URL 추가.
  .part 임시 파일 + 진행률(바이트·%·속도) + 취소 + sha256 검증(있을 때).
- 프로세스: mode == "builtin"일 때 127.0.0.1 빈 포트로 자동 기동, 모델/옵션 변경 시 재기동,
  H-Canvas 종료 시 자동 정리(atexit + close).
"""

from __future__ import annotations

import atexit
import hashlib
import os
import re
import shutil
import socket
import subprocess
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable

from . import dl_hosts

# 안전한 GGUF 파일명: 영문·숫자·._-+만, 반드시 .gguf로 끝남 (경로 탈출 차단)
GGUF_RE = re.compile(r"^[A-Za-z0-9._+-]{1,200}\.gguf$", re.IGNORECASE)
HF_REPO_RE = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")
DL_CHUNK = 1 << 20  # 1 MB

# 엔진 기본 추천 GGUF 프리셋 (Hugging Face 공개 비검열 Abliterated/Heretic 레포 — 2026-12-04 크기·sha256 검증 완료)
BUILTIN_PRESETS: list[dict[str, Any]] = [
    {
        "id": "qwen3-8b-abliterated",
        "name": "Qwen3 8B Abliterated (표준)",
        "note": "가볍고 빠른 비검열 표준 모델 · VRAM 8GB 이상 권장",
        "repo": "mradermacher/Huihui-Qwen3-8B-abliterated-v2-GGUF",
        "file": "Huihui-Qwen3-8B-abliterated-v2.Q4_K_M.gguf",
        "size": 5027780352,
        "sha256": "0bdba3b32d450374b3c404d9ad531703db139b33798149efc84e2bce45eedbb5",
        "vramGb": 8,
        "builtin": True,
    },
    {
        "id": "gemma-3-12b-abliterated",
        "name": "Gemma 3 12B Abliterated (고품질)",
        "note": "자연스러운 한국어 문장·대사 묘사 · VRAM 10GB 이상 권장",
        "repo": "bartowski/mlabonne_gemma-3-12b-it-abliterated-GGUF",
        "file": "mlabonne_gemma-3-12b-it-abliterated-Q4_K_M.gguf",
        "size": 7300778656,
        "sha256": "d1702ca02f33f97c4763cc23041e90b1586c6b8ee33fedc1c62e62045a845d2b",
        "vramGb": 10,
        "builtin": True,
    },
    {
        "id": "gemma-4-26b-a4b-heretic",
        "name": "Gemma 4 26B A4B Heretic (고성능 MoE)",
        "note": "활성 4B MoE 구조로 빠르고 고품질 · ComfyUI 병행 시 RAM 분산(--cpu-moe) 가능 · VRAM 16GB+ 권장",
        "repo": "mradermacher/gemma-4-26B-A4B-it-heretic-GGUF",
        "file": "gemma-4-26B-A4B-it-heretic.Q4_K_M.gguf",
        "size": 16796011680,
        "sha256": "b8b76e7206ab7343821f02ed4ad6b4927abe7767a0e7a648354c2e0b98d32b1e",
        "vramGb": 16,
        "moe": True,
        "builtin": True,
    },
    {
        "id": "gemma-4-31b-heretic",
        "name": "Gemma 4 31B Heretic (최고성능)",
        "note": "31B 풀 밀집(Dense) 최상위 서술·문맥 이해력 · VRAM 24GB 이상 권장",
        "repo": "mradermacher/gemma-4-31B-it-ARA-heretic-GGUF",
        "file": "gemma-4-31B-it-ARA-heretic.Q4_K_M.gguf",
        "size": 18687064992,
        "sha256": "305b953a3909ff806b2e9ffee6d8775074ad1eae413a3d1bcd2b09a7cd1ee353",
        "vramGb": 24,
        "builtin": True,
    },
]


def _is_link_dir(entry: os.DirEntry) -> bool:
    """심볼릭 링크·Windows 정션 폴더인가 (모델 폴더를 훑을 때 따라가지 않는다 — 고리 방지)."""
    try:
        if entry.is_symlink():
            return True
        j = getattr(entry, "is_junction", None)  # Python 3.12+ (내장 Python은 3.13)
        return bool(j()) if callable(j) else False
    except OSError:
        return True


def default_models_dir() -> str:
    """PC 공용 LLM 모델 폴더 — 여러 게임이 같은 GGUF 파일을 공유한다."""
    if os.name == "nt":
        base = os.environ.get("APPDATA") or os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
        return os.path.join(base, "hengine", "llm-models")
    base = os.environ.get("XDG_CONFIG_HOME") or os.path.join(os.path.expanduser("~"), ".config")
    return os.path.join(base, "hengine", "llm-models")


def resolve_download_spec(item: dict[str, Any]) -> tuple[str, str]:
    """추천/사용자 모델 항목 → (download_url, safe_filename). 잘못된 입력이면 ValueError."""
    raw_repo = str(item.get("repo") or "").strip().strip("/")
    raw_file = str(item.get("file") or "").strip().replace("\\", "/")
    raw_url = str(item.get("url") or "").strip()

    # 사용자가 URL 칸에 'owner/repo/file.gguf' 또는 Hugging Face blob URL을 붙여 넣은 경우도 친절히 변환
    if raw_url:
        u = urllib.parse.urlparse(raw_url)
        if u.scheme not in ("https", "http") or not u.hostname:
            raise ValueError("다운로드 주소는 https:// 로 시작하는 주소여야 합니다")
        if u.scheme == "http" and u.hostname not in ("127.0.0.1", "localhost", "::1"):
            raise ValueError("보안을 위해 외부 주소는 https:// 만 지원합니다")
        # Hugging Face /blob/main/ → /resolve/main/ 자동 변환
        if u.hostname.lower().endswith("huggingface.co") and "/blob/" in u.path:
            raw_url = urllib.parse.urlunparse(u._replace(path=u.path.replace("/blob/", "/resolve/", 1)))
            u = urllib.parse.urlparse(raw_url)
        dl_hosts.check(raw_url)  # Hugging Face·Civitai만 (2026-12-12)
        fname = raw_file.rsplit("/", 1)[-1] if raw_file else urllib.parse.unquote(u.path.rsplit("/", 1)[-1])
        if not GGUF_RE.match(fname):
            raise ValueError(f"GGUF 파일 이름이 올바르지 않습니다: '{fname}' (.gguf 파일만 받을 수 있습니다)")
        return raw_url, fname

    if raw_repo:
        if not HF_REPO_RE.match(raw_repo) or any(seg in (".", "..") for seg in raw_repo.split("/")):
            raise ValueError(f"Hugging Face 저장소 형식이 올바르지 않습니다: '{raw_repo}' (예: Qwen/Qwen3-8B-GGUF)")
        if not raw_file or ".." in raw_file.split("/"):
            raise ValueError("받을 GGUF 파일 이름을 적어 주세요")
        fname = raw_file.rsplit("/", 1)[-1]
        if not GGUF_RE.match(fname):
            raise ValueError(f"GGUF 파일 이름이 올바르지 않습니다: '{fname}'")
        quoted_path = "/".join(urllib.parse.quote(seg) for seg in raw_file.split("/") if seg)
        return f"https://huggingface.co/{raw_repo}/resolve/main/{quoted_path}", fname

    raise ValueError("Hugging Face 저장소(repo+file) 또는 다운로드 주소(url)가 필요합니다")


def _pick_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


_GPU_LINE_RE = re.compile(r"^\s*\S+:\s*(.+?)\s*\((\d+)\s*MiB(?:,\s*(\d+)\s*MiB\s*free)?\)", re.IGNORECASE)


def parse_gpu_devices(output: str) -> dict[str, Any] | None:
    """llama-server --list-devices 출력에서 첫 GPU의 이름 · 총 VRAM(MiB) · 여유 VRAM(MiB)을 읽는다."""
    for line in str(output or "").splitlines():
        m = _GPU_LINE_RE.match(line)
        if m:
            total = int(m.group(2))
            free = int(m.group(3)) if m.group(3) else total
            if total > 0:
                return {"name": m.group(1).strip(), "totalMB": total, "freeMB": free}
    return None


def build_server_cmd(
    exe: str,
    model_path: str,
    port: int,
    ctx_size: int = 8192,
    gpu_layers: str = "auto",
    vram_mode: str = "reserve",
    vram_reserve_mb: int = 2560,
    vram_limit_mb: int = 0,
    flash_attn: bool = True,
    gpu_total_mb: int = 0,
    force_cpu: bool = False,
) -> list[str]:
    """내장 llama-server 실행 인자 목록 구성 (단위 테스트 가능한 순수 함수)."""
    cmd = [
        exe,
        "--host", "127.0.0.1",
        "--port", str(port),
        "-m", model_path,
        "-c", str(max(1024, min(65536, int(ctx_size or 8192)))),
        "-np", "2",
        "--kv-unified",
        "--cache-ram", "4096",
        "--jinja",
        "--no-webui",
    ]
    if flash_attn:
        cmd += ["-fa", "on", "-ctk", "q8_0", "-ctv", "q8_0"]
    gl = str(gpu_layers or "auto").strip() or "auto"
    if force_cpu or gl == "0":
        cmd += ["-ngl", "0", "--fit", "off"]
        return cmd

    reserve = max(0, min(131072, int(vram_reserve_mb or 0)))
    limit = max(0, min(131072, int(vram_limit_mb or 0)))
    mode = vram_mode if vram_mode in ("reserve", "limit", "comfy") else "reserve"

    if mode == "comfy":
        cmd.append("--cpu-moe")
        if limit > 0 and gpu_total_mb > 0:
            margin = max(256, gpu_total_mb - limit)
            cmd += ["--fit", "on", "--fit-target", str(margin)]
            if gl != "auto":
                cmd += ["-ngl", gl]
        else:
            cmd += ["-ngl", "all" if gl == "auto" else gl, "--fit", "off"]
    elif mode == "limit":
        if limit > 0 and gpu_total_mb > 0:
            margin = max(256, gpu_total_mb - limit)
        else:
            margin = reserve or 2560
        cmd += ["--fit", "on", "--fit-target", str(margin)]
        if gl != "auto":
            cmd += ["-ngl", gl]
    else:  # reserve (--fit-target <남길 VRAM MiB>)
        cmd += ["--fit", "on", "--fit-target", str(reserve)]
        if gl != "auto":
            cmd += ["-ngl", gl]
    return cmd


class LlamaManager:
    """내장 llama-server 실행 관리 + 공용 폴더 GGUF 목록·다운로드."""

    def __init__(self, app_dir: str, log: Callable[[str], None] = print):
        self.app_dir = os.path.abspath(app_dir)
        self.log = log
        self._lock = threading.RLock()
        self._start_lock = threading.Lock()  # 동시 ensure_running 직렬화 (status()는 _lock만 사용해 블로킹 없음)
        self._proc: subprocess.Popen[bytes] | None = None
        self._port: int = 0
        self._model_path: str = ""
        self._model_name: str = ""
        self._ctx_size: int = 8192
        self._gpu_layers: str = "auto"
        self._vram_sig: tuple[Any, ...] = ()
        self._backend_used: str = ""
        self._last_error: str = ""
        self._starting: bool = False
        self._gpu_cache: dict[str, Any] | None = None
        self._gpu_checked: bool = False

        # 다운로드 상태
        self._dl_lock = threading.Lock()
        self._dl_cancel = threading.Event()
        self.progress: dict[str, Any] = {
            "running": False,
            "current": None,
            "file": None,
            "downloaded": 0,
            "total": 0,
            "percent": None,
            "speedBps": 0,
            "done": [],
            "errors": [],
        }
        atexit.register(self.stop)

    # ── 바이너리 & 모델 폴더 ──
    def binary_path(self) -> str | None:
        exe = "llama-server.exe" if os.name == "nt" else "llama-server"
        cand = os.path.join(self.app_dir, "llama", exe)
        return cand if os.path.isfile(cand) else None

    def available(self) -> bool:
        return self.binary_path() is not None

    def detect_gpu(self, refresh: bool = False) -> dict[str, Any] | None:
        """내장 llama-server --list-devices로 첫 GPU의 이름·총 VRAM(MiB)·여유 VRAM(MiB)을 조회한다."""
        with self._lock:
            if self._gpu_checked and self._gpu_cache is not None and not refresh:
                return dict(self._gpu_cache)
        exe = self.binary_path()
        info: dict[str, Any] | None = None
        if exe:
            try:
                creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0
                r = subprocess.run(
                    [exe, "--list-devices"],
                    cwd=os.path.dirname(exe),
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=8,
                    creationflags=creationflags,
                )
                info = parse_gpu_devices((r.stdout or "") + "\n" + (r.stderr or ""))
            except Exception:  # noqa: BLE001
                info = None
        with self._lock:
            self._gpu_cache = info
            self._gpu_checked = True
            return dict(info) if info else None

    @staticmethod
    def resolve_models_dir(custom: str = "") -> str:
        c = str(custom or "").strip().strip('"')
        if dl_hosts.network_path(c):  # 예전에 저장된 \\서버 폴더도 열지 않는다 (감사 M3)
            return default_models_dir()
        return os.path.abspath(c) if c else default_models_dir()

    def list_local_models(self, models_dir: str) -> list[dict[str, Any]]:
        """모델 폴더 안의 .gguf 파일 목록 (하위 폴더 깊이 제한 없음 — 2026-12-07 사용자 요청).
        file은 모델 폴더 기준 상대 경로('a/b/model.gguf'). '.'으로 시작하는 폴더는 건너뛰고,
        폴더 링크(심볼릭 링크·정션)는 따라가지 않는다(고리 방지)."""
        root = self.resolve_models_dir(models_dir)
        if not os.path.isdir(root):
            return []
        out: list[dict[str, Any]] = []

        def walk(path: str, rel: str) -> None:
            try:
                entries = sorted(os.scandir(path), key=lambda e: e.name.lower())
            except OSError:
                return
            for entry in entries:
                name = f"{rel}{entry.name}"
                try:
                    if entry.is_file() and entry.name.lower().endswith(".gguf"):
                        st = entry.stat()
                        out.append({"file": name, "size": st.st_size, "mtime": int(st.st_mtime)})
                    elif not entry.name.startswith(".") and entry.is_dir(follow_symlinks=False) and not _is_link_dir(entry):
                        walk(entry.path, f"{name}/")
                except OSError:
                    continue

        walk(root, "")
        return out

    def find_model_file(self, models_dir: str, name: str) -> str | None:
        """설정된 모델 이름(상대 경로 또는 파일명)의 실제 경로. 폴더 밖 탈출은 차단."""
        n = str(name or "").strip().replace("\\", "/")
        if not n or not n.lower().endswith(".gguf"):
            return None
        parts = [p for p in n.split("/") if p]
        if not parts or any(p in (".", "..") for p in parts):
            return None
        root = os.path.realpath(self.resolve_models_dir(models_dir))
        cand = os.path.realpath(os.path.join(root, *parts))
        try:
            if os.path.commonpath([root, cand]) != root:
                return None
        except ValueError:
            return None
        return cand if os.path.isfile(cand) else None

    # ── 모델 확인 & 다운로드 ──
    @staticmethod
    def _head_size(url: str, timeout: float = 10.0) -> int | None:
        if not dl_hosts.allowed(url):
            return None
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "H-Canvas"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                cl = r.headers.get("Content-Length")
                return int(cl) if cl and cl.isdigit() else None
        except Exception:  # noqa: BLE001
            return None

    def check_models(self, items: list[dict[str, Any]], models_dir: str) -> dict[str, Any]:
        root = self.resolve_models_dir(models_dir)
        free: int | None = None
        probe = root
        while probe and not os.path.exists(probe):
            parent = os.path.dirname(probe)
            if parent == probe:
                break
            probe = parent
        if probe and os.path.exists(probe):
            try:
                free = shutil.disk_usage(probe).free
            except OSError:
                free = None

        local_map = {m["file"].rsplit("/", 1)[-1].lower(): m for m in self.list_local_models(root)}
        out: list[dict[str, Any]] = []
        for raw in items:
            if not isinstance(raw, dict):
                continue
            entry: dict[str, Any] = {
                "id": str(raw.get("id") or ""),
                "name": str(raw.get("name") or raw.get("file") or ""),
                "note": str(raw.get("note") or ""),
                "builtin": bool(raw.get("builtin")),
            }
            if raw.get("repo"):
                entry["repo"] = str(raw["repo"])
            if raw.get("url"):
                entry["url"] = str(raw["url"])
            vg = raw.get("vramGb")
            if isinstance(vg, (int, float)) and vg > 0:
                entry["vramGb"] = vg
            if raw.get("moe"):
                entry["moe"] = True
            try:
                dl_url, fname = resolve_download_spec(raw)
                entry["file"] = fname
                entry["url"] = dl_url
                if not entry["name"]:
                    entry["name"] = fname
                if not entry["id"]:
                    entry["id"] = fname
                found = local_map.get(fname.lower())
                if found:
                    entry["have"] = True
                    entry["localFile"] = found["file"]
                    entry["size"] = found["size"]
                else:
                    entry["have"] = False
                    sz = raw.get("size")
                    if isinstance(sz, int) and sz > 0:
                        entry["size"] = sz
                    else:
                        head_sz = self._head_size(dl_url)
                        if head_sz:
                            entry["size"] = head_sz
                if raw.get("sha256"):
                    entry["sha256"] = str(raw["sha256"]).strip().lower()
            except ValueError as e:
                entry["error"] = str(e)
            out.append(entry)
        return {"modelsDir": root, "defaultModelsDir": default_models_dir(), "free": free, "items": out}

    def start_download(self, item: dict[str, Any], models_dir: str) -> dict[str, Any]:
        dl_url, fname = resolve_download_spec(item)
        root = self.resolve_models_dir(models_dir)
        sha = str(item.get("sha256") or "").strip().lower()
        name = str(item.get("name") or fname)
        with self._dl_lock:
            if self.progress.get("running"):
                return {"ok": True, "running": True, "file": self.progress.get("file")}
            self._dl_cancel.clear()
            self.progress = {
                "running": True,
                "current": name,
                "file": fname,
                "downloaded": 0,
                "total": int(item.get("size") or 0),
                "percent": 0,
                "speedBps": 0,
                "done": [],
                "errors": [],
            }
        threading.Thread(target=self._download_worker, args=(dl_url, root, fname, name, sha), daemon=True).start()
        return {"ok": True, "file": fname}

    def cancel_download(self) -> dict[str, Any]:
        self._dl_cancel.set()
        return {"ok": True}

    def _download_worker(self, url: str, root: str, fname: str, label: str, expected_sha: str) -> None:
        dest = os.path.join(root, fname)
        part = dest + ".part"
        try:
            os.makedirs(root, exist_ok=True)
            if os.path.isfile(dest):
                with self._dl_lock:
                    self.progress.update(percent=100, done=[fname])
                return
            self.log(f"[LLM 모델] 다운로드 시작: {label} ({fname})")
            dl_hosts.check(url)
            req = urllib.request.Request(url, headers={"User-Agent": "H-Canvas"})
            with urllib.request.urlopen(req, timeout=30) as r:
                cl = r.headers.get("Content-Length")
                total = int(cl) if cl and cl.isdigit() else int(self.progress.get("total") or 0)
                with self._dl_lock:
                    self.progress["total"] = total
                h = hashlib.sha256() if expected_sha else None
                got = 0
                t0 = time.time()
                last_t = t0
                last_got = 0
                with open(part, "wb") as fh:
                    while True:
                        if self._dl_cancel.is_set():
                            raise InterruptedError("다운로드를 취소했습니다")
                        chunk = r.read(DL_CHUNK)
                        if not chunk:
                            break
                        fh.write(chunk)
                        if h:
                            h.update(chunk)
                        got += len(chunk)
                        now = time.time()
                        dt = now - last_t
                        if dt >= 0.4 or (total and got >= total):
                            speed = int((got - last_got) / max(dt, 0.05))
                            pct = min(99, int(got * 100 / total)) if total > 0 else None
                            with self._dl_lock:
                                self.progress.update(downloaded=got, total=total, percent=pct, speedBps=speed)
                            last_t = now
                            last_got = got
            if expected_sha and h:
                actual = h.hexdigest().lower()
                if actual != expected_sha:
                    try:
                        os.remove(part)
                    except OSError:
                        pass
                    raise ValueError(f"파일 무결성(SHA-256)이 맞지 않아 취소했습니다 (기대 {expected_sha[:12]}… / 실제 {actual[:12]}…)")
            os.replace(part, dest)
            self.log(f"[LLM 모델] 다운로드 완료: {dest}")
            with self._dl_lock:
                self.progress.update(downloaded=got, total=total or got, percent=100, speedBps=0, done=[fname])
        except InterruptedError as e:
            try:
                os.remove(part)
            except OSError:
                pass
            self.log(f"[LLM 모델] 다운로드 취소: {fname}")
            with self._dl_lock:
                self.progress["errors"].append({"id": fname, "error": str(e)})
        except Exception as e:  # noqa: BLE001
            try:
                os.remove(part)
            except OSError:
                pass
            self.log(f"[LLM 모델] 다운로드 실패 ({fname}): {e}")
            with self._dl_lock:
                self.progress["errors"].append({"id": fname, "error": f"다운로드 실패: {e}"})
        finally:
            with self._dl_lock:
                self.progress.update(running=False, current=None, speedBps=0)

    # ── 내장 llama-server 생명주기 ──
    def _is_alive(self) -> bool:
        return self._proc is not None and self._proc.poll() is None

    def _health_ok(self, port: int, timeout: float = 0.8) -> tuple[bool, int]:
        try:
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
            with opener.open(f"http://127.0.0.1:{port}/health", timeout=timeout) as r:
                return getattr(r, "status", 200) == 200, getattr(r, "status", 200)
        except urllib.error.HTTPError as e:
            return False, e.code
        except Exception:  # noqa: BLE001
            return False, 0

    def status(self) -> dict[str, Any]:
        gpu = self.detect_gpu()
        with self._lock:
            alive = self._is_alive()
            return {
                "available": self.available(),
                "running": alive,
                "starting": self._starting,
                "port": self._port if alive else 0,
                "url": f"http://127.0.0.1:{self._port}" if alive and self._port else "",
                "model": self._model_name if alive else "",
                "backend": self._backend_used if alive else "",
                "error": self._last_error,
                "gpu": gpu,
            }

    def stop(self) -> None:
        with self._lock:
            proc = self._proc
            self._proc = None
            self._port = 0
            self._model_path = ""
            self._model_name = ""
            self._vram_sig = ()
            self._backend_used = ""
        if proc is None:
            return
        try:
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait(timeout=3)
        except Exception:  # noqa: BLE001
            pass

    def _spawn_cmd(self, exe: str, cmd: list[str], port: int) -> tuple[subprocess.Popen[bytes], str]:
        creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0
        proc = subprocess.Popen(
            cmd,
            cwd=os.path.dirname(exe),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            creationflags=creationflags,
        )
        # stderr 마지막 몇 줄을 읽어 두어 실패 시 원인을 알려 준다
        tail: list[str] = []

        def drain() -> None:
            if not proc.stderr:
                return
            try:
                for raw in iter(proc.stderr.readline, b""):
                    line = raw.decode("utf-8", "replace").strip()
                    if line:
                        tail.append(line)
                        if len(tail) > 20:
                            del tail[0]
            except Exception:  # noqa: BLE001
                pass

        threading.Thread(target=drain, daemon=True).start()
        deadline = time.time() + 90.0
        while time.time() < deadline:
            if proc.poll() is not None:
                time.sleep(0.1)
                msg = " / ".join(tail[-3:]) if tail else f"종료 코드 {proc.returncode}"
                return proc, msg
            ok, _code = self._health_ok(port, timeout=0.6)
            if ok:
                return proc, ""
            time.sleep(0.3)
        try:
            proc.terminate()
        except Exception:  # noqa: BLE001
            pass
        return proc, "내장 llama-server 시작 시간 초과 (90초)"

    def ensure_running(
        self,
        models_dir: str,
        model_name: str,
        ctx_size: int = 8192,
        gpu_layers: str = "auto",
        vram_mode: str = "reserve",
        vram_reserve_mb: int = 2560,
        vram_limit_mb: int = 0,
        flash_attn: bool = True,
    ) -> tuple[str, str]:
        """내장 llama-server가 지정된 모델과 VRAM 설정으로 켜져 있도록 보장하고 (url, model_name) 반환."""
        exe = self.binary_path()
        if not exe:
            raise RuntimeError("이 H-Canvas 폴더에 내장 llama-server가 없습니다 (h_canvas/llama/llama-server.exe)")
        model_path = self.find_model_file(models_dir, model_name)
        if not model_path:
            raise RuntimeError(f"선택한 LLM 모델 파일을 찾지 못했습니다: '{model_name}' — LLM 설정에서 모델을 받거나 다시 고르세요")
        ctx = max(1024, min(65536, int(ctx_size or 8192)))
        gl = str(gpu_layers or "auto").strip() or "auto"
        vm = vram_mode if vram_mode in ("reserve", "limit", "comfy") else "reserve"
        vr = max(0, min(131072, int(vram_reserve_mb or 0)))
        vl = max(0, min(131072, int(vram_limit_mb or 0)))
        fa = bool(flash_attn)
        sig = (model_path, ctx, gl, vm, vr, vl, fa)

        with self._start_lock:
            with self._lock:
                if self._is_alive() and self._vram_sig == sig:
                    ok, _ = self._health_ok(self._port, timeout=0.6)
                    if ok:
                        return f"http://127.0.0.1:{self._port}", self._model_name
                # 기존 서버가 다른 모델/설정이거나 죽었으면 정리
                self.stop()
                self._starting = True
                self._last_error = ""

            try:
                gpu = self.detect_gpu()
                gpu_total = int(gpu["totalMB"]) if gpu and gpu.get("totalMB") else 0
                port = _pick_free_port()
                cmd = build_server_cmd(exe, model_path, port, ctx, gl, vm, vr, vl, fa, gpu_total, force_cpu=False)
                self.log(f"[내장 LLM] llama-server 시작: {model_name} (port={port}, ctx={ctx}, mode={vm}, reserve={vr}MB, limit={vl}MB, fa={fa})")
                proc, err = self._spawn_cmd(exe, cmd, port)
                backend = "CPU" if gl == "0" else "GPU(Vulkan)"
                if err and gl == "auto":
                    # Vulkan GPU 가속 실패 시 CPU(-ngl 0)로 1회 자동 폴백
                    self.log(f"[내장 LLM] GPU(Vulkan) 기동 실패({err}) → CPU 모드로 재시도")
                    port = _pick_free_port()
                    cmd_cpu = build_server_cmd(exe, model_path, port, ctx, "0", vm, vr, vl, fa, 0, force_cpu=True)
                    proc, err = self._spawn_cmd(exe, cmd_cpu, port)
                    backend = "CPU(폴백)"
                if err:
                    with self._lock:
                        self._last_error = err
                    raise RuntimeError(f"내장 LLM 서버를 켜지 못했습니다: {err}")
                with self._lock:
                    self._proc = proc
                    self._port = port
                    self._model_path = model_path
                    self._model_name = model_name
                    self._ctx_size = ctx
                    self._gpu_layers = gl
                    self._vram_sig = sig
                    self._backend_used = backend
                    self._last_error = ""
                self.log(f"[내장 LLM] 준비 완료: http://127.0.0.1:{port} ({backend})")
                return f"http://127.0.0.1:{port}", model_name
            finally:
                with self._lock:
                    self._starting = False

    def trigger_start_async(
        self,
        models_dir: str,
        model_name: str,
        ctx_size: int = 8192,
        gpu_layers: str = "auto",
        vram_mode: str = "reserve",
        vram_reserve_mb: int = 2560,
        vram_limit_mb: int = 0,
        flash_attn: bool = True,
        reason: str = "",
    ) -> bool:
        """H-Canvas 기동 시 또는 LLM 설정 저장 시 내장 llama-server를 백그라운드로 자동 기동(또는 새 설정으로 재기동)."""
        if not self.available() or not model_name:
            return False
        if not self.find_model_file(models_dir, model_name):
            return False
        with self._lock:
            self._starting = True

        def _bg() -> None:
            try:
                if reason:
                    self.log(f"[내장 LLM] {reason}: {model_name}")
                self.ensure_running(models_dir, model_name, ctx_size, gpu_layers, vram_mode, vram_reserve_mb, vram_limit_mb, flash_attn)
            except Exception as e:  # noqa: BLE001
                self.log(f"[내장 LLM] 자동 기동 실패: {e}")
                with self._lock:
                    self._last_error = str(e)
                    self._starting = False

        threading.Thread(target=_bg, daemon=True).start()
        return True
