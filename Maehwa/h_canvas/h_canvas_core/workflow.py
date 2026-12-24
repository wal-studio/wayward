"""H-Canvas 워크플로: ComfyUI에서 내보낸 JSON을 그대로 읽고, 값을 넣을 자리를 스스로 찾는다.

자리 (slots) — 찾은 노드와 입력 이름:
  positive · negative   샘플러의 positive·negative 입력을 거슬러 올라가 닿는 글 입력(CLIPTextEncode의 text 등)
  seed                  샘플러의 seed·noise_seed (링크면 그 원본 노드의 값), GlobalSeed 같은 노드의 value
  steps · cfg · sampler · scheduler   샘플러의 입력
  width · height        샘플러의 latent_image로 이어진 빈 latent 노드
  checkpoint            ckpt_name(CheckpointLoaderSimple 등) 또는 unet_name(UNETLoader)
  text_encoder · vae    clip_name(CLIPLoader) · vae_name(VAELoader)
  clip_skip             CLIPSetLastLayer의 stop_at_clip_layer
  lora_model · lora_clip  LoRA 사슬을 끼울 출력 — 모델 로더(또는 이미 있는 LoRA 사슬의 끝) 바로 뒤, CLIP은 Clip Skip 뒤
  output                결과 그림을 내는 노드 (PreviewImage·SaveImage …)
  inputs                그림 입력 — 제목이 'in:<이름>'인 LoadImage·LoadImageMask 노드 (예: in:image · in:mask · in:pose · in:depth).
                        게임이 요청의 inputs { 이름: { data(base64), ext } }로 그림을 주면 ComfyUI에 올려 그 노드에 넣는다. 주지 않으면 워크플로에 적힌 그림 그대로 (2026-11-17)
  text_inputs           텍스트 입력 — 제목이 'in:<이름>'인 CLIPTextEncode 등 문자열 입력 노드 (예: in:face_positive · in:left_positive).
                        요청의 inputs { 이름: "문자열" | { text: "문자열" } }을 그 노드의 text/string/value에 그대로 넣고 {prefix}·{suffix}도 치환한다

자동으로 못 찾거나 틀렸으면 같은 이름의 '<이름>.map.json'(자리 표)에 적는다. 예:
  { "positive": ["6", "text"], "seed": [["3", "seed"]], "lora_model": ["4", 0], "lora_clip": ["4", 1], "output": "9" }
자리 표에 적은 것이 먼저이고, 적지 않은 자리는 자동으로 찾는다.

내보내기 형식: API 형식(Export (API))을 권한다. 일반 저장 형식(nodes·links)은 ComfyUI의 노드 정보(/object_info)로 바꿔 읽는다.
"""

from __future__ import annotations

import copy
import json
import os
import re
from typing import Any, Callable

Graph = dict[str, dict[str, Any]]
Link = list  # [노드 ID, 출력 번호]

SAMPLER_SEED = ("seed", "noise_seed")
OUTPUT_CLASSES = {"PreviewImage", "SaveImage", "SaveAnimatedWEBP", "SaveImageWebsocket", "Image Save"}
MODEL_LOADER_INPUTS = ("ckpt_name", "unet_name")
LORA_CLASSES = {"LoraLoader", "LoraLoaderModelOnly"}
SEED_NODE_INPUTS = ("value",)  # GlobalSeed //Inspire 등: class 이름에 seed가 들어간 노드의 value


class WorkflowError(Exception):
    pass


def is_link(v: Any) -> bool:
    return isinstance(v, list) and len(v) == 2 and isinstance(v[0], str) and isinstance(v[1], int)


def _sorted_ids(g: Graph) -> list[str]:
    return sorted(g, key=lambda k: (0, int(k)) if k.isdigit() else (1, k))


def consumers(g: Graph, src: str, out: int) -> list[tuple[str, str]]:
    """그 출력을 쓰는 (노드, 입력 이름)"""
    found = []
    for nid in _sorted_ids(g):
        for name, v in g[nid].get("inputs", {}).items():
            if is_link(v) and v[0] == src and v[1] == out:
                found.append((nid, name))
    return found


# ── 배경 빼기 (2026-11-27 사용자 요청 — 의상 아이콘 등: 단색 바탕을 그려 색을 빼던 것 대신 RMBG-2.0) ──
# 그린 그림을 저장하기 직전에 ComfyUI 기본 노드로 투명하게: LoadBackgroundRemovalModel(models/background_removal의 파일)
#   → RemoveBackground(앞 그림 = 1인 마스크) → InvertMask(JoinImageWithAlpha는 마스크를 뒤집어 알파로 쓴다) → JoinImageWithAlpha → 저장 노드. 커스텀 노드는 쓰지 않는다
BG_NODES = ("LoadBackgroundRemovalModel", "RemoveBackground", "InvertMask", "JoinImageWithAlpha")


def add_bg_removal(g: Graph, model: str) -> Graph:
    outs = [nid for nid in _sorted_ids(g) if g[nid].get("class_type") in OUTPUT_CLASSES and is_link(g[nid].get("inputs", {}).get("images"))]
    if not outs:
        raise WorkflowError("배경을 뺄 저장 노드(SaveImage·PreviewImage)가 없다")
    if model.startswith("node:"):  # ComfyUI-RMBG의 RMBG 노드 (model = node:RMBG-2.0) — 투명 배경(Alpha)으로 바로 낸다. 모델은 그 노드가 처음 쓸 때 받는다
        for i, nid in enumerate(outs):
            g[f"hc_bg_rgba{i}"] = {"class_type": "RMBG", "inputs": {"image": g[nid]["inputs"]["images"], "model": model[5:] or "RMBG-2.0", "sensitivity": 1.0, "process_res": 1024, "mask_blur": 0,
                                                                     "mask_offset": 0, "invert_output": False, "refine_foreground": True, "background": "Alpha"}}  # 3.1.0에도 있는 입력만 (unload_model은 뒤 판에만)
            g[nid]["inputs"]["images"] = [f"hc_bg_rgba{i}", 0]
        return g
    g["hc_bg_model"] = {"class_type": "LoadBackgroundRemovalModel", "inputs": {"bg_removal_name": model}}
    for i, nid in enumerate(outs):
        src = g[nid]["inputs"]["images"]
        g[f"hc_bg_mask{i}"] = {"class_type": "RemoveBackground", "inputs": {"image": src, "bg_removal_model": ["hc_bg_model", 0]}}
        g[f"hc_bg_inv{i}"] = {"class_type": "InvertMask", "inputs": {"mask": [f"hc_bg_mask{i}", 0]}}
        g[f"hc_bg_rgba{i}"] = {"class_type": "JoinImageWithAlpha", "inputs": {"image": src, "alpha": [f"hc_bg_inv{i}", 0]}}
        g[nid]["inputs"]["images"] = [f"hc_bg_rgba{i}", 0]
    return g


# ── 일반 저장 형식(nodes·links) → API 형식 ──

def ui_to_api(ui: dict, object_info: dict) -> Graph:
    """ComfyUI의 일반 저장 형식을 API 형식으로. object_info: ComfyUI /object_info (위젯 입력의 이름·순서)"""
    nodes = {n["id"]: n for n in ui.get("nodes", [])}
    links = {l[0]: l for l in ui.get("links", [])}  # [id, from_node, from_slot, to_node, to_slot, type]

    def resolve(link_id: int) -> Link | None:
        l = links.get(link_id)
        while l is not None:
            src = nodes.get(l[1])
            if src is None:
                return None
            if src.get("type") == "Reroute":  # 화면에만 있는 중계 노드는 건너뛴다
                inp = (src.get("inputs") or [{}])[0].get("link")
                l = links.get(inp) if inp is not None else None
                continue
            return [str(l[1]), int(l[2])]
        return None

    out: Graph = {}
    for nid, n in nodes.items():
        t = n.get("type")
        if t in ("Reroute", "Note", "MarkdownNote", "PrimitiveNode"):
            continue  # PrimitiveNode의 값은 이어진 노드의 위젯 값에 이미 들어 있다
        if n.get("mode") in (2, 4):
            raise WorkflowError(f"노드 {nid}({t})가 꺼져(mute·bypass) 있다 — ComfyUI에서 API 형식(Export (API))으로 내보낸다")
        info = object_info.get(t)
        if info is None:
            raise WorkflowError(f"ComfyUI에 '{t}' 노드가 없다 (노드 {nid}) — 그 확장을 설치하거나 API 형식으로 내보낸다")
        spec = {**info.get("input", {}).get("required", {}), **info.get("input", {}).get("optional", {})}
        linked = {i.get("name"): i.get("link") for i in n.get("inputs", []) if i.get("link") is not None}
        inputs: dict[str, Any] = {}
        widgets = list(n.get("widgets_values") or [])
        w = 0
        for name, s in spec.items():
            kind = s[0] if isinstance(s, (list, tuple)) and s else None
            is_widget = isinstance(kind, list) or kind in ("INT", "FLOAT", "STRING", "BOOLEAN", "COMBO")
            if name in linked:
                r = resolve(linked[name])
                if r is not None:
                    inputs[name] = r
                if is_widget:
                    w += 1  # 위젯을 입력으로 바꾼 것도 값 자리는 남는다
                    if name in SAMPLER_SEED or name == "seed":
                        w += 1
                continue
            if not is_widget:
                continue
            if w < len(widgets):
                inputs[name] = widgets[w]
            w += 1
            if name in SAMPLER_SEED and w < len(widgets) and widgets[w] in ("fixed", "increment", "decrement", "randomize"):
                w += 1  # seed 뒤의 control_after_generate
        out[str(nid)] = {"class_type": t, "inputs": inputs, "_meta": {"title": n.get("title") or t}}
    return out


def load_graph(path: str, object_info: Callable[[], dict] | None = None) -> Graph:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    if isinstance(data, dict) and "nodes" in data and "links" in data:
        if object_info is None:
            raise WorkflowError("일반 저장 형식이다 — ComfyUI가 켜져 있어야 읽을 수 있다 (또는 API 형식으로 내보낸다)")
        return ui_to_api(data, object_info())
    if isinstance(data, dict) and "prompt" in data and isinstance(data["prompt"], dict):
        data = data["prompt"]
    if not isinstance(data, dict) or not all(isinstance(v, dict) and "class_type" in v for v in data.values()):
        raise WorkflowError("ComfyUI 워크플로 JSON이 아니다 (API 형식: { 노드 ID: { class_type, inputs } })")
    return {str(k): v for k, v in data.items()}


# ── 자리 찾기 ──

def _find_sampler(g: Graph) -> str | None:
    cands = [nid for nid in _sorted_ids(g) if "steps" in g[nid].get("inputs", {}) and any(s in g[nid]["inputs"] for s in SAMPLER_SEED)]
    if not cands:
        return None
    # 빈 latent에서 시작하는 첫 샘플러 (하이레즈 2차 패스가 아닌 쪽)
    for nid in cands:
        lat = g[nid]["inputs"].get("latent_image")
        if is_link(lat) and "width" in g.get(lat[0], {}).get("inputs", {}):
            return nid
    return cands[0]


def _back(g: Graph, start: str, visit: Callable[[str, str, str | None], bool]) -> None:
    """start에서 입력 링크를 거슬러 올라간다. visit(노드, 들어온 입력 이름, 표지) → True면 더 올라가지 않는다"""
    seen: set[tuple[str, str | None]] = set()
    stack: list[tuple[str, str | None]] = [(start, None)]
    while stack:
        nid, label = stack.pop()
        for name, v in g.get(nid, {}).get("inputs", {}).items():
            if not is_link(v):
                continue
            lab = name if name in ("positive", "negative") else label
            src = v[0]
            if (src, lab) in seen or src not in g:
                continue
            seen.add((src, lab))
            if visit(src, name, lab):
                continue
            stack.append((src, lab))


def _forward(g: Graph, start: str) -> set[str]:
    reach, todo = set(), [start]
    while todo:
        nid = todo.pop()
        for c in _sorted_ids(g):
            if c in reach:
                continue
            if any(is_link(v) and v[0] == nid for v in g[c].get("inputs", {}).values()):
                reach.add(c)
                todo.append(c)
    return reach


def _text_slot(g: Graph, nid: str) -> list | None:
    inp = g[nid].get("inputs", {})
    for key in ("text", "string", "value", "text_g"):
        v = inp.get(key)
        if isinstance(v, str):
            return [nid, key]
        if is_link(v):  # 글이 다른 노드에서 온다 (Primitive·문자열 노드)
            s = _text_slot(g, v[0]) if v[0] in g else None
            if s:
                return s
    return None


def detect(g: Graph) -> dict[str, Any]:
    slots: dict[str, Any] = {}
    sampler = _find_sampler(g)
    if sampler is None:
        return slots
    s_in = g[sampler]["inputs"]
    slots["sampler_node"] = sampler
    for key, inp in (("steps", "steps"), ("cfg", "cfg"), ("sampler", "sampler_name"), ("scheduler", "scheduler")):
        if inp in s_in and not is_link(s_in[inp]):
            slots[key] = [sampler, inp]
    seeds = []
    for sname in SAMPLER_SEED:
        if sname in s_in:
            v = s_in[sname]
            if is_link(v) and v[0] in g:
                src = g[v[0]]["inputs"]
                k = next((k for k in ("seed", "noise_seed", "value", "int") if k in src and not is_link(src[k])), None)
                if k:
                    seeds.append([v[0], k])
            elif not is_link(v):
                seeds.append([sampler, sname])
    for nid in _sorted_ids(g):  # GlobalSeed 같은 노드
        if "seed" in g[nid].get("class_type", "").lower() and "value" in g[nid].get("inputs", {}) and [nid, "value"] not in seeds:
            seeds.append([nid, "value"])
    # 보조 디테일러 노드 (Impact Pack FaceDetailer · DetailerForEach 등):
    #   프리셋의 steps·cfg·sampler_name·scheduler·seed를 자동 연동한다 (denoise·링크된 입력은 워크플로우 값 유지)
    detailers: list[str] = []
    for nid in _sorted_ids(g):
        if nid == sampler:
            continue
        if "detailer" not in g[nid].get("class_type", "").lower():
            continue
        dinp = g[nid].get("inputs", {})
        if "steps" not in dinp:
            continue
        detailers.append(nid)
        for sname in SAMPLER_SEED:
            if sname in dinp and not is_link(dinp[sname]) and [nid, sname] not in seeds:
                seeds.append([nid, sname])
    if detailers:
        slots["detailers"] = detailers
    if seeds:
        slots["seed"] = seeds
    lat = s_in.get("latent_image")
    if is_link(lat) and lat[0] in g:
        li = g[lat[0]]["inputs"]
        if "width" in li and "height" in li:
            slots["width"], slots["height"] = [lat[0], "width"], [lat[0], "height"]

    found: dict[str, Any] = {}

    def visit(nid: str, _name: str, label: str | None) -> bool:
        node = g[nid]
        inp = node.get("inputs", {})
        title = str(node.get("_meta", {}).get("title") or "").strip().lower()
        if label in ("positive", "negative") and label not in found and "clip" in inp and not title.startswith("in:"):
            t = _text_slot(g, nid)
            if t:
                found[label] = t  # 더 올라가 Clip Skip·텍스트 인코더도 찾는다
        for k in MODEL_LOADER_INPUTS:
            if k in inp and "checkpoint" not in found:
                found["checkpoint"] = [nid, k]
                found["model_loader"] = nid
        if "clip_name" in inp and "text_encoder" not in found:
            found["text_encoder"] = [nid, "clip_name"]
        if "vae_name" in inp and "vae" not in found:
            found["vae"] = [nid, "vae_name"]
        if node.get("class_type") == "CLIPSetLastLayer" and "clip_skip" not in found:
            found["clip_skip"] = [nid, "stop_at_clip_layer"]
        return False

    _back(g, sampler, visit)
    # 결과 그림: 샘플러 뒤에 닿는 출력 노드. 거기서도 거슬러 올라가 VAE(디코드는 샘플러 뒤에 있다)를 찾는다
    after = _forward(g, sampler)
    outs = [nid for nid in _sorted_ids(g) if nid in after and g[nid].get("class_type") in OUTPUT_CLASSES]
    if outs:
        found["output"] = outs[0]
        _back(g, outs[0], visit)
    # VAE 디코드 뒤에 출력이 없으면 아무 출력 노드
    if "output" not in found:
        any_out = [nid for nid in _sorted_ids(g) if g[nid].get("class_type") in OUTPUT_CLASSES]
        if any_out:
            found["output"] = any_out[0]
    slots.update({k: v for k, v in found.items() if k not in slots})
    # LoRA 사슬을 끼울 곳
    loader = slots.get("model_loader")
    if loader:
        tip = [loader, 0]
        while True:
            nxt = [c for c, name in consumers(g, tip[0], tip[1]) if name == "model" and g[c].get("class_type") in LORA_CLASSES]
            if not nxt:
                break
            tip = [nxt[0], 0]
        slots["lora_model"] = tip
        # CLIP: Clip Skip 뒤 > CLIPLoader > 체크포인트의 CLIP 출력, 그 뒤 이미 있는 LoRA의 CLIP 출력
        if "clip_skip" in slots:
            ctip = [slots["clip_skip"][0], 0]
        elif "text_encoder" in slots:
            ctip = [slots["text_encoder"][0], 0]
        elif g[loader].get("class_type") != "UNETLoader":
            ctip = [loader, 1]
        else:
            ctip = None
        while ctip:
            nxt = [c for c, name in consumers(g, ctip[0], ctip[1]) if name == "clip" and g[c].get("class_type") == "LoraLoader"]
            if not nxt:
                break
            ctip = [nxt[0], 1]
        if ctip:
            slots["lora_clip"] = ctip
    return slots


REQUIRED = ("positive", "negative", "seed", "output")


IMAGE_INPUT_CLASSES = {"LoadImage", "LoadImageMask", "LoadImageOutput"}
TEXT_INPUT_KEYS = ("text", "string", "value", "text_g")


def detect_inputs(g: Graph) -> dict[str, str]:
    """그림 입력 자리: 제목이 'in:<이름>'인 LoadImage 계열 노드 → { 이름: 노드 ID }"""
    out: dict[str, str] = {}
    for nid in _sorted_ids(g):
        n = g[nid]
        title = str(n.get("_meta", {}).get("title") or "").strip()
        if n.get("class_type") in IMAGE_INPUT_CLASSES and title.lower().startswith("in:") and "image" in n.get("inputs", {}):
            name = title[3:].strip().lower()
            if name:
                out.setdefault(name, nid)
    return out


def detect_text_inputs(g: Graph) -> dict[str, list]:
    """텍스트 입력 자리: 제목이 'in:<이름>'인 문자열 입력 노드(CLIPTextEncode 등) → { 이름: [노드 ID, 입력 키] }"""
    out: dict[str, list] = {}
    for nid in _sorted_ids(g):
        n = g[nid]
        if n.get("class_type") in IMAGE_INPUT_CLASSES:
            continue
        title = str(n.get("_meta", {}).get("title") or "").strip()
        if not title.lower().startswith("in:"):
            continue
        name = title[3:].strip().lower()
        if not name:
            continue
        inp = n.get("inputs") or {}
        key = next((k for k in TEXT_INPUT_KEYS if k in inp and not is_link(inp[k]) and isinstance(inp[k], str)), None)
        if key is None:
            t = _text_slot(g, nid)
            if t:
                out.setdefault(name, t)
        else:
            out.setdefault(name, [nid, key])
    return out


def resolve_slots(g: Graph, mapping: dict | None) -> dict[str, Any]:
    """자리 표가 먼저, 나머지는 자동으로. 빠진 필수 자리는 WorkflowError"""
    slots = detect(g)
    slots["inputs"] = {**detect_inputs(g), **{str(k).lower(): str(v) for k, v in ((mapping or {}).get("inputs") or {}).items()}}  # 그림 입력 (자리 표의 inputs가 먼저)
    text_slots = detect_text_inputs(g)
    for k, v in ((mapping or {}).get("text_inputs") or {}).items():
        name = str(k).lower()
        if isinstance(v, list) and len(v) == 2:
            text_slots[name] = [str(v[0]), str(v[1])]
        elif isinstance(v, str) and v in g:
            t = _text_slot(g, v)
            if t:
                text_slots[name] = t
    slots["text_inputs"] = text_slots
    mapping = {k: v for k, v in (mapping or {}).items() if k not in ("inputs", "text_inputs")}
    for k, v in (mapping or {}).items():
        if k == "seed" and v and is_link(v) is False and isinstance(v, list) and v and isinstance(v[0], str):
            v = [v]  # ["3", "seed"] 하나만 적었으면 목록으로
        slots[k] = v
    for k in ("positive", "negative", "width", "height", "checkpoint", "text_encoder", "vae", "clip_skip", "steps", "cfg", "sampler", "scheduler"):
        v = slots.get(k)
        if v is not None and (not isinstance(v, list) or len(v) != 2 or str(v[0]) not in g or v[1] not in g[str(v[0])].get("inputs", {})):
            raise WorkflowError(f"자리 '{k}'가 가리키는 노드·입력 {v}가 워크플로에 없다")
    missing = [k for k in REQUIRED if not slots.get(k)]
    if missing:
        raise WorkflowError("자리를 찾지 못했다: " + ", ".join(missing) + " — 같은 이름의 .map.json(자리 표)에 적는다")
    return slots


def _join_prompt_parts(*parts: Any) -> str:
    """프리셋·스타일 프롬프트 조각을 쉼표로 합친다 (빈 조각·앞뒤 쉼표 정리)."""
    out = []
    for x in parts:
        if not isinstance(x, str):
            continue
        s = x.strip().strip(",").strip()
        if s:
            out.append(s)
    return ", ".join(out)


def substitute_prompt_placeholders(text: str, prefix: str, suffix: str) -> str:
    """워크플로우 보조 텍스트 입력의 {prefix}·{suffix}를 치환하고, 값이 비어 있으면 앞뒤·중간 쉼표를 정리한다."""
    if "{prefix}" not in text and "{suffix}" not in text:
        return text
    out = text
    for token, val in (("{prefix}", prefix), ("{suffix}", suffix)):
        if token not in out:
            continue
        esc = re.escape(token)
        if val:
            out = out.replace(token, val)
        else:
            out = re.sub(rf",\s*{esc}(?=\s*,)", "", out)
            out = re.sub(rf"^\s*{esc}\s*,\s*", "", out)
            out = re.sub(rf"\s*,\s*{esc}\s*$", "", out)
            out = out.replace(token, "")
    out = re.sub(r"\s*,\s*(?:,\s*)+", ", ", out)
    out = re.sub(r"[ \t]{2,}", " ", out)
    return out.strip().strip(",").strip()


class Workflow:
    def __init__(self, name: str, graph: Graph, slots: dict[str, Any], source: str):
        self.name, self.graph, self.slots, self.source = name, graph, slots, source

    def summary(self) -> dict:
        s = self.slots
        def at(v: Any) -> str | None:
            if not v:
                return None
            if isinstance(v, list) and v and isinstance(v[0], list):
                return ", ".join(at(x) or "" for x in v)
            n = self.graph.get(str(v[0]) if isinstance(v, list) else str(v), {})
            title = n.get("_meta", {}).get("title") or n.get("class_type", "?")
            return f"{v[0]}번 {title}" + (f" · {v[1]}" if isinstance(v, list) else "")
        keys = ("positive", "negative", "seed", "steps", "cfg", "sampler", "scheduler", "width", "height", "checkpoint", "text_encoder", "vae", "clip_skip", "lora_model", "lora_clip", "output")
        return {"name": self.name, "source": self.source, "slots": {k: at(s.get(k)) for k in keys if s.get(k)}, "inputs": sorted((s.get("inputs") or {}).keys()), "text_inputs": sorted((s.get("text_inputs") or {}).keys()), "nodes": sorted({n.get("class_type") for n in self.graph.values()})}

    def build(self, preset: dict, positive: str, negative: str, seed: int, loras: list[dict], images: dict[str, str] | None = None, *, style: dict | None = None, texts: dict[str, str] | None = None) -> Graph:
        """프리셋 값·프롬프트·시드를 넣고 LoRA 사슬을 끼운 그래프 (원본은 그대로).
        images: 그림 입력 자리 이름 → ComfyUI에 올린 파일 이름. texts: 텍스트 입력 자리 이름 → 주입할 문자열."""
        g = copy.deepcopy(self.graph)
        s = self.slots
        for name, fname in (images or {}).items():
            nid = (s.get("inputs") or {}).get(name)
            if nid and nid in g:
                g[nid]["inputs"]["image"] = fname
        for name, text in (texts or {}).items():
            at = (s.get("text_inputs") or {}).get(str(name).lower())
            if at and str(at[0]) in g and isinstance(text, str):
                g[str(at[0])]["inputs"][at[1]] = text

        # 보조 텍스트 노드(Attention Couple Base/Left · in:<이름> 텍스트 입력 등)의 {prefix}·{suffix} 치환 — 메인 positive·negative 덮어쓰기 전에 적용
        prefix_val = _join_prompt_parts(preset.get("prefixPositive"), (style or {}).get("tags") if isinstance(style, dict) else None)
        suffix_val = _join_prompt_parts(preset.get("suffixPositive"))
        for node in g.values():
            inp = node.get("inputs")
            if not isinstance(inp, dict):
                continue
            for k, v in list(inp.items()):
                if isinstance(v, str) and ("{prefix}" in v or "{suffix}" in v):
                    inp[k] = substitute_prompt_placeholders(v, prefix_val, suffix_val)

        def put(slot: str, value: Any) -> None:
            at = s.get(slot)
            if at and value is not None and value != "":
                g[str(at[0])]["inputs"][at[1]] = value

        put("positive", positive)
        put("negative", negative)
        for at in s.get("seed") or []:
            g[str(at[0])]["inputs"][at[1]] = int(seed)
        put("checkpoint", (preset.get("checkpoint") or "").strip() or None)
        put("text_encoder", (preset.get("textEncoder") or "").strip() or None)
        put("vae", (preset.get("vae") or "").strip() or None)
        for slot, key in (("steps", "steps"), ("cfg", "cfg"), ("sampler", "sampler"), ("scheduler", "scheduler"), ("width", "width"), ("height", "height")):
            put(slot, preset.get(key))
        for dnid in s.get("detailers") or []:
            dinp = g.get(str(dnid), {}).get("inputs")
            if not isinstance(dinp, dict):
                continue
            for inp_name, key in (("steps", "steps"), ("cfg", "cfg"), ("sampler_name", "sampler"), ("scheduler", "scheduler")):
                val = preset.get(key)
                if inp_name in dinp and not is_link(dinp[inp_name]) and val is not None and val != "":
                    dinp[inp_name] = val
        cs = preset.get("clipSkip")
        if s.get("clip_skip") and isinstance(cs, (int, float)):
            put("clip_skip", -abs(int(cs)) if cs else -1)
        elif s.get("clip_skip") and "clipSkip" in preset and cs is None:
            # '사용 안 함'(null): 워크플로에 적힌 값(기본 -2)을 남기지 않는다 — -1(마지막 층 그대로)로 두면 아래에서 노드를 뺀다
            for at in s["clip_skip"] if isinstance(s["clip_skip"][0], list) else [s["clip_skip"]]:
                g[str(at[0])]["inputs"][at[1]] = -1
        # LoRA 사슬: 프리셋의 퀄리티 LoRA(기본 세기 1) 다음 캐릭터 LoRA(기본 0.8)
        chain = [l for l in loras if isinstance(l, dict) and str(l.get("name", "")).strip()]
        if chain and s.get("lora_model"):
            next_id = max([int(k) for k in g if k.isdigit()] + [0]) + 1
            m_tip = [str(s["lora_model"][0]), int(s["lora_model"][1])]
            c_tip = [str(s["lora_clip"][0]), int(s["lora_clip"][1])] if s.get("lora_clip") else None
            m_users = consumers(g, *m_tip)
            c_users = consumers(g, *c_tip) if c_tip else []
            model_only = g.get(str(s.get("model_loader")), {}).get("class_type") == "UNETLoader" or c_tip is None
            for l in chain:
                nid = str(next_id)
                next_id += 1
                st = float(l.get("strength", 1))
                if model_only:
                    g[nid] = {"class_type": "LoraLoaderModelOnly", "inputs": {"lora_name": l["name"].strip(), "strength_model": st, "model": m_tip}, "_meta": {"title": f"H-Canvas LoRA {l['name']}"}}
                    m_tip = [nid, 0]
                else:
                    cst = float(l.get("clipStrength", st))
                    g[nid] = {"class_type": "LoraLoader", "inputs": {"lora_name": l["name"].strip(), "strength_model": st, "strength_clip": cst, "model": m_tip, "clip": c_tip}, "_meta": {"title": f"H-Canvas LoRA {l['name']}"}}
                    m_tip, c_tip = [nid, 0], [nid, 1]
            for c, name in m_users:
                g[c]["inputs"][name] = m_tip
            if not model_only:
                for c, name in c_users:
                    g[c]["inputs"][name] = c_tip
        if preset.get("modelType") == "anima":
            use_checkpoint_parts(g, s, preset)
            apply_nag_values(g, preset)
        bypass_last_layer(g)
        return g


def use_checkpoint_parts(g: Graph, s: dict, preset: dict) -> None:
    """Anima를 체크포인트로 불러오면 텍스트 인코더·VAE는 체크포인트에 든 것을 쓴다 — 프리셋 칸을 채웠을 때만 따로 불러온다(원작과 같다).
    2026-11-12: 기본 Anima 워크플로는 텍스트 인코더·VAE 로더가 늘 들어 있어, 칸을 비워도 빠지지 않고 자리표시 이름(text_encoder.safetensors)으로 불러왔다."""
    loader = g.get(str(s.get("model_loader")), {})
    if "ckpt_name" not in loader.get("inputs", {}):
        return  # 디퓨전 모델(UNETLoader)에는 텍스트 인코더·VAE가 없다 — 둘 다 따로 불러와야 한다
    for slot, key, out in (("text_encoder", "textEncoder", 1), ("vae", "vae", 2)):
        at = s.get(slot)
        if not at or (preset.get(key) or "").strip():
            continue
        nid = str(at[0])
        for c, name in consumers(g, nid, 0):
            g[c]["inputs"][name] = [str(s["model_loader"]), out]
        g.pop(nid, None)


NAG_FIELDS = (("nagScale", "scale", False), ("nagTau", "tau", False), ("nagAlpha", "alpha", True), ("nagStart", "start_percent", True), ("nagEnd", "end_percent", True))


def apply_nag_values(g: Graph, preset: dict) -> None:
    """프리셋에 적은 NAG 값(nagScale·nagTau·nagAlpha·nagStart·nagEnd)을 Anima NAG 노드에 넣는다 — 비운 칸은 워크플로의 값 (2026-12-21 사용자 요청).
    alpha·시작·끝은 0~1, scale·tau는 0 이상으로 자른다. 노드 입력이 연결(링크)이면 건드리지 않는다."""
    vals: dict[str, float] = {}
    for key, inp, unit in NAG_FIELDS:
        v = preset.get(key)
        if isinstance(v, bool) or v is None or v == "":
            continue
        try:
            x = float(v)
        except (TypeError, ValueError):
            continue
        if x != x or x in (float("inf"), float("-inf")):
            continue
        vals[inp] = min(1.0, max(0.0, x)) if unit else max(0.0, x)
    if not vals:
        return
    for n in g.values():
        if n.get("class_type") != "AnimaNormalizedAttentionGuidance":
            continue
        inp = n.get("inputs")
        if not isinstance(inp, dict):
            continue
        for k, x in vals.items():
            if k in inp and not is_link(inp[k]):
                inp[k] = x


def bypass_last_layer(g: Graph) -> None:
    """CLIPSetLastLayer가 -1(마지막 층 그대로 = Clip Skip 없음)이면 그 노드를 빼고 앞뒤를 바로 잇는다.
    2026-11-11 확인: ComfyUI 0.22 + Illustrious(WAI v170)에서 stop_at_clip_layer -1을 직접 넣으면 시드와 상관없이 새까만 그림이 나오고,
    노드를 빼면(뜻은 같다) 정상이다. 사용자 워크플로에 -1이 적혀 있어도 같이 처리한다."""
    for nid in [k for k, n in g.items() if n.get("class_type") == "CLIPSetLastLayer"]:
        inp = g[nid].get("inputs", {})
        src = inp.get("clip")
        if inp.get("stop_at_clip_layer") != -1 or not is_link(src):
            continue
        for c, name in consumers(g, nid, 0):
            g[c]["inputs"][name] = src
        del g[nid]


def workflow_from_data(name: str, data: Any, mapping: dict | None = None, object_info: Callable[[], dict] | None = None) -> Workflow:
    """게임이 요청에 실어 보낸 워크플로 (API 형식, 또는 ComfyUI가 켜져 있으면 일반 저장 형식) — 2026-11-17 장면별 워크플로"""
    if isinstance(data, dict) and "nodes" in data and "links" in data:
        if object_info is None:
            raise WorkflowError("일반 저장 형식이다 — ComfyUI가 켜져 있어야 읽을 수 있다 (또는 API 형식으로 내보낸다)")
        g = ui_to_api(data, object_info())
    else:
        if isinstance(data, dict) and "prompt" in data and isinstance(data["prompt"], dict):
            data = data["prompt"]
        if not isinstance(data, dict) or not all(isinstance(v, dict) and "class_type" in v for v in data.values()):
            raise WorkflowError(f"워크플로 '{name}'가 ComfyUI 워크플로 JSON이 아니다 (API 형식: {{ 노드 ID: {{ class_type, inputs }} }})")
        g = {str(k): v for k, v in data.items()}
    return Workflow(name, g, resolve_slots(g, mapping), "game:" + name)


def load_workflow(path: str, object_info: Callable[[], dict] | None = None) -> Workflow:
    name = os.path.splitext(os.path.basename(path))[0]
    g = load_graph(path, object_info)
    mpath = os.path.join(os.path.dirname(path), name + ".map.json")
    mapping = None
    if os.path.exists(mpath):
        with open(mpath, encoding="utf-8") as f:
            mapping = json.load(f)
    return Workflow(name, g, resolve_slots(g, mapping), path)


def list_workflows(folder: str) -> list[str]:
    if not os.path.isdir(folder):
        return []
    return sorted(f[:-5] for f in os.listdir(folder) if f.endswith(".json") and not f.endswith(".map.json"))


def default_workflow(preset: dict) -> str:
    """프리셋이 워크플로를 정하지 않았으면 모델 계열로 (원작 기본 프리셋과 같은 그래프)"""
    if preset.get("modelType") == "workflow" or preset.get("workflow"):
        if not preset.get("workflow"):
            raise WorkflowError("Custom 프리셋에 워크플로 이름이 없다")
        return str(preset["workflow"])
    if preset.get("modelType") == "anima":
        base = "anima-diffusion" if preset.get("animaLoader") == "diffusion" else "anima"
        nag = preset.get("nag", True) and float(preset.get("cfg", 5)) <= 1  # CFG 1 이하면 NAG (게임 화면의 기본 Anima 그래프와 같다)
        return base + ("-nag" if nag else "")
    return "illustrious"
