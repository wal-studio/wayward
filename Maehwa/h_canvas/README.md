# H-Canvas — H-Engine 그림 생성 서버

게임의 장면 그림을 ComfyUI 또는 NovelAI로 그려 이 폴더에 저장하고, 같은 장면이 다시 나오면 저장한 그림을 씁니다.
게임은 "이 장면의 그림"(프롬프트와 프리셋)만 보내고, 나머지는 H-Canvas이 맡습니다.

## 켜기

- `start.cmd`를 더블클릭합니다. 창을 닫으면 꺼집니다. 게임 배포판에서는 `index.html` 옆에 있습니다(이 폴더 안에는 없습니다).
- 파이썬은 게임 배포판에 기본으로 들어 있습니다(`python\` — 공식 임베디드 파이썬 3.13.1, 64비트, 설치 없음). 순서대로 찾습니다.
  1. 이 폴더의 `python\python.exe`
  2. `py -3` (파이썬 설치기에 딸린 실행기)
  3. `python`
  4. 셋 다 없으면 `start.cmd`가 python.org에서 임베디드 파이썬을 받을지 묻습니다.
- 게임은 켜 주지 않습니다. H-Canvas를 켜 둔 채 `index.html`을 직접 엽니다.
- 기본 주소는 `http://127.0.0.1:8288`입니다. 바꾸면(`--port`) 게임의 이미지 생성 설정 → 'H-Canvas 주소'에도 적습니다.
- 스튜디오가 띄우는 H-Canvas는 `http://127.0.0.1:8388`을 씁니다(스튜디오에서 연 게임은 이 주소를 저절로 받습니다). 그래서 스튜디오를 켠 채로 배포판의 start.cmd(8288)를 켜서 배포판을 시험할 수 있습니다.
- 외부 패키지는 쓰지 않습니다(pip 설치 없음).
- 게임 배포판에서는 소리 폴더(`assetssounds`)도 읽어 목록(`player-list.js`)을 적습니다. 플레이어가 넣은 음원을 게임이 씁니다(새로고침).
- 게임 배포판에 `mods` 폴더가 있으면 모드 묶음(`*.js`)을 읽어 모드 목록(`mods/mods.js`)도 적습니다. 모드 파일을 넣거나 새 판으로 바꾼 뒤 게임을 새로고침하면 바로 켜집니다. 같은 모드의 파일이 여럿이면 버전이 높은 것만 적습니다.

## 폴더

```text
h_canvas/
├─ h_canvas.py, h_canvas_core/      서버 소스 (고쳐 써도 됩니다)
├─ workflows/               기본 워크플로 (illustrious · anima …, JSON)
│  └─ custom/               사용자 워크플로 — Custom 프리셋이 고른다
├─ images/                  그린 그림: images/{프리셋명}/{스타일명}/{캐릭터명}/{장면}-{해시}.webp (Pillow를 불러오지 못하면 .png)
│                           인물이 없는 그림은 캐릭터명 대신 '배경'
│                           고친 프롬프트는 그림 옆의 {이름}.prompt.json
├─ logs/                    ComfyUI 요청 기록: comfy-YYYY-MM-DD.jsonl
├─ .state/                  NovelAI 토큰 (브라우저에는 두지 않습니다)
├─ vendor/                  Pillow (그림을 webp로 저장 — 엔진이 풀어 둡니다, 파이썬 3.13 · 64비트용)
└─ start.cmd               (엔진 저장소에만. 게임 배포판에서는 index.html 옆)
```

## ComfyUI 요청 기록

ComfyUI로 그림을 요청할 때마다 두 곳에 남깁니다. 그림이 이상하게 나오면 여기서 실제로 보낸 값을 확인합니다.

- **H-Canvas 창**: 그림 경로, 워크플로, 모델, 시드·Steps·CFG·샘플러·크기·Clip Skip, LoRA, 프롬프트(+)와 네거티브(-), 걸린 시간이나 오류.
- **`logs/comfy-YYYY-MM-DD.jsonl`**: 요청마다 한 줄(JSON). 위 값(`values`)과 ComfyUI에 보낸 그래프 전체(`graph`), `seconds`, `error`. AI에게 보여 주면 됩니다.
- 값은 실제로 보낸 그래프에서 읽습니다(Custom 워크플로처럼 워크플로에 적힌 값도 그대로). 스튜디오가 켠 H-Canvas는 창이 없어서 파일에만 남습니다(`<게임>/.h_canvas/logs/`).

## 내 ComfyUI 워크플로 쓰기

1. ComfyUI에서 워크플로를 엽니다. **API 형식으로 내보내기(Export (API))**를 권합니다. 일반 저장(Save)도 ComfyUI가 켜져 있으면 읽습니다.
2. JSON 파일을 `workflows/custom/`에 넣습니다 (예: `workflows/custom/my-flow.json`).
3. 게임의 이미지 생성 설정 → 프리셋 추가 → 모델 유형 **Custom** → **워크플로** 칸에서 `my-flow`를 고릅니다(목록 불러오기). 모델·Steps·CFG·크기는 워크플로의 값을 그대로 씁니다.
4. H-Canvas이 프롬프트·시드·크기·모델·LoRA를 넣을 자리를 스스로 찾습니다. 찾은 결과는 아래 명령으로 봅니다.

```text
python h_canvas.py --check workflows\custom\my-flow.json
python h_canvas.py --check workflows\custom\my-flow.json --comfy http://127.0.0.1:8188   (일반 저장 형식, 없는 노드 확인)
```

자동으로 못 찾거나 틀리게 찾았으면 같은 이름의 **자리 표** `workflows/custom/my-flow.map.json`을 둡니다. 쓰는 법은 `workflows/README.md`(AI에게 보여 주면 됩니다).

기본 워크플로(`illustrious`, `anima`, `anima-diffusion`, `-nag` 판)도 같은 형식이라 ComfyUI에서 열어 고칠 수 있습니다.
같은 이름의 파일을 데이터 폴더의 `workflows/`에 두면 기본 대신 그것을 씁니다.

## 그림 입력과 게임의 워크플로

- 워크플로의 LoadImage·LoadImageMask 노드 제목을 `in:<이름>`으로 바꾸면 그림 입력 자리가 됩니다 (예: `in:image`, `in:mask`, `in:pose`, `in:depth`). 자리 표(`.map.json`)의 `"inputs": { "mask": "12" }`로 노드를 직접 정할 수도 있습니다.
- 게임이 그림을 보내면 H-Canvas가 ComfyUI의 input 폴더에 `hcanvas_<내용 해시>.<확장자>`로 올리고 그 노드에 넣습니다. 그림을 보내지 않으면 워크플로에 적힌 그림 그대로입니다.
- 게임이 장면마다 자기 워크플로를 실어 보낼 수 있습니다(`/generate`의 `gameWorkflow: { name, graph, map? }`). 이때는 프리셋의 워크플로 대신 그것을 씁니다. 체크포인트·크기·Steps 같은 프리셋 값은 그 워크플로의 자리에 넣습니다.

## 게임 LoRA 받기

- 게임이 `game.yaml`의 `images.prompts`에 적은 묶음 가운데 지금 프리셋 종류의 칸에 LoRA가 있는 것(받을 곳 — Civitai 모델 버전 ID 또는 주소, sha256, 받기 전에 대신 쓸 프롬프트 fallback)을 그림 요청의 `gameLoras: { game, list }`로 받습니다. 묶음의 종류 고르기는 게임 화면이 합니다.
- **그릴 때는 받지 않습니다.** 요청의 LoRA 이름이 그 ID이면 ComfyUI 목록의 `hengine/<게임>/<file>`로 바꾸고, 없으면 그 LoRA를 빼고 fallback 프롬프트를 붙여 그립니다(창에 한 줄).
- **받기**: 게임의 '이미지 생성 설정'에서 '다운로드 시작'(`POST /loras/download`) — 빠진 것을 뒤에서 받아 ComfyUI의 loras 폴더에 넣습니다. 진행은 `GET /loras/progress`.
- ComfyUI loras 폴더: ComfyUI가 알려 주는 폴더(`/internal/folder_paths`) 중 이 컴퓨터에 있는 것 → 설정의 ComfyUI 폴더. 둘 다 없으면 받을 곳과 넣을 곳을 오류로 알립니다.
- sha256이 다르면 받은 파일을 버리고 오류. Civitai가 막으면(401·403) Civitai API 키를 넣으라고 알립니다.
- 설정(ComfyUI 폴더·Civitai 키)은 데이터 폴더의 `.state/loras.json`. 게임의 '이미지 생성 설정'에서 정합니다(게임 LoRA가 있는 게임만 보입니다).

## 주소 (게임 화면이 부르는 것)

| 주소 | 하는 일 |
|---|---|
| `GET /ping` | H-Canvas인지, 판, 워크플로 목록, 대기열 |
| `POST /generate` | 그림을 요청 → `done`(이미 있음)·`queued`·`running`·`error`. 덧붙여 `gameWorkflow`(게임의 워크플로)·`inputs`(`{ 이름: { data: base64, ext } }`)·`gameLoras`(게임 LoRA의 받을 곳) |
| `GET /status?path=` | 그 그림의 상태 |
| `GET /images/<경로>` | 그림 파일 |
| `POST /check` | ComfyUI 판, 워크플로에서 찾은 자리, ComfyUI에 없는 노드 |
| `GET /models?comfyUrl=&kind=` | ComfyUI 모델 목록 |
| `GET /workflows` | 워크플로마다 찾은 자리(또는 오류) |
| `POST /queue/clear` | 기다리는 그림을 버림 |
| `POST /shutdown` | H-Canvas을 끈다 |
| `GET /loras/settings?comfyUrl=` · `POST /loras/settings` | 게임 LoRA 받기 설정 — ComfyUI 폴더, Civitai 키(있나), 찾은 loras 폴더 |
| `POST /loras/check` | 빠진 게임 LoRA · Civitai 키가 있나 · Civitai가 막은 LoRA (게임 화면의 설치 여부·시작 경고) |
| `POST /loras/download` · `GET /loras/progress` | 다운로드 시작(빠진 게임 LoRA를 뒤에서 받는다) · 진행 |
| `/nai/status` · `/nai/token` · `/nai/quota` · `/nai/generate` | NovelAI |

다른 사이트의 페이지는 쓸 수 없습니다(이 컴퓨터의 주소와 파일로 연 게임만).

## 시험 (엔진 저장소에서)

```text
py -3 -m unittest discover -s h_canvas/tests
```
