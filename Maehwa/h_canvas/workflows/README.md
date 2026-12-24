# H-Canvas 워크플로 안내 (사람과 AI용)

이 폴더의 `*.json`은 H-Canvas의 기본 워크플로(illustrious · anima …)이고, **사용자 워크플로는 `custom/`**에 넣습니다(게임의 Custom 프리셋이 고른다). H-Canvas은 파일을 **그대로** 읽고, 값을 넣을 자리를 스스로 찾습니다.
자동으로 못 찾으면 옆에 **자리 표** `<같은 이름>.map.json`을 둡니다. 원본 JSON은 고치지 않아도 됩니다.

## 1. 형식

- **API 형식** (권장, ComfyUI의 Export (API)): `{ "노드 ID": { "class_type": "...", "inputs": { ... } } }`. 링크는 `["노드 ID", 출력 번호]`.
- **일반 저장 형식** (`nodes`·`links`가 있는 것): ComfyUI가 켜져 있어야 읽습니다(노드 정보로 위젯 이름을 맞춘다). 꺼진(mute·bypass) 노드가 있으면 API 형식으로 내보냅니다.

## 2. 자리 (H-Canvas이 값을 넣는 곳)

| 자리 | 넣는 값 | 자동으로 찾는 법 |
|---|---|---|
| `positive` | 긍정 프롬프트 | 샘플러(입력에 `steps`와 `seed`·`noise_seed`가 있는 노드, 빈 latent에서 시작하는 첫 것)의 `positive`를 거슬러 올라가 닿는, `clip` 입력이 있는 노드의 글 입력(`text`·`string`·`value`·`text_g`) |
| `negative` | 부정 프롬프트 | 같은 방법으로 `negative` |
| `seed` | 시드 (목록) | 샘플러의 `seed`·`noise_seed`(링크면 그 원본 노드의 값), class 이름에 seed가 들어간 노드의 `value` |
| `steps` `cfg` `sampler` `scheduler` | 프리셋 값 | 샘플러의 `steps`·`cfg`·`sampler_name`·`scheduler` |
| `width` `height` | 크기 | 샘플러의 `latent_image`로 이어진 노드의 `width`·`height` |
| `checkpoint` | 모델 파일 | 거슬러 올라가 닿는 `ckpt_name` 또는 `unet_name` |
| `text_encoder` | 텍스트 인코더 | `clip_name` (CLIPLoader) |
| `vae` | VAE | `vae_name` (VAELoader) |
| `clip_skip` | Clip Skip | `CLIPSetLastLayer`의 `stop_at_clip_layer` |
| `lora_model` | LoRA 사슬을 끼울 모델 출력 | 모델 로더의 출력 0, 이미 LoRA가 이어져 있으면 그 사슬의 끝 |
| `lora_clip` | LoRA 사슬을 끼울 CLIP 출력 | Clip Skip > CLIPLoader > 체크포인트의 출력 1, 그 뒤 이미 있는 LoRA의 CLIP 출력 |
| `output` | 결과 그림 노드 | 샘플러 뒤에 닿는 `PreviewImage`·`SaveImage`·`SaveAnimatedWEBP` |

- 필수: `positive` `negative` `seed` `output`. 나머지는 없으면 그 값을 넣지 않습니다(워크플로에 적힌 값 그대로).
- 프리셋 값(모델·Steps·CFG·샘플러·크기·Clip Skip)은 프리셋에 적혀 있을 때만 넣습니다. 비워 두면 워크플로의 값을 씁니다.
- LoRA: 프리셋의 퀄리티 LoRA(기본 세기 1) 다음 캐릭터 LoRA(기본 0.8)를 `lora_model`·`lora_clip` 뒤에 `LoraLoader`로 이어 붙이고, 원래 그 출력을 쓰던 노드들은 사슬 끝을 쓰게 바꿉니다. 모델 로더가 `UNETLoader`이거나 `lora_clip`이 없으면 `LoraLoaderModelOnly`.

## 3. 자리 표 (`<이름>.map.json`)

자동으로 찾은 자리를 바꾸거나 못 찾은 자리를 적습니다. 적은 것이 먼저입니다.

```json
{
  "positive": ["12", "text"],
  "negative": ["13", "text"],
  "seed": [["3", "seed"], ["40", "noise_seed"]],
  "steps": ["3", "steps"],
  "width": ["5", "width"],
  "height": ["5", "height"],
  "checkpoint": ["4", "ckpt_name"],
  "lora_model": ["4", 0],
  "lora_clip": ["10", 0],
  "output": "9"
}
```

- 값 자리: `["노드 ID", "입력 이름"]` — 그 노드의 그 입력에 값을 넣는다.
- `seed`: 여러 곳에 같은 시드를 넣을 수 있어 목록 (`["3", "seed"]` 하나만 적어도 된다).
- `lora_model`·`lora_clip`: `["노드 ID", 출력 번호]` — LoRA 사슬을 그 출력 뒤에 끼운다.
- `output`: 결과 그림 노드의 ID.
- `inputs`: 그림 입력 자리 `{ "이름": "노드 ID" }` (LoadImage 계열 노드 — 예: `{ "image": "20", "mask": "21" }`). 노드 제목을 `in:<이름>`으로 두면 적지 않아도 찾는다. 게임이 그 이름으로 그림을 보내면 그 노드의 `image`에 넣는다.

## 4. AI에게 맡길 때 (사용자 워크플로를 H-Canvas에 붙이기)

1. 사용자의 JSON을 `workflows/custom/<이름>.json`으로 둔다. 원본은 고치지 않는다.
2. `python h_canvas.py --check workflows/custom/<이름>.json`으로 찾은 자리를 본다.
3. 빠지거나 틀린 자리만 `workflows/custom/<이름>.map.json`에 적는다 (위 형식). 프롬프트는 사람이 쓰는 글 상자, 시드는 실제로 쓰이는 샘플러의 시드, 출력은 마지막 결과 그림.
   - 하이레즈 픽스·리파이너처럼 샘플러가 둘이면 두 샘플러의 시드를 모두 `seed`에 적는다.
   - 프롬프트를 이어 붙이는 노드가 있으면, 사람이 글을 쓰는 첫 노드를 `positive`로.
4. 다시 `--check`로 확인한다. ComfyUI가 켜져 있으면 `--comfy http://127.0.0.1:8188`을 붙여 없는 노드도 본다.
5. 게임의 이미지 생성 설정 → 프리셋 추가 → 모델 유형 Custom → 워크플로 칸에서 `<이름>`.
