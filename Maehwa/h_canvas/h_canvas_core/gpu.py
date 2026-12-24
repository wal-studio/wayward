"""로컬 GPU 공용 조율기 (2026-12-02): 같은 PC의 ComfyUI와 로컬 LLM(llama-server 등)이 GPU/VRAM에서 동시 충돌하지 않게 직렬화한다.

- 로컬(loopback) ComfyUI와 로컬 LLM은 한 번에 하나만 GPU를 쓴다 (외부 API LLM · NovelAI는 영향 없음).
- LLM 요청이 대기 중이면 대기 중인 다음 ComfyUI 작업은 양보한다(LLM 우선).
- 로컬 LLM이 GPU를 잡을 때 ComfyUI가 VRAM을 점유한 상태였으면 ComfyUI의 POST /free
  ({"unload_models": true, "free_memory": true})를 한 번 호출해 VRAM을 비운 뒤 LLM을 실행한다.
"""

from __future__ import annotations

import ipaddress
import json
import threading
import time
import urllib.parse
import urllib.request
from typing import Any, Callable


def is_loopback(url: str) -> bool:
    if not url:
        return False
    h = (urllib.parse.urlparse(url).hostname or "").lower()
    if h == "localhost":
        return True
    try:
        return ipaddress.ip_address(h).is_loopback
    except ValueError:
        return False


def free_comfy_vram(comfy_url: str, timeout: float = 3.0) -> bool:
    """ComfyUI에 POST /free를 보내 로드된 모델과 캐시 VRAM을 비운다. ComfyUI가 꺼져 있어도 조용히 False."""
    if not comfy_url or not is_loopback(comfy_url):
        return False
    url = comfy_url.rstrip("/") + "/free"
    data = json.dumps({"unload_models": True, "free_memory": True}).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"content-type": "application/json"}, method="POST")
    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with opener.open(req, timeout=timeout) as r:
            r.read()
            return 200 <= getattr(r, "status", 200) < 300
    except Exception:  # noqa: BLE001
        return False


class LocalGpuGate:
    def __init__(
        self,
        get_comfy_url: Callable[[], str] | None = None,
        comfy_free: bool = True,
        before_comfy: Callable[[], None] | None = None,
        should_free_comfy: Callable[[], bool] | None = None,
    ):
        self.lock = threading.Lock()
        self.cond = threading.Condition(self.lock)
        self.holder: str | None = None  # None | "llm" | "comfy"
        self.llm_waiting = 0
        self.get_comfy_url = get_comfy_url
        self.comfy_free = comfy_free
        self.before_comfy = before_comfy
        self.should_free_comfy = should_free_comfy
        self.comfy_url: str = ""
        # H-Canvas 시작 전에 이미 ComfyUI에 모델이 올라가 있을 수 있으므로 첫 로컬 LLM 호출 때 1회 비우기 시도
        self.comfy_dirty = True
        self.last_free_fn: Callable[[str], bool] = free_comfy_vram

    def _active_comfy_url(self) -> str:
        if self.comfy_url and is_loopback(self.comfy_url):
            return self.comfy_url
        if self.get_comfy_url:
            u = self.get_comfy_url() or ""
            if is_loopback(u):
                return u
        return ""

    def acquire_comfy(self, comfy_url: str) -> bool:
        """로컬 ComfyUI 작업이 GPU를 잡는다. 원격 ComfyUI면 락 없이 False 반환."""
        if not is_loopback(comfy_url):
            return False
        with self.cond:
            while self.holder is not None or self.llm_waiting > 0:
                self.cond.wait(0.25)
            self.holder = "comfy"
            self.comfy_url = comfy_url
            self.comfy_dirty = True
        if self.before_comfy:
            try:
                self.before_comfy()
            except Exception:  # noqa: BLE001
                pass
        return True

    def release_comfy(self, acquired: bool) -> None:
        if not acquired:
            return
        with self.cond:
            if self.holder == "comfy":
                self.holder = None
                self.cond.notify_all()

    def acquire_llm(
        self,
        llm_url: str,
        stop: Callable[[], bool],
        deadline: float,
        on_wait: Callable[[float], None] | None = None,
    ) -> tuple[bool, bool, bool]:
        """로컬 LLM 요청이 GPU를 잡는다.
        반환: (ok, acquired, comfy_freed)
        - 원격 LLM이면 (True, False, False)
        - 대기 중 stop() 또는 deadline 초과면 (False, False, False)
        """
        if not is_loopback(llm_url):
            return True, False, False
        with self.cond:
            self.llm_waiting += 1
            try:
                while self.holder is not None:
                    now = time.time()
                    if stop() or now >= deadline:
                        return False, False, False
                    if on_wait:
                        self.lock.release()
                        try:
                            on_wait(now)
                        finally:
                            self.lock.acquire()
                        if self.holder is None:
                            break
                    self.cond.wait(min(0.25, max(0.01, deadline - time.time())))
                self.holder = "llm"
                allow_free = True
                if self.should_free_comfy is not None:
                    try:
                        allow_free = bool(self.should_free_comfy())
                    except Exception:  # noqa: BLE001
                        allow_free = True
                need_free = self.comfy_free and self.comfy_dirty and allow_free
                target_comfy = self._active_comfy_url() if need_free else ""
            finally:
                self.llm_waiting -= 1
                if self.holder is None:
                    self.cond.notify_all()
        freed = False
        if target_comfy:
            freed = bool(self.last_free_fn(target_comfy))
            with self.cond:
                # 시도했으면(성공이든 ComfyUI 꺼짐이든) 다음 ComfyUI 실행 전까지 중복 호출하지 않는다
                self.comfy_dirty = False
        return True, True, freed

    def release_llm(self, acquired: bool) -> None:
        if not acquired:
            return
        with self.cond:
            if self.holder == "llm":
                self.holder = None
                self.cond.notify_all()

    def status(self) -> dict[str, Any]:
        with self.lock:
            return {"holder": self.holder, "llm_waiting": self.llm_waiting, "comfy_dirty": self.comfy_dirty}
