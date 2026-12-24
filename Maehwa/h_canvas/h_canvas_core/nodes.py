"""ComfyUI 커스텀 노드 팩 설치 (2026-11-27 사용자 요청 · 매화 F-39 · F-40):
엔진이 기본으로 쓰는 노드 팩과 게임·권장 설정이 요구하는 커스텀 노드 팩을 플레이어의 동의로 ComfyUI-Manager가 설치한다.

- 공통 기본 팩: ComfyUI-RMBG(배경 제거 — RMBG-2.0), ComfyUI Impact Pack, ComfyUI Inspire Pack, ComfyUI-KJNodes.
- Anima 모델 워크플로우 기본 팩: ComfyUI-Anima-NAG (AnimaNormalizedAttentionGuidance — Anima 프리셋/권장 설정 사용 시 포함).
- 게임 추가 팩: game.yaml images.nodes · images.recommend[].nodes로 전달 (공식 레지스트리 ID 또는 검증된 GitHub 저장소 URL).
- 설치 여부는 ComfyUI의 /object_info에 그 팩의 대표 노드(들)가 있는지로 본다. 이미 있는 팩은 건드리지 않는다.
- /nodes/status는 설치된 전체 노드 class_type 목록(installedNodes)도 함께 돌려준다 (F-40: api.images.request의 req.installedNodes).
- 설치는 ComfyUI-Manager의 HTTP(공개 기능): /manager/queue/install → /manager/queue/start → /manager/queue/status.
  자동 재시작(/manager/reboot)은 런처(Stability Matrix 등)와 충돌할 수 있어 호출하지 않고, 설치 완료 후 사용자에게 ComfyUI 직접 재시작을 안내한다.
  Manager가 없거나 보안 단계가 높아(normal 초과) 거절하면 그 이유와 수동 설치 안내를 알린다 — H-Canvas가 파일을 직접 받거나 pip를 돌리지 않는다.
- 버전: ComfyUI 공식 노드 목록(api.comfy.org)에서 검토를 통과한(Active) 가장 새 버전. 공식 목록에 없고 검증된 GitHub 주소(url)가 있으면 Manager의 git 설치로 요청한다.
- 동의는 플레이어가 화면에서 한 번 — 여기서는 받은 요청만 한다. 동의·거절은 .state/nodes.json에 남긴다(다시 묻지 않게).
"""
from __future__ import annotations

import json
import os
import re
import threading
import time
import urllib.error
import urllib.request
from typing import Any, Callable

from .comfy import Comfy
from . import dl_hosts

PACKS: list[dict[str, Any]] = [
    {"id": "comfyui-rmbg", "name": "ComfyUI-RMBG", "node": "RMBG", "why": "bg", "url": "https://github.com/1038lab/ComfyUI-RMBG"},
    {"id": "comfyui-impact-pack", "name": "ComfyUI Impact Pack", "node": "DetailerForEach", "why": "base", "url": "https://github.com/ltdrdata/ComfyUI-Impact-Pack"},
    {"id": "comfyui-inspire-pack", "name": "ComfyUI Inspire Pack", "node": "KSampler //Inspire", "why": "base", "url": "https://github.com/ltdrdata/ComfyUI-Inspire-Pack"},
    {"id": "comfyui-kjnodes", "name": "ComfyUI-KJNodes", "node": "GetImageSizeAndCount", "why": "base", "url": "https://github.com/kijai/ComfyUI-KJNodes"},
    {"id": "comfyui-anima-nag", "name": "ComfyUI-Anima-NAG", "node": "AnimaNormalizedAttentionGuidance", "why": "anima", "url": "https://github.com/hybskgks28275/ComfyUI-Anima-NAG"},
]
REGISTRY = "https://api.comfy.org/nodes/{id}/versions"
_PACK_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$")
_GITHUB_REPO_RE = re.compile(r"^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(?:\.git)?/?$")
EXTRA_PACKS_MAX = 32

# RMBG-2.0 모델 파일 (ComfyUI-RMBG가 처음 쓸 때 받는 것과 같은 곳·같은 자리 — 2026-11-27): ComfyUI 안에서 받게 두면 다른 노드가 바꿔 놓은
#   HF_ENDPOINT(예: comfyui-mixlab-nodes의 hf-mirror.com)를 따라가 실패한다 → H-Canvas가 huggingface.co 주소를 고정해 직접 받아 models/RMBG/RMBG-2.0에 넣는다.
#   노드는 파일이 있으면 받지 않는다. 공개 재배포본(1038lab — 토큰 없음). 내용은 RMBG-2.0(비상업 라이선스)
RMBG_REPO = "https://huggingface.co/1038lab/RMBG-2.0/resolve/main/"
RMBG_FILES = {"config.json": 405, "BiRefNet_config.py": 298, "birefnet.py": 91320, "model.safetensors": 884878856}  # 파일 → 크기 (받은 것을 확인)


def valid_github_url(url: object) -> str | None:
    """안전한 GitHub 저장소 주소(https://github.com/<owner>/<repo>)만 허용 (임의 도메인·로컬 경로·주입 차단)"""
    if not isinstance(url, str):
        return None
    s = url.strip().rstrip("/")
    if not _GITHUB_REPO_RE.match(s):
        return None
    return s[:-4] if s.endswith(".git") else s


def sanitize_extra_packs(raw: Any) -> list[dict[str, Any]]:
    """게임·권장 설정이 넘긴 추가 커스텀 노드 팩 목록을 검증·정규화한다."""
    if not isinstance(raw, list):
        return []
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    for item in raw[:EXTRA_PACKS_MAX]:
        if not isinstance(item, dict):
            continue
        pid = str(item.get("id") or "").strip()
        node = str(item.get("node") or "").strip()
        install_only = item.get("install_only") is True or item.get("installOnly") is True  # 노드를 더하지 않는 팩 (MaidLife F-15 — 예: ComfyUI-DynamicVRAM-Hooks): Manager의 설치 목록으로 본다
        if not _PACK_ID_RE.match(pid) or (not node and not install_only) or len(node) > 120:
            continue
        key = pid.lower()
        if key in seen:
            continue
        seen.add(key)
        name = str(item.get("name") or pid).strip()[:120] or pid
        nodes_raw = item.get("nodes")
        nodes: list[str] = []
        if isinstance(nodes_raw, list):
            for n in nodes_raw[:24]:
                ns = str(n or "").strip()
                if ns and len(ns) <= 120 and ns not in nodes:
                    nodes.append(ns)
        if node and node not in nodes:
            nodes.insert(0, node)
        url = valid_github_url(item.get("url"))
        entry: dict[str, Any] = {"id": pid, "name": name, "node": node, "nodes": nodes, "why": "game", **({"installOnly": True} if install_only else {})}
        if url:
            entry["url"] = url
        out.append(entry)
    return out


def pack_installed(pack: dict[str, Any], info: dict[str, Any], installed: dict[str, Any] | None = None) -> bool:
    """ComfyUI /object_info에 팩의 대표 노드(들)가 모두 로드되어 있는지 확인. 노드가 없는 팩(installOnly)은 Manager의 설치 목록으로 (MaidLife F-15)"""
    if pack.get("installOnly") and not pack.get("nodes"):
        return manager_has(pack, installed or {})
    req_nodes = pack.get("nodes")
    if isinstance(req_nodes, list) and req_nodes:
        return all(str(n) in info for n in req_nodes)
    return str(pack.get("node") or "") in info


def manager_has(pack: dict[str, Any], installed: dict[str, Any]) -> bool:
    """ComfyUI-Manager의 설치 목록({ 이름: { cnr_id, aux_id, enabled } })에 그 팩이 있나 — ID·저장소 이름으로 맞춘다"""
    want = {str(pack.get("id") or "").lower()}
    url = valid_github_url(pack.get("url"))
    if url:
        owner_repo = url.split("github.com/", 1)[1].lower()
        want |= {owner_repo, owner_repo.split("/", 1)[1]}
    for key, v in (installed or {}).items():
        names = {str(key).lower()}
        if isinstance(v, dict):
            if v.get("enabled") is False:
                continue
            names |= {str(v.get("cnr_id") or "").lower(), str(v.get("aux_id") or "").lower()}
        if names & want:
            return True
    return False


def manager_installed(c: Comfy, prefix: str | None) -> dict[str, Any]:
    """ComfyUI-Manager가 아는 설치된 팩 (모르면 빈 묶음)"""
    if not prefix:
        return {}
    root = prefix.rsplit("/manager", 1)[0]
    for path in (f"{root}/customnode/installed", "/customnode/installed", "/v2/customnode/installed"):
        try:
            got = c._req(path)
            if isinstance(got, dict):
                return got
        except Exception:  # noqa: BLE001 - 다른 판의 Manager
            continue
    return {}


def target_packs(include_anima: bool = False, extra_packs: Any = None) -> list[dict[str, Any]]:
    """검사·설치 대상 팩 목록: 공통 기본 팩 + (Anima 사용 시 ComfyUI-Anima-NAG) + 게임 추가 팩 (중복 ID 제거)"""
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    for p in PACKS:
        if p.get("why") == "anima" and not include_anima:
            continue
        out.append(dict(p))
        seen.add(str(p["id"]).lower())
    for ep in sanitize_extra_packs(extra_packs):
        if ep["id"].lower() in seen:
            continue
        seen.add(ep["id"].lower())
        out.append(ep)
    return out


def active_version(pack_id: str, fetch: Callable[[str], Any] | None = None, *, fallback_latest: bool = True) -> str | None:
    """공식 노드 목록에서 검토를 통과한 가장 새 버전 (없거나 읽지 못하면 fallback_latest에 따라 'latest' 또는 None)"""
    try:
        data = fetch(REGISTRY.format(id=pack_id)) if fetch else _get_json(REGISTRY.format(id=pack_id))
        items = data if isinstance(data, list) else (data or {}).get("versions", [])
        for v in items:  # 새 것부터
            if "Active" in str(v.get("status", "")) and v.get("version"):
                return str(v["version"])
    except Exception:
        pass
    return "latest" if fallback_latest else None


def _get_json(url: str) -> Any:
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "H-Canvas"}), timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))


def install_body(pack_id: str, version: str, ui_id: str | None = None, *, files: list[str] | None = None) -> dict:
    """ComfyUI-Manager /manager/queue/install의 요청 (공식 노드 목록의 팩 또는 비-Registry GitHub 팩).
    version == 'unknown' 분기에서는 Manager가 json_data['files'][0]의 basename과 files 목록을 필수 참조한다."""
    body: dict[str, Any] = {
        "id": pack_id,
        "version": version,
        "selected_version": version,
        "channel": "default",
        "mode": "cache",
        "ui_id": ui_id or pack_id,
        "skip_post_install": False,
    }
    if files:
        body["files"] = files
    return body


def install_spec(pack: dict[str, Any], fetch: Callable[[str], Any] | None = None) -> tuple[dict, str]:
    """팩 하나에 대한 ComfyUI-Manager 설치 요청 본문과 표시 버전.
    공식 레지스트리에 Active 버전이 있으면 공식 팩 ID로, 없고 검증된 GitHub url이 있으면 files:[url] + version:'unknown'으로 요청한다."""
    pid = str(pack["id"])
    url = valid_github_url(pack.get("url"))
    ver = active_version(pid, fetch=fetch, fallback_latest=not bool(url))
    if ver:
        return install_body(pid, ver, ui_id=pid), ver
    if url:
        return install_body(pid, "unknown", ui_id=pid, files=[url]), "git"
    return install_body(pid, "latest", ui_id=pid), "latest"


def detect_manager_api(c: Comfy) -> str | None:
    """ComfyUI-Manager HTTP API 접두사를 찾는다 (v3: /manager, v4 --enable-manager: /v2/manager, 프록시/API 접두사: /api/manager)."""
    for prefix in ("/manager", "/v2/manager", "/api/manager"):
        try:
            c._req(f"{prefix}/version", raw=True)
            return prefix
        except Exception:
            continue
    return None


def _is_route_missing(err: Exception) -> bool:
    s = str(err).lower()
    return "comfyui 404:" in s or "comfyui 405:" in s


def _manager_enqueue(c: Comfy, prefix: str, body: dict[str, Any]) -> None:
    """ComfyUI-Manager v3(/manager/queue/install)와 v4(/v2/manager/queue/task) 모두 지원."""
    if prefix == "/v2/manager":
        try:
            c._req("/v2/manager/queue/task", {
                "ui_id": body.get("ui_id") or body.get("id") or "",
                "client_id": c.client_id,
                "kind": "install",
                "params": body,
            }, raw=True)
            return
        except Exception as e:
            if not _is_route_missing(e):
                raise
    c._req(f"{prefix}/queue/install", body, raw=True)


def _manager_queue_start(c: Comfy, prefix: str) -> None:
    # 옛 Manager는 GET, V3.43+(/manager)·v4(/v2/manager)는 POST + JSON만 받는다 → 404·405면 접두사와 상관없이 빈 JSON POST로 다시 (MaidLife F-16)
    try:
        c._req(f"{prefix}/queue/start", raw=True)
    except Exception as e:
        if not _is_route_missing(e):
            raise
        c._req(f"{prefix}/queue/start", {}, raw=True)


def _manager_queue_reset(c: Comfy, prefix: str) -> None:
    # start와 같이 GET이 404·405면 빈 JSON POST로 다시 (MaidLife F-16). v4에 reset 자체가 없으면 건너뛴다
    try:
        c._req(f"{prefix}/queue/reset", raw=True)
    except Exception as e:
        if not _is_route_missing(e):
            raise
        try:
            c._req(f"{prefix}/queue/reset", {}, raw=True)
        except Exception as e2:
            if prefix == "/v2/manager" and _is_route_missing(e2):
                return
            raise


def format_manager_error(name: str, err: Exception) -> str:
    """ComfyUI-Manager /manager/queue/install 실패 시 HTTP 상태·내용에 맞는 안내 문구"""
    msg = str(err) or err.__class__.__name__
    low = msg.lower()
    if "comfyui 403:" in low or "security error" in low:
        return f"{name}: ComfyUI-Manager 보안 정책에 의해 거절됐다 ({msg}) — Manager의 security_level·git URL 설치 설정을 확인하거나 수동으로 설치한다"
    if "comfyui 500:" in low:
        return f"{name}: ComfyUI-Manager 내부 오류 ({msg}) — ComfyUI 터미널 로그를 확인하거나 GitHub 저장소에서 수동으로 설치한다"
    if "comfyui 404:" in low:
        return f"{name}: ComfyUI-Manager 목록에서 찾지 못했다 ({msg}) — GitHub 저장소에서 수동으로 설치한다"
    return f"{name}: ComfyUI-Manager 설치 요청 실패 ({msg})"


def rmbg_dir(comfy: Comfy) -> str | None:
    """ComfyUI-RMBG의 모델 폴더 (models/RMBG — /internal/folder_paths의 rmbg, 없으면 loras 옆) 안의 RMBG-2.0"""
    try:
        fp = comfy._req("/internal/folder_paths")
    except Exception:
        return None
    if not isinstance(fp, dict):
        return None
    def first(k: str) -> str | None:
        v = fp.get(k)
        if isinstance(v, list) and v and isinstance(v[0], list):
            v = v[0]
        for x in v or []:
            if isinstance(x, str) and x and not dl_hosts.network_path(x):  # 네트워크 경로는 쓰지 않는다 (감사 M3)
                return x
        return None
    root = first("rmbg")
    if not root:
        lo = first("loras")
        root = os.path.join(os.path.dirname(os.path.normpath(lo)), "RMBG") if lo else None
    return os.path.join(root, "RMBG-2.0") if root else None


def rmbg_ready(d: str | None) -> bool:
    return bool(d) and all(os.path.isfile(os.path.join(d, f)) and os.path.getsize(os.path.join(d, f)) == n for f, n in RMBG_FILES.items())


def fetch_file(url: str, dest: str, size: int, on_progress: Callable[[int], None] = lambda p: None) -> None:
    """url을 dest로 (크기가 맞을 때만 — .part에 받고 바꾼다)"""
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    tmp, n = dest + ".part", 0
    dl_hosts.check(url)
    req = urllib.request.Request(url, headers={"User-Agent": "H-Canvas"})
    with urllib.request.urlopen(req, timeout=60) as r, open(tmp, "wb") as out:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            out.write(b)
            n += len(b)
            if size:
                on_progress(n * 100 // size)
    if n != size:
        os.remove(tmp)
        raise RuntimeError(f"{os.path.basename(dest)}의 크기가 다르다 (받은 것 {n}, 맞는 것 {size})")
    os.replace(tmp, dest)


class Nodes:
    def __init__(self, state_dir: str, say: Callable[[str], None] = lambda m: None):
        self.file = os.path.join(state_dir, "nodes.json")
        self.say = say
        self.progress: dict[str, Any] = {"running": False, "step": "", "done": [], "error": None}
        self._lock = threading.Lock()

    def _fetch_rmbg(self, comfy: Comfy) -> None:
        d = rmbg_dir(comfy)
        if not d:
            raise RuntimeError("ComfyUI의 모델 폴더를 찾지 못했다 — RMBG-2.0을 받을 수 없다")
        for f, n in RMBG_FILES.items():
            dest = os.path.join(d, f)
            if os.path.isfile(dest) and os.path.getsize(dest) == n:
                continue
            self.say(f"[노드] RMBG-2.0 {f} 받는 중 → {dest}")
            fetch_file(RMBG_REPO + f, dest, n, lambda p, f=f: self._set(step=f"model {f} {p}%"))
        self.say("[노드] RMBG-2.0 모델을 받았다")

    def fetch_model(self, url: str) -> dict:
        """동의한 컴퓨터에서 노드는 있는데 모델이 없으면 뒤에서 받는다 (다시 묻지 않는다)"""
        with self._lock:
            if self.progress.get("running"):
                return self.progress
            self.progress = {"running": True, "step": "model", "done": [], "error": None}
        def run() -> None:
            try:
                self._fetch_rmbg(Comfy(url))
                self._set(running=False, step="done")
            except Exception as e:
                self._set(running=False, step="error", error=f"RMBG-2.0 모델 받기 실패: {e}")
        threading.Thread(target=run, daemon=True).start()
        return self.progress

    # 동의 (화면이 한 번 묻는다): "yes" · "no" · 없음
    def consent(self) -> str | None:
        try:
            with open(self.file, encoding="utf-8") as f:
                v = json.load(f).get("consent")
                return v if v in ("yes", "no") else None
        except Exception:
            return None

    def set_consent(self, v: str) -> None:
        os.makedirs(os.path.dirname(self.file), exist_ok=True)
        with open(self.file, "w", encoding="utf-8") as f:
            json.dump({"consent": v, "at": time.strftime("%Y-%m-%d %H:%M:%S")}, f)

    def status(self, url: str, *, include_anima: bool = False, extra_packs: Any = None) -> dict:
        c = Comfy(url)
        try:
            info = c.object_info()
        except Exception as e:
            return {"reachable": False, "error": str(e), "packs": [], "installedNodes": [], "consent": self.consent(), "progress": self.progress}
        mgr_api = detect_manager_api(c)
        manager = mgr_api is not None
        want = target_packs(include_anima=include_anima, extra_packs=extra_packs)
        installed = manager_installed(c, mgr_api) if any(p.get("installOnly") for p in want) else {}
        packs = [{**p, "installed": pack_installed(p, info, installed)} for p in want]
        model = rmbg_ready(rmbg_dir(c))
        if "RMBG" in info and not model and self.consent() == "yes" and not self.progress.get("running") and self.progress.get("step") != "error":
            self.fetch_model(c.base)  # 동의했고 노드는 있는데 모델이 없다: 뒤에서 받는다
        missing = [p["id"] for p in packs if not p["installed"]] + ([] if model else ["rmbg-model"])
        installed_nodes = sorted(str(k) for k in info.keys()) if isinstance(info, dict) else []
        return {"reachable": True, "manager": manager, **({"managerApi": mgr_api} if mgr_api else {}), "packs": packs, "installedNodes": installed_nodes, "rmbgModel": model, "missing": missing, "consent": self.consent(), "progress": self.progress}

    def install(self, url: str, *, include_anima: bool = False, extra_packs: Any = None) -> dict:
        """빠진 팩을 뒤에서 설치한다 — 완료 후 자동 재시작하지 않고 needsReboot: True로 수동 재시작 안내 (진행은 progress)"""
        clean_extra = sanitize_extra_packs(extra_packs)
        with self._lock:
            if self.progress.get("running"):
                return self.progress
            self.progress = {"running": True, "step": "check", "done": [], "needsReboot": False, "error": None}
        self.set_consent("yes")
        threading.Thread(target=self._install, args=(url, include_anima, clean_extra), daemon=True).start()
        return self.progress

    def _set(self, **kw: Any) -> None:
        self.progress = {**self.progress, **kw}

    def _install(self, url: str, include_anima: bool = False, extra_packs: list[dict[str, Any]] | None = None) -> None:
        c = Comfy(url)
        try:
            st = self.status(url, include_anima=include_anima, extra_packs=extra_packs)
            if not st.get("reachable"):
                raise RuntimeError(f"ComfyUI에 닿지 않는다: {st.get('error')}")
            if not st.get("manager"):
                raise RuntimeError("ComfyUI-Manager가 감지되지 않았다 — ComfyUI-Manager를 설치하거나(ComfyUI 0.47+ 포터블은 --enable-manager 옵션 추가), 노드 팩을 직접 설치한다")
            mgr_api = str(st.get("managerApi") or "/manager")
            missing = [p for p in st["packs"] if not p["installed"]]
            if not rmbg_ready(rmbg_dir(c)):  # 노드보다 먼저 — 노드가 ComfyUI 안에서 받지 않게
                self._fetch_rmbg(c)
            if not missing:
                self._set(running=False, step="done", needsReboot=False)
                return
            _manager_queue_reset(c, mgr_api)
            for p in missing:
                body, v = install_spec(p)
                self._set(step=f"queue {p['name']} {v}")
                self.say(f"[노드] {p['name']} {v} 설치 요청")
                try:
                    _manager_enqueue(c, mgr_api, body)
                except Exception as e:
                    raise RuntimeError(format_manager_error(p["name"], e))
            _manager_queue_start(c, mgr_api)
            self._set(step="install")
            t0 = time.time()
            while time.time() - t0 < 1800:  # 설치(pip 포함)는 오래 걸릴 수 있다
                time.sleep(2)
                q = c._req(f"{mgr_api}/queue/status")
                self._set(step=f"install {q.get('done_count', 0)}/{q.get('total_count', 0)}")
                if not q.get("is_processing"):
                    break
            done = [p["id"] for p in missing]
            self.say("[노드] 설치를 마쳤다 — ComfyUI를 직접 재시작해 주세요")
            self._set(running=False, step="done", done=done, needsReboot=True, error=None)
        except Exception as e:
            self._set(running=False, step="error", needsReboot=False, error=str(e) or e.__class__.__name__)
