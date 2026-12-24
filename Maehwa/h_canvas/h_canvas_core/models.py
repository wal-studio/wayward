"""제작자 권장 그림 설정의 모델 받기 (game.yaml images.recommend — 2026-11-21 사용자 결정, docs/MODELS-DOWNLOAD.md).

게임은 모델 파일을 싣지 않고 받을 곳(Civitai 모델 버전 ID)만 적는다. 받을 곳은 Civitai만 (Hugging Face는 아직 — 사용자 결정).
  종류(kind): checkpoint · vae · text_encoder · diffusion_model · lora · upscale · controlnet → ComfyUI 모델 폴더
  받는 자리: 큰 모델은 게임끼리 같이 쓰는 <종류 폴더>/hengine/<file> (같은 체크포인트를 두 번 받지 않게), LoRA는 게임 LoRA처럼 loras/hengine/<게임>/<file>
  이미 있나: 그 자리에 있으면 그것 · 없으면 ComfyUI 목록에 같은 파일 이름이 있으면 그것(플레이어가 직접 받아 둔 것) · 없으면 받는다
  크기·sha256: Civitai 버전 정보(/api/v1/model-versions/<ID>)에서. 게임이 sha256을 적었으면 그 파일(버전 안의 여러 파일 가운데), 아니면 대표 파일(primary)
제작자 쪽 (스튜디오의 '지금 그림 설정을 권장 설정으로'): identify — 제작자 컴퓨터의 모델 파일 sha256 → Civitai '해시로 찾기'(/api/v1/model-versions/by-hash/<sha256>)로 버전 ID.
  sha256은 .state/hashes.json에 (경로·크기·바뀐 시각이 같으면 다시 셈하지 않는다).
설정(ComfyUI 폴더·Civitai 키)은 게임 LoRA 받기(loras.py)와 같은 것을 쓴다.
"""

from __future__ import annotations

import hashlib
import json
import os
import shutil
import threading
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable

from .comfy import Comfy, ComfyError
from .loras import FILE_RE, LoraError, Loras, base_name, match_model_name, norm, safe_part
from . import dl_hosts

# 종류 → ComfyUI 모델 폴더 이름 (앞의 것이 먼저 — 예전 ComfyUI는 clip·unet)
KINDS: dict[str, list[str]] = {
    "checkpoint": ["checkpoints"],
    "vae": ["vae"],
    "text_encoder": ["text_encoders", "clip"],
    "diffusion_model": ["diffusion_models", "unet"],
    "lora": ["loras"],
    "upscale": ["upscale_models"],
    "controlnet": ["controlnet"],  # 장면 몇 개만 쓰는 ControlNet 워크플로의 모델 (매화 F-37)
}
LABEL = {"checkpoint": "체크포인트", "vae": "VAE", "text_encoder": "텍스트 인코더", "diffusion_model": "디퓨전 모델", "lora": "LoRA", "upscale": "업스케일러", "controlnet": "ControlNet"}
HASH_CHUNK = 8 << 20


class Models:
    def __init__(self, loras: Loras, state_dir: str, log: Callable[[str], None] = print):
        self.loras = loras
        self.log = log
        self.civitai = "https://civitai.red"  # 시험은 가짜 서버로 바꾼다
        self.hash_file = os.path.join(state_dir, "hashes.json")
        self._lock = threading.Lock()
        self._info: dict[str, dict] = {}  # 버전 ID → Civitai 버전 정보 (이 실행 동안)
        self.progress: dict[str, Any] = {"running": False, "done": [], "errors": []}

    # ── 폴더
    def roots(self, comfy: Comfy, kind: str) -> list[str]:
        """이 컴퓨터에 있는 그 종류의 ComfyUI 폴더들 (ComfyUI가 알려 준 것 → 설정의 ComfyUI 폴더)"""
        out: list[str] = []
        try:
            fp = comfy._req("/internal/folder_paths")
        except (ComfyError, ValueError):
            fp = None
        for key in KINDS.get(kind, []):
            paths = fp.get(key) if isinstance(fp, dict) else None
            if isinstance(paths, list) and paths and isinstance(paths[0], list):
                paths = paths[0]
            for p in paths or []:
                if isinstance(p, str) and not dl_hosts.network_path(p) and os.path.isdir(p) and os.path.abspath(p) not in out:  # 네트워크 경로는 열어 보지 않는다 (감사 M3)
                    out.append(os.path.abspath(p))
        if not out:
            d = str(self.loras.settings().get("comfyDir") or "").strip().strip('"')
            if d and not dl_hosts.network_path(d):
                for key in KINDS.get(kind, []):
                    for c in (os.path.join(d, "models", key), os.path.join(d, "ComfyUI", "models", key)):
                        if os.path.isdir(c):
                            out.append(os.path.abspath(c))
                            break
                    if out:
                        break
        return out

    def listing(self, comfy: Comfy, kind: str) -> list[str]:
        """ComfyUI가 그 종류에서 아는 파일 이름 (폴더 기준 상대 경로)"""
        out: list[str] = []
        for key in KINDS.get(kind, []):
            try:
                out += [n for n in (comfy.models(key) or []) if isinstance(n, str)]
            except ComfyError:
                continue
        return out

    @staticmethod
    def rel(kind: str, game: str, file: str) -> str:
        return f"hengine/{safe_part(game)}/{file}" if kind == "lora" else f"hengine/{file}"

    # ── Civitai
    def _get(self, path: str) -> Any:
        key = str(self.loras.settings().get("civitaiKey") or "").strip()
        req = urllib.request.Request(self.civitai + path, headers={"User-Agent": "H-Canvas", **({"Authorization": f"Bearer {key}"} if key else {})})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as x:
            if x.code == 404:
                return None
            raise LoraError(f"Civitai에 물을 수 없다 ({x.code}) — {path}") from None
        except (urllib.error.URLError, OSError, ValueError) as x:
            raise LoraError(f"Civitai에 닿을 수 없다: {getattr(x, 'reason', x)}") from None

    def version(self, vid: Any) -> dict:
        v = str(vid).strip()
        if not v.isdigit():
            raise LoraError(f"civitai는 모델 버전 ID(숫자)다: '{v}'")
        if v not in self._info:
            j = self._get(f"/api/v1/model-versions/{v}")
            if not isinstance(j, dict):
                raise LoraError(f"Civitai에 모델 버전 {v}이(가) 없다 — 지워졌거나 숨겨졌다")
            self._info[v] = j
        return self._info[v]

    def pick_file(self, m: dict) -> dict:
        """버전 안에서 받을 파일: 게임이 적은 sha256과 같은 것, 없으면 대표 파일(primary), 그것도 없으면 첫 파일"""
        files = [f for f in (self.version(m.get("civitai")).get("files") or []) if isinstance(f, dict)]
        if not files:
            raise LoraError(f"Civitai 모델 버전 {m.get('civitai')}에 파일이 없다")
        want = str(m.get("sha256") or "").strip().lower()
        if want:
            for f in files:
                if str((f.get("hashes") or {}).get("SHA256") or "").lower() == want:
                    return f
            raise LoraError(f"Civitai 모델 버전 {m.get('civitai')}에 sha256이 같은 파일이 없다 — 게임이 적은 것 {want}")
        return next((f for f in files if f.get("primary")), files[0])

    def download_url(self, f: dict, m: dict) -> str:
        u = str(f.get("downloadUrl") or "") or f"{self.civitai}/api/download/models/{m.get('civitai')}"
        key = str(self.loras.settings().get("civitaiKey") or "").strip()
        return u + (("&" if "?" in u else "?") + "token=" + urllib.parse.quote(key) if key else "")

    # ── 받을 것 보기
    def check(self, req: dict, comfy_url: str) -> dict:
        """권장 설정 하나의 모델: 이미 있나(이름) · 크기 · 받아 넣을 곳 · 그 드라이브의 남은 자리"""
        game = str(req.get("game") or "game")
        comfy = Comfy(comfy_url)
        items, need = [], 0
        free: int | None = None
        lists: dict[str, list[str]] = {}
        for m in req.get("models") or []:
            if not isinstance(m, dict):
                continue
            kind, file = str(m.get("kind") or ""), str(m.get("file") or "").strip()
            it: dict[str, Any] = {"kind": kind, "file": file, **({"civitai": m["civitai"]} if m.get("civitai") not in (None, "") else {})}
            if kind not in KINDS:
                items.append({**it, "error": f"모르는 종류 '{kind}'"})
                continue
            if kind not in lists:
                lists[kind] = self.listing(comfy, kind)
            same = match_model_name(lists[kind], file, self.rel(kind, game, file))
            roots_cache: list[str] | None = None
            if not same and m.get("sha256"):
                roots_cache = self.roots(comfy, kind)
                same = self.loras.find_by_sha256(lists[kind], roots_cache, str(m.get("sha256")))
            if same:
                it["have"] = same
            elif m.get("civitai") in (None, ""):
                it["error"] = f"받을 곳이 없다 — 직접 받아 ComfyUI의 {KINDS[kind][0]} 폴더에 넣는다 ({file})"
            else:
                try:
                    f = self.pick_file(m)
                    size_bytes = int(float(f.get("sizeKB") or 0) * 1024)
                    # Civitai 원본 다운로드 파일명·SHA-256으로도 기존 보유 파일 인식 (파일명이 미세하게 다르거나 원본 이름으로 직접 받은 경우)
                    cname = str(f.get("name") or "").strip()
                    same_civ = match_model_name(lists[kind], cname) if cname else None
                    if not same_civ:
                        want_sha = str(m.get("sha256") or (f.get("hashes") or {}).get("SHA256") or "").strip().lower()
                        if want_sha:
                            if roots_cache is None:
                                roots_cache = self.roots(comfy, kind)
                            same_civ = self.loras.find_by_sha256(lists[kind], roots_cache, want_sha, size_bytes=size_bytes or None)
                    if same_civ:
                        it["have"] = same_civ
                        items.append(it)
                        continue
                    it["size"] = size_bytes
                    need += it["size"]
                except LoraError as x:
                    it["error"] = str(x)
                roots = roots_cache if roots_cache is not None else self.roots(comfy, kind)
                if roots:
                    it["dest"] = os.path.join(roots[0], *self.rel(kind, game, file).split("/"))
                    if free is None:
                        try:
                            free = shutil.disk_usage(roots[0]).free
                        except OSError:
                            free = None
                else:
                    it["noRoot"] = True
            items.append(it)
        return {"items": items, "need": need, "free": free, "civitaiKey": bool(self.loras.settings().get("civitaiKey"))}

    # ── 받기 (뒤에서)
    def start_download(self, req: dict, comfy_url: str) -> dict:
        with self._lock:
            if self.progress.get("running"):
                return {"ok": True, "running": True}
            self.progress = {"running": True, "done": [], "errors": []}
        threading.Thread(target=self._download_all, args=(req, comfy_url), daemon=True).start()
        return {"ok": True}

    def _download_all(self, req: dict, comfy_url: str) -> None:
        self.progress = {"running": True, "done": [], "errors": []}
        try:
            game = str(req.get("game") or "game")
            comfy = Comfy(comfy_url)
            info = self.check(req, comfy_url)
            by = {(str(m.get("kind")), str(m.get("file") or "").strip()): m for m in req.get("models") or [] if isinstance(m, dict)}
            for it in info["items"]:
                if it.get("have"):
                    continue
                label = f"{LABEL.get(it['kind'], it['kind'])} {it['file']}"
                self.progress.update(current=it["file"], percent=0)
                try:
                    if it.get("error"):
                        raise LoraError(it["error"])
                    if not FILE_RE.match(it["file"]):
                        raise LoraError(f"'{it['file']}'은(는) .safetensors 모델 파일 이름이 아니다 (예: model.safetensors — .ckpt·.pt·.pth·.bin은 받지 않는다, 플레이어가 직접 넣는다)")
                    m = by[(it["kind"], it["file"])]
                    roots = self.roots(comfy, it["kind"])
                    if not roots:
                        raise LoraError(f"이 컴퓨터의 ComfyUI {KINDS[it['kind']][0]} 폴더를 모른다 — 그림 설정의 'ComfyUI 폴더'를 정하거나, Civitai 모델 버전 {m.get('civitai')}을(를) 직접 받아 넣는다")
                    f = self.pick_file(m)
                    dest = os.path.join(roots[0], *self.rel(it["kind"], game, it["file"]).split("/"))
                    sha = str((f.get("hashes") or {}).get("SHA256") or m.get("sha256") or "").lower()
                    self.loras.download(it["file"], {"civitai": m.get("civitai"), **({"sha256": sha} if sha else {})}, dest, self.progress, self.download_url(f, m), label)
                    self.progress["done"].append(it["file"])
                except LoraError as x:
                    self.progress["errors"].append({"id": it["file"], "error": str(x)})
        except (LoraError, ComfyError) as x:
            self.progress["errors"].append({"id": "", "error": str(x)})
        finally:
            self.progress.update(running=False, current=None, percent=None)

    # ── 제작자: 모델 파일 → Civitai 버전 ID
    def _hashes(self) -> dict:
        try:
            with open(self.hash_file, encoding="utf-8") as fh:
                v = json.load(fh)
                return v if isinstance(v, dict) else {}
        except (OSError, ValueError):
            return {}

    def sha256(self, path: str) -> str:
        st = os.stat(path)
        key, sig = os.path.abspath(path), f"{st.st_size}:{int(st.st_mtime)}"
        cache = self._hashes()
        if isinstance(cache.get(key), dict) and cache[key].get("sig") == sig:
            return str(cache[key]["sha256"])
        h = hashlib.sha256()
        with open(path, "rb") as fh:
            while True:
                b = fh.read(HASH_CHUNK)
                if not b:
                    break
                h.update(b)
        got = h.hexdigest()
        with self._lock:
            cache = self._hashes()
            cache[key] = {"sig": sig, "sha256": got}
            os.makedirs(os.path.dirname(self.hash_file), exist_ok=True)
            with open(self.hash_file, "w", encoding="utf-8") as fh:
                json.dump(cache, fh)
        return got

    def identify(self, files: list, comfy_url: str) -> list[dict]:
        """[{ kind, name }] (프리셋이 쓰는 ComfyUI 이름) → [{ kind, name, file, sha256?, civitai?, model?, version?, size?, error? }]"""
        comfy = Comfy(comfy_url)
        out: list[dict] = []
        for x in files or []:
            if not isinstance(x, dict):
                continue
            kind, name = str(x.get("kind") or ""), str(x.get("name") or "").strip()
            it: dict[str, Any] = {"kind": kind, "name": name, "file": base_name(name) if name else ""}
            try:
                if kind not in KINDS or not name:
                    raise LoraError(f"모르는 종류·이름: {kind} {name}")
                rel = name.replace("\\", "/").split("/")
                if os.path.isabs(name) or ":" in name or any(p in ("", ".", "..") for p in rel):  # 모델 폴더 밖은 보지 않는다 (감사 M2 — 아무 파일의 지문·크기)
                    raise LoraError(f"모델 이름이 올바르지 않다: '{name}'")

                def inside(r: str) -> str | None:
                    p = os.path.join(r, *rel)
                    root, cand = os.path.realpath(r), os.path.realpath(p)  # 이름 속 링크·정션으로 나가는 것도 막는다
                    try:
                        return p if os.path.commonpath([root, cand]) == root and os.path.isfile(cand) else None
                    except ValueError:  # 다른 드라이브
                        return None
                path = next((p for p in (inside(r) for r in self.roots(comfy, kind)) if p), None)
                if not path:
                    raise LoraError(f"이 컴퓨터에서 {LABEL[kind]} '{name}'을(를) 찾지 못했다 (ComfyUI가 다른 컴퓨터에 있으면 셈할 수 없다)")
                it["file"] = os.path.basename(path)
                it["size"] = os.path.getsize(path)
                self.log(f"[모델] '{name}' sha256 셈하는 중 ({it['size'] // (1 << 20)}MB)")
                it["sha256"] = self.sha256(path)
                j = self._get(f"/api/v1/model-versions/by-hash/{it['sha256']}")
                if not isinstance(j, dict) or not j.get("id"):
                    raise LoraError(f"Civitai에서 '{it['file']}'을(를) 찾지 못했다 — 다른 곳에서 받았거나 직접 만든 파일. 플레이어는 직접 넣어야 한다")
                it["civitai"] = int(j["id"])
                it["model"] = str((j.get("model") or {}).get("name") or "")
                it["version"] = str(j.get("name") or "")
            except LoraError as e:
                it["error"] = str(e)
            out.append(it)
        return out
