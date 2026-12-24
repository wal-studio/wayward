"""사람별 칸 (MaidLife F-15 — docs/MULTI-PERSON.md): 여럿이 나오는 그림에서 사람마다 칸(마스크)·프롬프트·LoRA를 나눈다.

엔진이 요청에 실어 보낸다 (게임이 game.yaml images.regions로 켰고 플레이어가 끄지 않았을 때만):
  people: [{ id, char, look, face, outfit, loras?, box: [x, y, w, h](0~1), prompt(그 사람 칸의 글) }, …]
  regions: { base: 공통 글(사람 태그를 뺀 장면), feather: 경계 부드럽게(가로 비율) }
그래프 (기본 Illustrious·Anima 워크플로 — 샘플러 positive가 프롬프트 노드에 바로 이어진 그래프만):
  사람마다 CLIPTextEncode(그 사람 칸의 글) → 칸 마스크(SolidMask · MaskComposite · FeatherMask)
    hooks:  CreateHookLora(Illustrious — SetClipHooks로 글 인코더에도) / CreateHookLoraModelOnly(Anima) → ConditioningSetProperties(mask, hooks)
    prompt: ConditioningSetMask(mask) — LoRA는 예전처럼 그림 전체 (그려지는 사람 것)
  칸이 덮지 않는 곳은 공통 글 → ConditioningCombine으로 묶어 샘플러 positive에.
물러서기: 훅 노드 → 칸 프롬프트만 → 한 사슬(예전 그래프). 게임 워크플로·이미 칸을 나누는 그래프는 건드리지 않는다.
"""

from __future__ import annotations

import re
from typing import Any, Callable

from .workflow import Graph, is_link

HOOK_NODES = ("CreateHookLora", "CreateHookLoraModelOnly", "SetClipHooks", "ConditioningSetProperties")
MASK_NODES = ("SolidMask", "MaskComposite", "FeatherMask", "ConditioningCombine", "CLIPTextEncode")
PROMPT_NODES = ("ConditioningSetMask",)
# 이미 칸을 나누는 그래프 (게임·플레이어의 워크플로 — 그대로 둔다)
OWN_REGION_CLASSES = {"ConditioningSetMask", "ConditioningSetArea", "ConditioningSetAreaPercentage", "ConditioningSetAreaStrength",
                      "ConditioningSetProperties", "ConditioningSetPropertiesAndCombine", "PairConditioningSetProperties", "PairConditioningSetPropertiesAndCombine"}
_OWN_REGION_RE = re.compile(r"couple|regional", re.IGNORECASE)
# 압축(mxfp8) Anima에서 훅 LoRA가 죽는 오류 (MaidLife F-15 — ComfyUI-DynamicVRAM-Hooks가 없을 때)
HOOK_ERRORS = ("weight_scale",)


def _box(v: Any) -> list[float] | None:
    if not isinstance(v, (list, tuple)) or len(v) != 4:
        return None
    try:
        x, y, w, h = (float(n) for n in v)
    except (TypeError, ValueError):
        return None
    x, y = min(max(x, 0.0), 1.0), min(max(y, 0.0), 1.0)
    w, h = min(w, 1.0 - x), min(h, 1.0 - y)
    return [x, y, w, h] if w > 0 and h > 0 else None


def people_of(req: dict) -> list[dict] | None:
    """요청의 칸 나누기 자료: 칸이 있는 사람이 둘 이상이면 그 사람들 (없으면 None — 예전 그래프)"""
    if not isinstance(req.get("regions"), dict) or not isinstance(req.get("people"), list):
        return None
    out = []
    for p in req["people"]:
        if not isinstance(p, dict):
            continue
        b = _box(p.get("box"))
        if b is None:
            continue
        text = p.get("prompt") if isinstance(p.get("prompt"), str) else ", ".join(str(p.get(k) or "").strip() for k in ("look", "face", "outfit") if str(p.get(k) or "").strip())
        loras = [l for l in (p.get("loras") or []) if isinstance(l, dict) and str(l.get("name") or "").strip()]
        out.append({"id": str(p.get("id") or ""), "box": b, "prompt": text, "loras": loras})
    return out if len(out) >= 2 else None


def has_own_regions(g: Graph) -> bool:
    return any(str(n.get("class_type") or "") in OWN_REGION_CLASSES or _OWN_REGION_RE.search(str(n.get("class_type") or "")) for n in g.values() if isinstance(n, dict))


def applicable(g: Graph, slots: dict) -> bool:
    """칸을 끼울 수 있는 그래프인가: 샘플러 positive가 프롬프트 노드(CLIP 입력이 링크)에 바로 이어지고, 그 프롬프트를 다른 노드가 쓰지 않으며, 디테일러·칸을 나누는 노드가 없다"""
    sampler, pos = slots.get("sampler_node"), slots.get("positive")
    if not sampler or not pos or has_own_regions(g):
        return False
    if slots.get("detailers"):  # 디테일러(FaceDetailer 등)는 다듬은 LoRA 사슬·예전 프롬프트를 읽어 사람 LoRA 없이 얼굴을 다시 그린다 (감사 M1)
        return False
    node = g.get(str(pos[0]), {})
    if g.get(str(sampler), {}).get("inputs", {}).get("positive") != [str(pos[0]), 0] or not is_link(node.get("inputs", {}).get("clip")):
        return False
    # 프롬프트 노드를 샘플러 말고 다른 노드도 쓰면 (고해상도 두 번째 샘플러 등) 그 노드는 칸을 모른다
    return not any(nid != str(sampler) and isinstance(n, dict) and any(v == [str(pos[0]), 0] for v in (n.get("inputs") or {}).values()) for nid, n in g.items())


def pick_mode(available: set[str] | None, people: list[dict], model_only: bool) -> str | None:
    """hooks(사람별 LoRA) → prompt(칸 프롬프트만) → None(예전 그래프). available: ComfyUI의 노드 목록 (모르면 None)"""
    if available is None or not all(n in available for n in MASK_NODES):
        return None
    hooks = ("CreateHookLoraModelOnly",) if model_only else ("CreateHookLora", "SetClipHooks")
    if any(p["loras"] for p in people) and all(n in available for n in (*hooks, "ConditioningSetProperties")):
        return "hooks"
    return "prompt" if all(n in available for n in PROMPT_NODES) else None


def is_hook_error(msg: str) -> bool:
    return any(k in (msg or "") for k in HOOK_ERRORS)


def lora_key(name: Any) -> str:
    return str(name or "").strip().replace("\\", "/").lower()


def _covered(boxes: list[list[float]]) -> bool:
    """칸들이 그림 전체를 덮나 (격자 점으로 어림)"""
    n = 24
    for i in range(n):
        for j in range(n):
            px, py = (i + 0.5) / n, (j + 0.5) / n
            if not any(b[0] <= px <= b[0] + b[2] and b[1] <= py <= b[1] + b[3] for b in boxes):
                return False
    return True


def apply(g: Graph, slots: dict, people: list[dict], *, mode: str, model_only: bool, base: str = "", feather: float = 0.0) -> Graph:
    """만든 그래프(wf.build 뒤)에 칸을 끼운다. people[].loras는 이미 ComfyUI 이름으로 바꾼 것. 원본은 바꾸지 않는다"""
    import copy
    g = copy.deepcopy(g)
    sampler, pos = str(slots["sampler_node"]), str(slots["positive"][0])
    clip = g[pos]["inputs"]["clip"]
    lat = slots.get("width")
    W = int(g.get(str(lat[0]), {}).get("inputs", {}).get("width") or 832) if lat else 832
    H = int(g.get(str(lat[0]), {}).get("inputs", {}).get("height") or 1216) if lat else 1216
    fp = max(0, int(round(float(feather or 0) * W)))
    conds: list[list] = []
    masks: list[str] = []

    def node(nid: str, cls: str, inputs: dict, title: str) -> list:
        g[nid] = {"class_type": cls, "inputs": inputs, "_meta": {"title": title}}
        return [nid, 0]

    for i, p in enumerate(people):
        x, y, w, h = p["box"]
        px, py = int(round(x * W)), int(round(y * H))
        pw, ph = max(8, min(W - px, int(round(w * W)))), max(8, min(H - py, int(round(h * H))))
        k = f"hc_rg{i}"
        full = node(f"{k}_canvas", "SolidMask", {"value": 0.0, "width": W, "height": H}, f"H-Canvas 칸 {i + 1} 바탕")
        box = node(f"{k}_box", "SolidMask", {"value": 1.0, "width": pw, "height": ph}, f"H-Canvas 칸 {i + 1}")
        m = node(f"{k}_mask", "MaskComposite", {"destination": full, "source": box, "x": px, "y": py, "operation": "add"}, f"H-Canvas 칸 {i + 1} 자리")
        masks.append(m[0])
        if fp:  # 이웃 칸과 닿는 쪽만 부드럽게
            m = node(f"{k}_feather", "FeatherMask", {"mask": m, "left": fp if px > 0 else 0, "top": fp if py > 0 else 0,
                                                       "right": fp if px + pw < W else 0, "bottom": fp if py + ph < H else 0}, f"H-Canvas 칸 {i + 1} 경계")
        hooks = None
        if mode == "hooks":
            for j, l in enumerate(p["loras"]):
                st = float(l.get("strength", 0.8))
                if model_only:
                    hooks = node(f"{k}_hook{j}", "CreateHookLoraModelOnly", {"lora_name": str(l["name"]).strip(), "strength_model": st, **({"prev_hooks": hooks} if hooks else {})}, f"H-Canvas 칸 LoRA {l['name']}")
                else:
                    hooks = node(f"{k}_hook{j}", "CreateHookLora", {"lora_name": str(l["name"]).strip(), "strength_model": st, "strength_clip": float(l.get("clipStrength", st)), **({"prev_hooks": hooks} if hooks else {})}, f"H-Canvas 칸 LoRA {l['name']}")
        c = clip
        if hooks and not model_only:  # 글 인코더에도 그 사람의 LoRA (Illustrious)
            c = node(f"{k}_clip", "SetClipHooks", {"clip": clip, "apply_to_conds": True, "schedule_clip": False, "hooks": hooks}, f"H-Canvas 칸 {i + 1} CLIP")
        enc = node(f"{k}_text", "CLIPTextEncode", {"text": p["prompt"], "clip": c}, f"H-Canvas 칸 {i + 1} 프롬프트")
        if mode == "hooks":
            conds.append(node(f"{k}_cond", "ConditioningSetProperties", {"cond_NEW": enc, "strength": 1.0, "set_cond_area": "default", "mask": m, **({"hooks": hooks} if hooks else {})}, f"H-Canvas 칸 {i + 1}"))
        else:
            conds.append(node(f"{k}_cond", "ConditioningSetMask", {"conditioning": enc, "mask": m, "strength": 1.0, "set_cond_area": "default"}, f"H-Canvas 칸 {i + 1}"))
    if base.strip() and not _covered([p["box"] for p in people]):  # 칸 밖(배경)은 공통 글
        union = [masks[0], 0]
        for i, mid in enumerate(masks[1:], 1):
            union = node(f"hc_rg_union{i}", "MaskComposite", {"destination": union, "source": [mid, 0], "x": 0, "y": 0, "operation": "add"}, "H-Canvas 칸 합")
        one = node("hc_rg_all", "SolidMask", {"value": 1.0, "width": W, "height": H}, "H-Canvas 그림 전체")
        rest = node("hc_rg_rest", "MaskComposite", {"destination": one, "source": union, "x": 0, "y": 0, "operation": "subtract"}, "H-Canvas 칸 밖")
        enc = node("hc_rg_base_text", "CLIPTextEncode", {"text": base, "clip": clip}, "H-Canvas 공통 프롬프트")
        if mode == "hooks":
            conds.append(node("hc_rg_base", "ConditioningSetProperties", {"cond_NEW": enc, "strength": 1.0, "set_cond_area": "default", "mask": rest}, "H-Canvas 칸 밖"))
        else:
            conds.append(node("hc_rg_base", "ConditioningSetMask", {"conditioning": enc, "mask": rest, "strength": 1.0, "set_cond_area": "default"}, "H-Canvas 칸 밖"))
    tip = conds[0]
    for i, c in enumerate(conds[1:], 1):
        tip = node(f"hc_rg_combine{i}", "ConditioningCombine", {"conditioning_1": tip, "conditioning_2": c}, "H-Canvas 칸 묶기")
    g[sampler]["inputs"]["positive"] = tip
    return g


def without_person_loras(loras: list[dict], people: list[dict]) -> list[dict]:
    """훅으로 칸에 거는 사람 LoRA는 그림 전체 사슬에서 뺀다 (프리셋 퀄리티 LoRA — _quality 표시 — 는 그대로)"""
    names = {lora_key(l.get("name")) for p in people for l in p["loras"]}
    return [l for l in loras if l.get("_quality") or lora_key(l.get("name")) not in names]


def resolve_people(people: list[dict], resolve: Callable[[list[dict]], tuple[list[dict], list[str]]]) -> list[dict]:
    """사람마다 게임 LoRA ID → 받아 둔 이름 (없으면 빼고 대신 쓸 글을 그 사람 칸에)"""
    out = []
    for p in people:
        loras, extra = resolve([{**l, "strength": l.get("strength", 0.8)} for l in p["loras"]]) if p["loras"] else ([], [])
        out.append({**p, "loras": loras, "prompt": ", ".join(x for x in [p["prompt"], *extra] if x)})
    return out
