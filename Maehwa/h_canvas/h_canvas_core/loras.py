"""게임 LoRA 받기 (game.yaml images.loras — 2026-11-18 사용자 결정).

게임은 LoRA 파일을 싣지 않고 받을 곳만 적는다(라이선스 — 다시 배포하지 않는다). 그림 요청에 gameLoras { game, list: [{ id, file, civitai?, url?, sha256? }] }가 오면
  1. 요청의 LoRA 이름 가운데 그 id인 것을 고른다
  2. ComfyUI의 LoRA 목록(/models/loras)에 loras/hengine/<게임>/<file>이 있으면 그 이름으로 바꾼다
  3. 없으면 그 LoRA를 빼고 게임이 정한 대신 쓸 프롬프트(fallback)를 붙인다 — 그림을 그릴 때는 받지 않는다 (2026-11-18 사용자 결정)
받기: 게임의 '이미지 생성 설정'에서 '다운로드 시작'(POST /loras/download) — 빠진 것을 뒤에서 이 컴퓨터의 ComfyUI loras 폴더에 받아 넣는다.
  Civitai(모델 버전 ID, 사용자의 API 키) · 직접 주소(Hugging Face 등). sha256이 있으면 맞는지 본다. 진행은 GET /loras/progress
ComfyUI loras 폴더: ComfyUI가 알려 주는 폴더(/internal/folder_paths) 중 이 컴퓨터에 있는 것 → 설정의 ComfyUI 폴더. 둘 다 없으면(다른 컴퓨터의 ComfyUI) 받을 주소와 넣을 곳을 오류로 알린다.
설정(ComfyUI 폴더·Civitai 키)은 H-Canvas 폴더의 .state/loras.json (브라우저에 두지 않는다).
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable

from .comfy import Comfy, ComfyError
from . import dl_hosts

# 모델 파일 이름: 폴더 구분자(/ \)와 Windows가 받지 않는 글자(: * ? " < > |)만 막는다 — 띄어쓰기·& 같은 글자는 Civitai 이름 그대로 (Blue Blood F-99)
# 게임이 받게 하는 모델·LoRA는 .safetensors만 (2026-12-12 사용자 결정): .ckpt·.pt·.pth·.bin은 pickle이라 ComfyUI가 읽을 때 코드가 돌 수 있다
FILE_RE = re.compile(r'^[^/\\:*?"<>|\x00-\x1f]+\.safetensors$', re.IGNORECASE)
CHUNK = 1 << 20


class LoraError(Exception):
    pass


def safe_part(s: str) -> str:
    """폴더 이름 한 칸 (게임 ID): 경로 문자를 뺀다"""
    s = re.sub(r"[\\/:*?\"<>|]+", "_", str(s or "")).strip(" .")
    return s or "game"


def norm(name: str) -> str:
    return name.replace("\\", "/").lower()


def base_name(name: str) -> str:
    return norm(str(name)).rsplit("/", 1)[-1]


def loose_key(name: str) -> tuple[str, str] | None:
    """파일 이름에서 구분자(- _ . 공백)와 대소문자를 뗀 느슨한 열쇠 (줄기, 확장자).
    예: 'qwen-3-06b_base.safetensors' · 'qwen_3_06b_base.safetensors' · 'anima_1.1.safetensors' · 'anima_11.safetensors'."""
    bn = base_name(name)
    if not bn:
        return None
    stem, ext = os.path.splitext(bn)
    cleaned = re.sub(r"[\s._-]+", "", stem)
    return (cleaned, ext) if cleaned else None


def match_model_name(files: list[str], target: str, preferred_rel: str | None = None) -> str | None:
    """ComfyUI 목록에서 모델·LoRA 파일을 찾는다:
    1) 지정 상대 경로(hengine/<게임>/<파일>) 정확 일치
    2) 어느 하위 폴더든 파일 이름(base_name) 일치
    3) 확장자가 같고 구분자(- _ . 공백)만 다른 파일 이름이 목록에 딱 하나 있을 때."""
    if not target:
        return None
    if preferred_rel:
        want_rel = norm(preferred_rel)
        for n in files:
            if norm(n) == want_rel:
                return n
    want_base = base_name(target)
    for n in files:
        if base_name(n) == want_base:
            return n
    lk = loose_key(target)
    if lk:
        loose_hits = [n for n in files if loose_key(n) == lk]
        if len(loose_hits) == 1:
            return loose_hits[0]
    return None


class Loras:
    def __init__(self, state_dir: str, log: Callable[[str], None] = print):
        self.file = os.path.join(state_dir, "loras.json")
        self.hash_file = os.path.join(state_dir, "hashes.json")
        self.log = log
        self._lock = threading.Lock()
        self._file_locks: dict[str, threading.Lock] = {}
        self.progress: dict[str, Any] = {"running": False, "done": [], "errors": []}  # 받기 진행 (다운로드 시작 — /loras/progress)
        self.blocked: dict[str, int] = {}  # Civitai가 받기를 막은 게임 LoRA ID → 401·403 (키를 넣으면 지운다 — F-16)

    # ── 설정: ComfyUI 폴더 · Civitai API 키
    def settings(self) -> dict:
        try:
            with open(self.file, encoding="utf-8") as f:
                v = json.load(f)
                return v if isinstance(v, dict) else {}
        except (OSError, ValueError):
            return {}

    def set(self, comfy_dir: str | None = None, civitai_key: str | None = None) -> None:
        """None은 그대로, 빈 글은 지운다. ComfyUI 폴더에 네트워크 경로(\\\\서버\\…)는 받지 않는다 (ValueError — 감사 M3)"""
        if comfy_dir is not None and dl_hosts.network_path(comfy_dir):
            raise ValueError("ComfyUI 폴더에 네트워크 경로(\\\\서버\\…)는 쓸 수 없습니다. 드라이브 문자(예: Z:\\)로 연결해 씁니다")
        with self._lock:
            s = self.settings()
            if civitai_key is not None:
                self.blocked.clear()
            for k, v in (("comfyDir", comfy_dir), ("civitaiKey", civitai_key)):
                if v is None:
                    continue
                v = v.strip()
                if v:
                    s[k] = v
                else:
                    s.pop(k, None)
            os.makedirs(os.path.dirname(self.file), exist_ok=True)
            with open(self.file, "w", encoding="utf-8") as f:
                json.dump(s, f, ensure_ascii=False)

    def public(self, comfy_url: str | None = None) -> dict:
        s = self.settings()
        root = None
        if comfy_url:
            try:
                root = self.lora_root(Comfy(comfy_url))
            except ComfyError:
                root = None
        return {"comfyDir": s.get("comfyDir", ""), "civitaiKey": bool(s.get("civitaiKey")), "root": root}

    # ── 이 컴퓨터의 ComfyUI loras 폴더
    def lora_root(self, comfy: Comfy) -> str | None:
        try:
            fp = comfy._req("/internal/folder_paths")
            paths = fp.get("loras") if isinstance(fp, dict) else None
            if isinstance(paths, list) and paths and isinstance(paths[0], list):
                paths = paths[0]  # [[폴더…], [확장자…]]
            for p in paths or []:
                if isinstance(p, str) and not dl_hosts.network_path(p) and os.path.isdir(p):  # 네트워크 경로는 열어 보지 않는다 (감사 M3)
                    return os.path.abspath(p)
        except (ComfyError, ValueError, AttributeError):
            pass
        d = str(self.settings().get("comfyDir") or "").strip().strip('"')
        if d and not dl_hosts.network_path(d):
            for c in (d, os.path.join(d, "models", "loras"), os.path.join(d, "ComfyUI", "models", "loras")):
                if os.path.basename(os.path.normpath(c)).lower() == "loras" and os.path.isdir(c):
                    return os.path.abspath(c)
        return None

    def _sha256_cached(self, path: str) -> str:
        st = os.stat(path)
        key, sig = os.path.abspath(path), f"{st.st_size}:{int(st.st_mtime)}"
        try:
            with open(self.hash_file, encoding="utf-8") as fh:
                cache = json.load(fh)
                if not isinstance(cache, dict):
                    cache = {}
        except (OSError, ValueError):
            cache = {}
        if isinstance(cache.get(key), dict) and cache[key].get("sig") == sig:
            return str(cache[key]["sha256"]).lower()
        h = hashlib.sha256()
        with open(path, "rb") as fh:
            while True:
                b = fh.read(8 << 20)
                if not b:
                    break
                h.update(b)
        got = h.hexdigest().lower()
        with self._lock:
            try:
                with open(self.hash_file, encoding="utf-8") as fh:
                    cur = json.load(fh)
                    if not isinstance(cur, dict):
                        cur = {}
            except (OSError, ValueError):
                cur = {}
            cur[key] = {"sig": sig, "sha256": got}
            try:
                os.makedirs(os.path.dirname(self.hash_file), exist_ok=True)
                with open(self.hash_file, "w", encoding="utf-8") as fh:
                    json.dump(cur, fh)
            except OSError:
                pass
        return got

    def find_by_sha256(self, files: list[str], roots: list[str], want_sha: str, size_bytes: int | None = None, max_unfiltered_bytes: int = 512 << 20) -> str | None:
        """이름이 달라도 sha256이 같은 로컬 모델·LoRA 파일을 찾는다 (size_bytes가 있으면 크기가 비슷한 후보만 해싱)."""
        want = str(want_sha or "").strip().lower()
        if not want or len(want) < 16 or not roots:
            return None
        for n in files:
            rel = str(n).replace("\\", "/").split("/")
            if os.path.isabs(n) or ":" in n or any(p in ("", ".", "..") for p in rel):
                continue
            for r in roots:
                p = os.path.join(r, *rel)
                try:
                    real_r, real_p = os.path.realpath(r), os.path.realpath(p)
                    if os.path.commonpath([real_r, real_p]) != real_r or not os.path.isfile(real_p):
                        continue
                    fsize = os.path.getsize(real_p)
                except (OSError, ValueError):
                    continue
                if size_bytes and size_bytes > 0:
                    if abs(fsize - size_bytes) > 8192:
                        continue
                elif fsize > max_unfiltered_bytes:
                    continue
                try:
                    if self._sha256_cached(real_p) == want:
                        return n
                except OSError:
                    continue
        return None

    def _find_game_lora(self, comfy: Comfy, game: str, e: dict, files: list[str], root_box: list[str | None]) -> str | None:
        file = str(e.get("file") or "").strip()
        got = match_model_name(files, file, f"hengine/{game}/{file}")
        if got:
            return got
        want_sha = str(e.get("sha256") or "").strip().lower()
        if want_sha:
            if not root_box:
                root_box.append(self.lora_root(comfy))
            if root_box[0]:
                return self.find_by_sha256(files, [root_box[0]], want_sha)
        return None

    # ── 요청의 LoRA 이름 바꾸기: 받아 둔 것은 그 이름으로, 없으면 빼고 대신 쓸 프롬프트(fallback)를 돌려준다 (그릴 때는 받지 않는다)
    def resolve(self, req: dict, loras: list[dict], comfy_url: str) -> tuple[list[dict], list[str]]:
        g = req.get("gameLoras")
        if not isinstance(g, dict) or not isinstance(g.get("list"), list):
            return loras, []
        by_id = {str(e.get("id")): e for e in g["list"] if isinstance(e, dict) and e.get("id")}
        wanted = [l for l in loras if isinstance(l, dict) and str(l.get("name", "")).strip() in by_id]
        if not wanted:
            return loras, []
        game = safe_part(str(g.get("game") or "game"))
        comfy = Comfy(comfy_url)
        files = [n for n in (comfy.models("loras") or []) if isinstance(n, str)]
        root_box: list[str | None] = []
        names: dict[str, str | None] = {}
        extra: list[str] = []
        for lid in dict.fromkeys(str(l["name"]).strip() for l in wanted):
            e = by_id[lid]
            got = self._find_game_lora(comfy, game, e, files, root_box)
            names[lid] = got
            if not got:
                fb = str(e.get("fallback") or "").strip()
                if fb:
                    extra.append(fb)
                self.log(f"[LoRA] '{lid}'가 ComfyUI에 없어 빼고 그린다" + (f" — 대신: {fb}" if fb else "") + " (이미지 생성 설정의 '다운로드 시작'으로 받는다)")
        out = []
        for l in loras:
            k = str(l.get("name", "")).strip() if isinstance(l, dict) else ""
            if k in names:
                if names[k]:
                    out.append({**l, "name": names[k]})
            else:
                out.append(l)
        return out, extra

    # ── 다운로드 시작: 빠진 게임 LoRA를 뒤에서 받는다 (게임의 이미지 생성 설정)
    def start_download(self, g: Any, comfy_url: str) -> dict:
        with self._lock:
            if self.progress.get("running"):
                return {"ok": True, "running": True}
            self.progress = {"running": True, "done": [], "errors": []}
        threading.Thread(target=self._download_all, args=(g, comfy_url), daemon=True).start()
        return {"ok": True}

    def _download_all(self, g: Any, comfy_url: str) -> None:
        self.progress = {"running": True, "done": [], "errors": []}
        try:
            info = self.check(g, comfy_url)
            if info.get("error"):
                raise LoraError(info["error"])
            game = safe_part(str(g.get("game") or "game"))
            root = self.lora_root(Comfy(comfy_url))
            by_id = {str(e.get("id")): e for e in g.get("list") or [] if isinstance(e, dict)}
            for m in info["missing"]:
                lid = str(m["id"])
                e = by_id.get(lid, m)
                self.progress.update(current=lid, percent=0)
                try:
                    file = str(e.get("file") or "").strip()
                    if not FILE_RE.match(file):
                        raise LoraError(f"게임 LoRA '{lid}'의 file은 .safetensors 파일 이름이어야 한다: '{file}' (예: elena.safetensors — .ckpt·.pt·.pth·.bin은 받지 않는다, 플레이어가 직접 넣는다)")
                    if not root:
                        raise LoraError(f"이 컴퓨터의 ComfyUI 폴더를 모른다 — 'ComfyUI 폴더'를 정하거나, {self.source(e)}에서 받아 ComfyUI의 models/loras/hengine/{game}/{file}에 넣는다")
                    self.download(lid, e, os.path.join(root, "hengine", game, file))
                    self.progress["done"].append(lid)
                except LoraError as x:
                    self.progress["errors"].append({"id": lid, "error": str(x)})
        except (LoraError, ComfyError) as x:
            self.progress["errors"].append({"id": "", "error": str(x)})
        finally:
            self.progress.update(running=False, current=None, percent=None)

    def check(self, g: Any, comfy_url: str) -> dict:
        """빠진 게임 LoRA (ComfyUI 목록에 없는 것 — hengine/<게임>/<file> > 같은 파일명 > 구분자만 다른 유일 파일명 > sha256) · Civitai 키가 있나 · Civitai가 막은 것 (F-16)"""
        out: dict[str, Any] = {"civitaiKey": bool(self.settings().get("civitaiKey")), "blocked": sorted(self.blocked), "missing": []}
        if not isinstance(g, dict) or not isinstance(g.get("list"), list):
            return out
        game = safe_part(str(g.get("game") or "game"))
        comfy = Comfy(comfy_url)
        try:
            files = [n for n in (comfy.models("loras") or []) if isinstance(n, str)]
        except ComfyError as e:
            return {**out, "error": str(e)}
        root_box: list[str | None] = []
        out["missing"] = [{k: e[k] for k in ("id", "file", "civitai", "url") if k in e} for e in g["list"]
                          if isinstance(e, dict) and e.get("id") and not self._find_game_lora(comfy, game, e, files, root_box)]
        return out

    def source(self, e: dict) -> str:
        if e.get("civitai") not in (None, ""):
            return f"Civitai(모델 버전 {e['civitai']} — https://civitai.red/api/download/models/{e['civitai']})"
        return str(e.get("url") or "?")

    def download_url(self, e: dict) -> str:
        if e.get("civitai") not in (None, ""):
            vid = str(e["civitai"]).strip()
            if not vid.isdigit():
                raise LoraError(f"civitai는 모델 버전 ID(숫자)다: '{vid}'")
            u = f"https://civitai.red/api/download/models/{vid}"
            key = str(self.settings().get("civitaiKey") or "").strip()
            return u + ("?token=" + urllib.parse.quote(key) if key else "")
        u = str(e.get("url") or "").strip()
        if not u.startswith(("https://", "http://")):
            raise LoraError("받을 곳이 없다 — civitai(모델 버전 ID)나 url을 쓴다")
        if not dl_hosts.allowed(u):
            raise LoraError("LoRA는 Hugging Face와 Civitai 주소에서만 받습니다 — civitai(모델 버전 ID)나 huggingface.co 주소를 쓴다")
        return u

    def download(self, lid: str, e: dict, dest: str, prog: dict | None = None, url: str | None = None, what: str = "LoRA") -> None:
        """받아 dest에 넣는다. prog: 진행(percent)을 적을 곳(기본 LoRA 받기 진행) · url: 받을 주소(기본 e의 civitai·url) · what: 기록·오류의 이름 (권장 그림 설정의 모델 받기 — models.py도 쓴다)"""
        prog = self.progress if prog is None else prog
        with self._lock:
            fl = self._file_locks.setdefault(dest, threading.Lock())
        with fl:
            if os.path.isfile(dest):  # 다른 그림이 막 받았다
                return
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            url, want = url or self.download_url(e), str(e.get("sha256") or "").strip().lower()
            shown = re.sub(r"token=[^&]+", "token=…", url)
            if not dl_hosts.allowed(url):  # 모든 모델·LoRA 받기가 지나는 곳 (models.py도 여기로)
                raise LoraError(f"{what} '{lid}': Hugging Face와 Civitai 주소에서만 받습니다 ({urllib.parse.urlparse(url).hostname or url})")
            self.log(f"[{what}] '{lid}' 받는 중: {shown} → {dest}")
            tmp = dest + ".part"
            h, n = hashlib.sha256(), 0
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "H-Canvas"})
                with urllib.request.urlopen(req, timeout=60) as r, open(tmp, "wb") as out:
                    total = int(r.headers.get("Content-Length") or 0)
                    step = 0
                    while True:
                        b = r.read(CHUNK)
                        if not b:
                            break
                        out.write(b)
                        h.update(b)
                        n += len(b)
                        if total:
                            prog["percent"] = n * 100 // total
                        if total and n * 10 // total > step:
                            step = n * 10 // total
                            self.log(f"[{what}] '{lid}' {step * 10}% ({n // (1 << 20)}MB)")
            except urllib.error.HTTPError as x:
                self._drop(tmp)
                civ = e.get("civitai") not in (None, "")
                if civ and x.code in (401, 403):
                    self.blocked[lid] = x.code
                    raise LoraError(f"Civitai가 '{lid}' 받기를 막았다({x.code}) — 그림 설정에 Civitai API 키를 넣는다(로그인이 필요한 모델)") from None
                if x.code == 404:
                    raise LoraError(f"'{lid}'를 받을 수 없다 — 원본이 지워졌거나 숨겨졌다 ({self.source(e)}). 직접 받아 {dest}에 넣는다") from None
                raise LoraError(f"'{lid}' 받기 실패 ({x.code}) — {self.source(e)}") from None
            except (urllib.error.URLError, OSError) as x:
                self._drop(tmp)
                raise LoraError(f"'{lid}' 받기 실패: {getattr(x, 'reason', x)} — {self.source(e)}") from None
            if n < 1024:  # 오류 페이지 같은 작은 글
                self._drop(tmp)
                raise LoraError(f"'{lid}'로 받은 것이 {what} 파일이 아니다 ({n}바이트) — {self.source(e)}")
            got = h.hexdigest()
            if want and got != want:
                self._drop(tmp)
                raise LoraError(f"'{lid}'의 sha256이 다르다 — 받은 것 {got}, 게임이 적은 것 {want}. 원본이 바뀌었으면 게임의 sha256을 고친다")
            if not dest.lower().endswith(".safetensors") or not dl_hosts.is_safetensors(tmp):  # 이름만 .safetensors인 pickle도 넣지 않는다 (2026-12-12)
                self._drop(tmp)
                raise LoraError(f"'{lid}'로 받은 것이 safetensors 파일이 아니다 — 게임이 받게 하는 {what}는 .safetensors만 받습니다 ({self.source(e)})")
            os.replace(tmp, dest)
            self.log(f"[{what}] '{lid}' 받음 ({n // (1 << 20)}MB) sha256 {got}")

    @staticmethod
    def _drop(f: str) -> None:
        try:
            os.remove(f)
        except OSError:
            pass
