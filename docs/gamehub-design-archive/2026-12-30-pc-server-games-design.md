> **HISTORICAL BACKUP — DO NOT USE AS A DESIGN OR IMPLEMENTATION REFERENCE.**
> This is an unmodified snapshot of the prior GameHub design, copied for archival preservation only. Do not consult, cite, derive requirements from, or implement this document unless the user explicitly instructs you to reference this archive.
> The active design is maintained separately in the PC/Android development repositories.

---

# PC Server Games — 기존 Remote Host 공유형 설계

- 저장소: wal-studio/NO-EXTRA-BRANCHES-PC-DEV
- 구현 기준: PC main 004ed7390d0c67daca352e827be750d5c09dead1
- 대상: work
- Android 대응 문서: docs/superpowers/specs/2026-12-30-android-gamehub-clean-main-design.md

## 1. 최종 결정

PC GameHub 전용 프로젝트·EXE·별도 상주 프로세스를 만들지 않는다. PC GameHub UI와 게임별 등록/실행 설정은 기존 PC Manager 안에서 관리한다. **원본 게임 서버의 실행·중지는 PC 런처가 소유**하고, 기존 PC Host/Tailscale sidecar는 Android와 PC 런처/실행 중인 게임 서버 사이의 기존 Serve 연결만 중개한다. Host는 게임 프로세스를 직접 소유하지 않는다.

이전 설계의 다음 항목은 구현 기준에서 폐기한다.

- src/Wayward.PcGameHub 신규 WPF 프로젝트 및 별도 EXE
- PC GameHub 전용 HTTP 서버, Named Pipe, IPC, 프로세스 수명주기
- GameHub용 별도 Tailscale node/Serve process 및 게임별 외부 URL
- Manager와 GameHub 사이의 ImageGen ensure/retry IPC

현재 Host의 단일 동적 포트와 이미 붙어 있는 Tailscale sidecar 및 기존 Serve URL을 그대로 쓴다. PC 런처가 게임 폴더에서 원본 서버를 실행하고, Host는 Android에서 들어온 GameHub 게임 접속을 해당 PC 런처가 연 게임 서버로 중개한다. Host는 GameHub의 이미지 생성 요청을 받거나 변환하지 않는다.

**이미지 생성은 GameHub 범위 밖이다.** PC ImageGen 8189와 ComfyUI 8188은 기존 PC 환경에서 이미 실행·구성되어 있고, 각 게임이 기존 설정과 동작에 따라 직접 사용한다. PC 런처, PC Host의 GameHub 경로 및 Android GameHub는 이 이미지 생성 요청·응답에 관여하지 않는다. 이미지 생성 프록시, 브리지, API 변환, 자산 주입, 시작/중지/상태 관리 또는 게임별 이미지 규칙을 GameHub에 추가하지 않는다.

기존 PC Host의 공식 Remote Host/ImageGen/Comfy 기능과 route는 GameHub와 별개의 기존 기능으로 그대로 보존한다. 이번 GameHub 설계에서 호출하거나 수정하지 않는다.

## 2. main에서 확인한 실제 연결 지점

| 기존 파일 | 확인된 책임 | 이번 변경 |
|---|---|---|
| src/Wayward.RemoteHost.Server/Program.cs | 기존 Host의 단일 동적 포트(49152–49215), Kestrel loopback, TailscaleSidecarProcess 및 기존 API | 기존 Serve relay 경로만 재사용. 게임 프로세스 실행이나 GameHub 이미지 생성 연동은 추가하지 않음 |
| src/Wayward.RemoteHost.Core/Files/FileWorkspace.cs | 기존 드라이브 rootId, ListPage, OpenGameRead 및 폴더 탐색 | 변경하지 않음. 기존 Android 폴더 탐색 계약만 재사용 |
| src/Wayward.RemoteHost.Server/ImageGenGateway.cs | Host가 기존 127.0.0.1:8189 ImageGen과 Comfy 127.0.0.1:8188에 연결 | 수정하지 않음 |
| src/Wayward.RemoteHost.Server/ComfyPassthroughGateway.cs | 기존 Comfy 요청 전달 | 수정하지 않음 |
| tools/wal-tsnet/main.go | 원격 요청에서 /_manager 경로만 차단한 뒤 나머지를 기존 Host로 전달 | 변경하지 않음. /v1/gamehub는 기존 전달 경로를 사용 |
| src/Wayward.RemoteHost.Desktop/MainWindow.xaml.cs | _currentHostStatus 및 RemoteHost ManagedServiceStatus.Endpoint/Port 보유 | 기존 Host Endpoint를 GameHub UI에 전달 |
| src/Wayward.RemoteHost.Desktop/MainWindow.xaml | 기존 Manager UI와 디자인 리소스 | Host 화면에 GameHub 열기 진입점 하나 추가 |

특히 Program.cs에는 이미 UseWebSockets(), /v1/files/roots, /v1/files/list-page, /v1/game/{rootId}/{**relativePath}, /v1/imagegen 및 /v1/game-image-api 처리가 존재한다. 기존 파일 탐색/공식 기능은 그대로 둔다. GameHub 경로에서 Host는 Tailscale Serve relay만 담당하며 게임 실행·목록 소유·이미지 생성 처리를 하지 않는다.

## 3. 최종 통신 구조

~~~text
Android GameHubActivity
        │
        ▼
기존 Android TailscaleBridge
        │
        ▼
기존 PC Tailscale sidecar / Tailscale Serve
        │
        ▼
기존 PC Host — GameHub 통신 relay
        │  (원본 게임 요청을 변경하지 않고 전달)
        ▼
PC 런처가 실행한 원본 게임 서버
        │
        └── 게임 자체가 별도 ImageServer를 요구할 때만
            PC 런처가 실행한 해당 게임의 원본 ImageServer

PC ImageGen :8189 ─────┐
                       ├── 기존 PC 환경에서 독립 실행·구성
ComfyUI :8188 ─────────┘
       ↑
       └── 각 게임이 기존 설정으로 직접 사용
           (GameHub / PC Host relay 경유 없음)
~~~

- PC 런처가 원본 게임 서버 및 게임에 실제로 필요한 별도 원본 ImageServer를 실행한다.
- PC Host의 GameHub 경로는 기존 Tailscale Serve 연결을 중개한다. 게임 프로세스를 실행하거나 소유하지 않는다.
- 게임 HTTP/WebSocket 요청은 원본 게임 서버가 처리하도록 전달한다. GameHub가 이미지 요청을 식별하거나 별도 이미지 API로 보내지 않는다.
- PC ImageGen 8189와 ComfyUI 8188은 기존 독립 구성이다. 각 게임이 기존 설정으로 직접 사용하며 GameHub 통신의 경유 지점이 아니다.
- Android에는 게임 서버 포트나 PC 이미지 서버 포트를 별도로 공개하지 않는다. Android GameHub는 기존 Host를 통해 게임 접속만 한다.
- PC 브라우저를 자동으로 열지 않는다. 실제 게임 화면은 Android GameHub가 표시한다.

## 4. 게임 등록과 데이터 모델

PC UI와 Android UI 모두 같은 등록 API를 호출한다. 동일 게임의 키는 정규화한 rootId + folderPath다. 중복 등록은 새 레코드를 만들지 않고 기존 레코드를 갱신한다.

등록 요청:

~~~json
{
  "rootId": "기존 /v1/files/roots에서 받은 값",
  "folderPath": "게임 폴더의 드라이브 기준 상대 경로",
  "entryHtml": "index.html"
}
~~~

PC 런처의 GameHub 관리가 선택된 rootId/folderPath와 entryHtml을 등록하고 gameId를 부여한다. 등록 데이터에는 절대 경로를 넣지 않고 rootId와 상대 경로만 저장한다. 기존 Host의 /v1/files/*는 기존 폴더 탐색 기능으로만 재사용한다.

게임 레코드:

~~~json
{
  "id": "stable-guid",
  "displayName": "선택 폴더명",
  "rootId": "existing-root-id",
  "folderPath": "folder/relative/path",
  "entryHtml": "index.html",
  "kind": "staticHtml",
  "serverEntryRelativePath": null,
  "serverPort": null,
  "launchArguments": [],
  "confirmedNoBrowserArguments": [],
  "packageMode": "separateServer",
  "imageServerEntryRelativePath": null,
  "imageServerPort": null,
  "imageServerEvidenceFile": null,
  "imageServerListenLine": null,
  "imageServerLaunchChain": []
}
~~~

필드 규칙:

- displayName은 HTML 파일명이 아니라 선택한 폴더명이다.
- staticHtml은 HTML 파일만 있는 폴더도 등록 가능한 모드다. PC 런처가 해당 폴더의 HTML/CSS/JS/assets를 제공할 game content server를 연다. Host가 FileWorkspace로 게임 파일을 직접 제공하지 않는다.
- nativeServer는 PC UI에서 실제 본체 서버 실행 파일과 loopback listen 포트를 지정한 게임이다.
- BAT/CMD는 기존 스크립트를 변환하거나 수정하지 않는다. 인수를 원본 스크립트에 전달했는데 실제 서버 EXE로 전달되지 않는 게임은 실제 서버 EXE를 진입점으로 선택한다.
- 원본 실행 진입점이 desktop browser를 여는 유형이면 PC 브라우저 자동 실행을 반드시 막는다. `--no-browser`는 해당 원본 실행 파일이 실제 지원하는 것이 확인된 경우에만 전달하며, 임의로 지원 여부를 가정하지 않는다. 다른 원본 설정으로 browser 실행을 끌 수 있으면 그 설정을 사용한다. 둘 다 불가능하면 browser를 열지 않는 server-only entrypoint를 선택하고, 그런 entrypoint도 확인되지 않으면 `needsConfiguration`으로 둔다.
- `imageServerEntryRelativePath`와 `imageServerPort`는 선택한 게임 폴더 안에서 해당 게임이 직접 사용하는 별도 ImageServer가 확인된 경우에만 저장한다. 포트 8189는 기존 PC 공용 ImageGen이므로 GameHub의 ImageServer 실행·종료 대상이 아니다.
- **등록 시 PC 런처는 선택된 게임 폴더만 대상으로 제한된 정적 소스 분석을 수행한다.** HTML entry와 그 참조 스크립트, 게임 폴더 내 실행 스크립트(.bat/.cmd/.ps1), package/launch manifest 및 관련 소스(.js/.mjs/.cjs/.ts/.py/.go/.cs 등), 설정(.json/.yaml/.yml/.toml/.ini/.cfg)을 확인한다. `.git`, `node_modules`, `vendor`, `bin/obj`, `build/dist`, cache/temp, archive, binary 및 대형 asset 디렉터리는 제외한다. 등록 폴더 바깥, 다른 게임 폴더, 전체 PC를 탐색하지 않는다.
- 분석은 실행 스크립트의 호출 관계와 소스의 실제 listener 생성/바인딩(예: HTTP server listen/bind, app/server run, listener start), 관련 포트 상수·환경변수·설정값을 서로 연결한다. 별도 ImageServer 후보는 **게임 본체 서버와 다른 프로세스 진입점 또는 명시적인 독립 listener**가 확인되고, 그 실행 체인이 등록 폴더 안에서 추적되며, 사용 포트가 8189가 아닌 경우에만 확정한다. 단순 문자열/문서에 적힌 포트 숫자만으로 ImageServer라고 판단하지 않는다.
- 분석 결과에는 실행 진입점, 포트, 근거 파일 상대경로와 listener가 선언된 줄 번호, 시작 스크립트 연결 경로만 기록한다. 소스 파일을 실행·수정하거나 역컴파일하지 않는다. 별도 분석 엔진, 포트 전수 탐색, PID/프로세스 계보 추적은 추가하지 않는다.
- 포트가 환경변수/설정값에 의해 결정되면 해당 게임의 원본 설정값 또는 기본값을 따라간다. 값이나 실행 체인이 하나로 확정되지 않으면 자동 실행하지 않고 `needsConfiguration`으로 표시하여 PC 설정 화면에서 진입점/포트만 지정하게 한다. 추측한 포트나 진입점을 실행하지 않는다.
- `packageMode`는 `separateServer` 또는 `allInOneWebGame`이다. 올인원형은 원본 패키지의 지정 entrypoint가 게임 서버와 필요한 내부 ImageServer/listener를 함께 시작하는 실행 구조가 소스·manifest·시작 스크립트에서 확인된 경우다. 실제 패키지 entrypoint를 그대로 실행하고 PC 브라우저 실행만 차단한다. 지원이 확인된 no-browser 인수 또는 원본 설정만 사용하며 임의의 인수를 발명하지 않는다. 원본 방식으로 브라우저 실행을 끌 수 없으면 브라우저를 열어 대체 실행하지 않고 `needsConfiguration`으로 둔다.
- HTML 단독 게임 및 기존 PC ImageGen 8189를 사용하는 게임은 게임 본체 서버만 GameHub에서 관리한다. 8189는 표시/상태상 공용 외부 의존성으로 구분하고 실행·종료하지 않는다.
- 별도 ImageServer는 PC 런처가 확인한 원본 진입점만 실행한다. 동일 PID 입증, 전체 프로세스 계보 스캔, 폴더 전체 해시, 범용 소스 분석 엔진은 추가하지 않는다.

Android 등록 요청은 HTML 시작 파일까지 선택해 보낸다. 정적 HTML은 바로 실행 가능하고, nativeServer 설정이 필요한 항목은 PC 카드에 '실행 설정 필요' 상태로 나타난다. Android가 실행 파일·포트·실행 인수를 추측해 서버를 시작하지 않는다.

## 5. Host API 계약

Android가 사용하는 기존 Host base URL 아래에 GameHub 경로를 둔다. 이 경로는 Tailscale Serve relay의 진입점이다. 등록 데이터·실행 상태·Process handle의 소유자는 PC 런처이며, Host는 이를 저장하거나 게임 프로세스를 실행하지 않는다. Host는 GameHub 제어 요청과 SSE 및 게임 content 요청을 PC 런처 쪽으로 중개한다.

| Method | Route | 용도 |
|---|---|---|
| GET | /v1/gamehub/games | 등록 목록 및 현재 실행 상태 |
| POST | /v1/gamehub/games | PC 폴더 등록 또는 동일 폴더 갱신 |
| PUT | /v1/gamehub/games/{gameId} | PC UI에서 native 실행 파일·포트·인수·ImageServer 설정 저장 |
| POST | /v1/gamehub/games/{gameId}/start | PC 런처에 해당 게임의 원본 서버 시작을 요청하고 content URL 반환 |
| POST | /v1/gamehub/games/{gameId}/stop | PC 런처가 직접 시작한 해당 게임 프로세스만 중지하도록 요청 |
| DELETE | /v1/gamehub/games/{gameId} | 등록 항목 삭제. 실행 중이면 먼저 해당 게임만 중지 |
| GET/HEAD/기타 지원 메서드 | /v1/gamehub/games/{gameId}/content/{**path} | Tailscale Serve 경로를 통해 PC 런처가 연 원본 게임 서버로 전달 |
| GET | /v1/gamehub/events | 전체 게임 목록/상태 SSE 구독 |
| 기존 GET/POST 등 | /v1/imagegen/* | GameHub와 무관한 기존 Host ImageGen 및 Comfy 경로. 기존 호출자용으로 그대로 유지 |

GameHubGameDto/SSE snapshot에는 `packageMode`, `gameServerState`, `imageServerState`, `imageServerPort`와 소스 분석 근거를 포함한다. `gameServerState`는 `stopped/starting/running/failed`, `imageServerState`는 `notRequired/notManagedShared8189/stopped/starting/running/failed`를 사용한다. 8189는 `imageServerState=notManagedShared8189`로 표시하고 실행/종료 제어를 하지 않는다. 별도 ImageServer 포트는 독립 상태로 보고한다.

POST /v1/gamehub/games/{gameId}/start 응답은 { gameId, state, contentUrl, gameServerState, imageServerState }를 반환한다. contentUrl은 /v1/gamehub/games/{gameId}/content/{entryHtml} 형태의 기존 Host Tailscale Serve origin 상대 경로다. 실제 게임 본문은 PC 런처가 실행한 원본 게임 서버가 제공한다. HTML 단독 폴더도 PC 런처가 연 game content server를 통해 제공한다. Host는 이 제어·상태 요청을 PC 런처로 relay하며 프로세스 실행이나 상태 판정은 하지 않는다.

Host relay는 원본 게임의 HTTP method, path/query, request body, end-to-end header 및 응답을 의미 변경 없이 전달한다. 게임 WebSocket도 같은 게임 세션의 원본 서버로 그대로 전달한다. 등록/실행 상태의 원장은 PC 런처가 소유한다. Host는 이미지 생성 URL·payload·응답을 감지하거나 별도 ImageGen/Comfy endpoint로 재라우팅하지 않는다.

## 6. 시작·중지 생명주기

게임별 상태는 registered, needsConfiguration, stopped, starting, running, failed 중 하나다.

시작:

1. PC 런처의 GameHub 실행 관리가 등록 설정과 제한된 폴더 분석 결과를 읽는다.
2. HTML 단독 게임은 PC 런처가 해당 폴더의 HTML/CSS/JS/assets를 제공할 content server만 연다.
3. `packageMode=separateServer`이면 PC 런처가 확인된 원본 게임 서버 진입점을 실행한다.
4. 분석 결과 `imageServerPort=8189`이면 공용 PC ImageGen은 건드리지 않고 게임 서버만 실행한다.
5. 분석 결과 별도 포트(`imageServerPort != 8189`)의 독립 ImageServer가 확인되면 PC 런처가 ImageServer를 먼저 시작하고 준비 상태를 확인한 뒤 게임 서버를 시작한다. 게임 서버 시작 실패 시 이번 요청에서 런처가 시작한 ImageServer만 정리한다.
6. `packageMode=allInOneWebGame`이면 확인된 원본 패키지 entrypoint를 한 번 실행한다. 같은 패키지 실행이 게임 서버와 별도 ImageServer를 함께 올리는 경우 해당 실행 그룹을 한 세션으로 소유한다. 지원되는 원본 no-browser 설정만 적용하며 PC 브라우저는 열지 않는다.
7. 서비스 준비가 확인되면 Android로 기존 Host Tailscale Serve origin의 content URL과 서버별 상태를 반환한다.

종료:
- 8189 또는 별도 ImageServer가 없는 게임은 해당 게임 서버만 종료한다. 공용 8189/8188은 절대 종료하지 않는다.
- 별도 ImageServer 포트를 사용하는 게임은 게임 서버를 먼저 종료하고 같은 게임 세션에서 런처가 시작한 ImageServer를 이어서 종료한다. 두 프로세스의 handle은 같은 gameId 실행 그룹에 묶는다.
- 올인원 패키지는 원본 entrypoint 실행 그룹을 종료한다. 다른 게임이나 공용 이미지 서버는 건드리지 않는다.

PC 런처가 게임 프로세스의 시작·중지와 process handle을 소유한다. PC Host는 Process.Start/Stop을 실행하지 않고 요청과 상태만 기존 Tailscale Serve로 중계한다. 중복 start는 동일 gameId의 기존 실행 세션을 재사용한다. 실행에 실패하거나 종료할 때도 해당 gameId에서 런처가 직접 시작한 프로세스만 대상으로 한다.

Host relay는 게임별로 설정된 Serve 전달 대상만 사용하고 포트 스캔, 프로세스 계보 추적 또는 임의의 프로세스 정리를 하지 않는다. 게임 등록 정보는 유지하고 PC 런처가 실행 상태를 관리한다.

## 7. PC UI — 기존 work 화면의 시각 기준만 재사용

UI 한정 참조: PC 이전 work commit 37f34c14c7c1b08d71b84ed55edcd4d4fd22d19f의 src/Wayward.PcGameHub/MainWindow.xaml. 밝은 배경(#F4F5F8), Segoe UI Variable Text, 파란 강조색(#315ED2), 흰 Surface, 둥근 패널 및 좌측 목록/우측 상세 편집 구조만 시각 기준으로 사용한다. 이 commit의 별도 앱/서버/IPC/프로세스 구조는 가져오지 않는다.

단, 이전 별도 프로젝트와 실행 구조는 가져오지 않는다. 화면만 기존 PC Manager 프로세스 안의 GameHubWindow로 옮긴다.

이전 work의 src/Wayward.PcGameHub/MainWindow.xaml과 같은 2열 구조를 유지한다: 왼쪽 약 270px의 게임 목록, 18px 간격, 오른쪽 상세/설정 패널. 창 크기와 기존 work의 밝은 배경(#F4F5F8), Segoe UI Variable Text, 파란 강조색(#315ED2), 흰 surface, 둥근 패널을 시각 기준으로 사용한다. 기존 work 화면의 목록 영역을 게임 카드 목록으로 바꾸고, **+ 게임 추가 카드는 목록의 마지막 항목으로 고정**한다. 별도 상단 등록 버튼으로 대체하지 않는다.

~~~text
┌──────────────────────────────────────────────────────────┐
│ PC SERVER GAMES                                           │
├────────────────────┬─────────────────────────────────────┤
│ 게임 A             │ 선택 게임                            │
│ 실행 중            │ 폴더 / HTML 진입점 / 서버 설정       │
│                    │                                     │
│ 게임 B             │ [게임 시작] [중지] [URL 복사]        │
│ 설정 필요          │ 상태 / 동일 Host content URL         │
│                    │                                     │
│ + 게임 추가        │                                     │
└────────────────────┴─────────────────────────────────────┘
~~~

- 카드 클릭은 해당 게임의 start/stop 세션 동작을 수행한다. PC 브라우저는 자동으로 열지 않는다.
- 등록·편집 패널은 우측 영역 또는 카드 상세 패널에 둔다. staticHtml/nativeServer 전환, 본체 실행 파일, 포트, launch arguments, 소스 분석에서 지원이 확인된 원본 no-browser 인수/설정, 해당 게임 자체의 별도 ImageServer 진입점/포트(필요한 게임만)를 설정한다. PC ImageGen 8189/ComfyUI 8188은 GameHub 설정 대상으로 노출하지 않는다.
- PC의 폴더 선택은 FolderBrowserDialog를 사용한다. Host의 기존 /v1/files/roots 응답은 드라이브 rootId와 drive path를 제공하므로, 선택한 절대 폴더를 해당 drive의 상대 경로로 바꿔 공통 등록 API에 전달한다.
- GameHubWindow는 별도 EXE가 아니다. 기존 MainWindow가 보유한 ManagedServiceSupervisor.CreateLoopbackHttpClient()를 주입받아 같은 Host loopback API에 연결한다. 기존 Remote Host 외의 별도 HTTP client endpoint/port discovery를 만들지 않는다.

## 8. SSE 실시간 동기화

SSE(Server-Sent Events)를 사용한다. 게임 목록/상태는 Host에서 PC와 Android 방향으로만 전달되므로 SSE가 맞다. 클라이언트의 추가·편집·시작·중지는 기존 HTTP POST/PUT/DELETE로 수행한다. WebSocket/SignalR/주기적 polling은 새로 도입하지 않는다.

GET /v1/gamehub/events 응답 형식:

~~~text
Content-Type: text/event-stream
Cache-Control: no-cache
X-Accel-Buffering: no

event: snapshot
data: {"games":[...]}

event: update
data: {"games":[...]}

: keep-alive
~~~

- 연결 직후 snapshot을 한 번 보낸다.
- 등록/삭제/설정 변경/시작/중지/실패마다 최신 전체 목록을 담은 update 이벤트를 브로드캐스트한다.
- 연결 중단은 RequestAborted로 구독을 정리한다. 15~20초 단위 comment heartbeat로 유휴 연결을 유지한다.
- 재연결 시 항상 최신 snapshot부터 보낸다. 별도 이벤트 로그/Last-Event-ID replay 저장소는 만들지 않는다.
- PC UI와 Android UI는 이벤트에 포함된 전체 목록으로 카드 모델을 교체한다. 별도 폴링이나 이벤트 후 중복 GET은 하지 않는다.

이벤트 snapshot과 변경 상태의 원장은 PC 런처 GameHubEventHub다. Host는 Tailscale Serve 경로에서 SSE 스트림을 중계할 뿐 별도 이벤트 저장소나 GameHub 상태 원장을 소유하지 않는다. 구독자별 bounded Channel 용량은 1로 두고 최신 snapshot만 유지한다. 이벤트 이력 DB나 큐 서비스는 추가하지 않는다.
## 9. 이미지 생성 비관여 및 기존 기능 보존 — 강제 경계

GameHub는 이미지 생성 시스템이 아니다. 이미지 생성은 PC에 이미 실행·구성된 PC ImageGen 8189와 ComfyUI 8188, 그리고 각 게임에 원래 들어 있는 이미지 생성 동작이 전적으로 담당한다.

- HTML 단독 게임 및 기존 8189/8188 사용 게임은 본체 게임 서버만 실행한다. PC 런처가 ImageGen/ComfyUI를 시작·중지하거나 준비 상태를 검사하지 않는다.
- 게임이 별도 이미지 서버를 자체적으로 요구하는 경우에만 그 게임의 원본 ImageServer를 게임 폴더에서 실행한다. 이것은 게임 서버 구성요소이며 WAL ImageGen/ComfyUI와 다른 개념이다.
- PC Host의 GameHub relay는 게임의 원본 HTTP/WebSocket 요청을 전달할 뿐, 이미지 관련 URL·payload·response를 식별, 해석, 변환, 프록시 또는 재발행하지 않는다.
- GameHub에 ImageGen ensure/retry, 이미지 요청 API, 이미지 전용 endpoint, ImageGenGateway 호출, ComfyUiGateway 호출, 이미지 응답 변환 또는 프롬프트 파싱을 추가하지 않는다.
- 기존 PC Host의 /v1/imagegen, /v1/game-image-api, /v1/comfy/* 및 기존 ImageGenGateway/ComfyUiGateway 구현은 공식 기존 기능이므로 변경하지 않는다. 다만 GameHub 경로에서는 이 기존 endpoint를 호출하거나 경유하지 않는다.
- 기존 /v1/files/*, /v1/game/* 등 GameHub와 관계없는 route의 동작 및 응답 계약은 변경하지 않는다.
- 기존 Tailscale sidecar의 허용/전달 정책도 변경하지 않는다. GameHub는 기존 Serve 연결을 이용하며 두 번째 Tailscale node나 별도 Serve process를 만들지 않는다.

혼합 버전 계약:

| Android | PC | 기대 결과 |
|---|---|---|
| 정식 Android | 정식 PC Host | 기존 게임·Remote Host·Comfy·ImageGen 정상 |
| 정식 Android | GameHub가 추가된 PC Host | 정식 Android 기존 기능과 Comfy 경로 그대로 유지. GameHub UI/API는 구형 Android에 추가되지 않음 |
| GameHub Android | 정식 PC Host | 구형 Host가 GameHub 전달 경로를 제공하지 않으므로 GameHub만 'PC Host 업데이트 필요' 표시. 기존 Android 기능은 유지 |
| GameHub Android | GameHub PC Host | 기존 기능 + GameHub 카드/등록/실행/SSE. 이미지 생성은 기존 게임/PC 이미지 서버의 원래 동작 |

따라서 GameHub 추가가 기존 Comfy/ImageGen 기능에 연결되거나 기존 설정을 변경하는 변경은 허용하지 않는다. 기존 공식 ImageGen/Comfy route를 그대로 보존하되, GameHub에는 어떤 이미지 생성 처리도 구현하지 않는다.

## 10. 정확한 파일 단위 구현 목록

### 기존 PC 파일 변경

| 파일 | 변경 내용 |
|---|---|
| src/Wayward.RemoteHost.Server/Program.cs | 기존 Tailscale Serve/Host relay에 GameHub 중계 route 연결만 추가. GameHubStore, 게임 프로세스 실행, 이미지 처리 로직을 Host에 등록하지 않음 |
| src/Wayward.RemoteHost.Core/Files/FileWorkspace.cs | 변경하지 않음. Android 기존 폴더 탐색에 필요한 기존 root/list API 그대로 유지 |
| src/Wayward.RemoteHost.Desktop/MainWindow.xaml | Host Server 영역에 PC Server Games 진입 버튼 하나 |
| src/Wayward.RemoteHost.Desktop/MainWindow.xaml.cs | 버튼 클릭 시 기존 ManagedServiceSupervisor.CreateLoopbackHttpClient()를 GameHubWindow에 주입. 기존 Host 시작/중지 코드는 변경하지 않음 |
| src/Wayward.RemoteHost.Desktop/Wayward.RemoteHost.Desktop.csproj | 같은 Desktop 프로젝트에 GameHubWindow XAML compile 포함. 새 프로젝트/실행 파일은 추가하지 않음 |

### 신규 PC 파일

| 파일 | 책임 |
|---|---|
| src/Wayward.RemoteHost.Desktop/GameHubModels.cs | PC 런처의 등록 요청, 게임 레코드, 실행 설정, 카드 응답 DTO |
| src/Wayward.RemoteHost.Desktop/GameHubStore.cs | 기존 PC Manager app-data 아래 게임 등록/실행 설정 저장. rootId+folderPath 기준 중복 갱신 |
| src/Wayward.RemoteHost.Desktop/GameHubLauncherController.cs | 등록된 게임 폴더의 제한된 소스 분석, 실행 진입점/8189 여부/별도 ImageServer 포트 근거 저장, all-in-one 판별, gameId별 게임·ImageServer 실행 그룹 시작/종료 및 Process handle 소유 |
| src/Wayward.RemoteHost.Desktop/GameHubEventHub.cs | PC 런처가 소유한 게임 상태의 SSE snapshot/update 발행 |
| src/Wayward.RemoteHost.Server/GameHub/GameHubContentProxy.cs | 기존 Host Tailscale Serve 경로를 통해 PC 런처가 연 원본 게임 서버로 HTTP/WebSocket 요청을 투명하게 relay. 게임/이미지 payload를 가공하지 않음 |
| src/Wayward.RemoteHost.Server/GameHub/GameHubEndpoints.cs | MapGameHubEndpoints() extension으로 /v1/gamehub/*를 기존 Host에 등록 |
| src/Wayward.RemoteHost.Desktop/GameHubWindow.xaml | 기존 work UI의 색/패널/타이포그래피를 재사용한 카드 화면 및 마지막 + 카드 |
| src/Wayward.RemoteHost.Desktop/GameHubWindow.xaml.cs | SSE 구독, 카드/설정 UI, PC 폴더 선택, Host API command |
| src/Wayward.RemoteHost.Desktop/GameHubApiClient.cs | 기존 Host Loopback HttpClient에 대한 GET/POST/PUT/DELETE 및 SSE 클라이언트 |

추가할 필요가 없는 파일: 별도 PcGameHub csproj/App.xaml/EXE, 별도 GameHub 상주 서버, Manager ImageGen pipe server/client, 별도 Tailscale node/Serve process, ImageGen relay/adapter, 별도 ImageServer 공개 route, GameHub용 wal-tsnet 프로세스.

## 11. 실행 코드 계약

게임 등록 모델은 다음과 같은 형태로 둔다.

~~~csharp
public sealed record GameRegistration(
    Guid Id,
    string DisplayName,
    string RootId,
    string FolderPath,
    string EntryHtml,
    string Kind,
    string? ServerEntryRelativePath,
    int? ServerPort,
    IReadOnlyList<string> LaunchArguments,
    IReadOnlyList<string> ConfirmedNoBrowserArguments,
    string PackageMode, // separateServer | allInOneWebGame
    string? ImageServerEntryRelativePath,
    int? ImageServerPort,
    string? ImageServerEvidenceFile,
    int? ImageServerListenLine,
    IReadOnlyList<string> ImageServerLaunchChain);
~~~

프로세스 실행은 기존 PC Manager 프로세스 안의 GameHubLauncherController가 소유한다. PC Host는 Process.Start/Stop을 호출하지 않는다.

~~~csharp
var start = new ProcessStartInfo
{
    FileName = fullExecutablePath,
    WorkingDirectory = gameDirectory,
    UseShellExecute = false,
    CreateNoWindow = true
};
foreach (var argument in configuredArguments)
    start.ArgumentList.Add(argument);
// Only arguments/configuration confirmed by the registered-folder analysis are applied.
foreach (var argument in record.ConfirmedNoBrowserArguments)
    start.ArgumentList.Add(argument);

var process = Process.Start(start)
    ?? throw new InvalidOperationException("게임 서버를 시작하지 못했습니다.");
~~~

PC UI는 분석 근거에서 지원이 확인된 no-browser 인수/설정만 실행에 적용하고, 사용자가 이미 같은 인수를 입력했다면 중복 추가하지 않는다. 지원이 확인되지 않은 --no-browser를 임의로 주입하지 않는다. BAT/CMD 원본은 수정하지 않는다.

PC 런처가 원본 게임 서버와 HTML content server를 실행·제공한다. Host의 GameHub content route는 해당 서버의 지정 endpoint로 요청을 투명하게 relay한다. 정적 파일 응답을 Host가 직접 생성하거나 FileWorkspace.OpenGameRead로 대신 제공하지 않는다. 게임 리소스는 PC 런처가 등록한 게임 폴더를 기준으로 제공한다.

## 12. 최소 구현 검증과 완료 조건

요청된 동작에 직접 필요한 항목만 확인한다.

1. 기존 Host의 /healthz, /v1/files/list-page, /v1/imagegen이 계속 응답하는지 확인한다.
2. PC UI의 + 카드와 Android PC 폴더 선택기가 동일 rootId/folderPath로 같은 등록 레코드를 만드는지 확인한다.
3. staticHtml 선택 폴더의 HTML/CSS/JS/assets가 PC 런처 content server와 기존 Tailscale Serve URL을 통해 제공되는지 확인한다.
4. 등록 폴더의 시작 스크립트와 관련 소스에서 독립 ImageServer의 실제 listener 포트·진입점·호출 체인이 확인되고, 근거 파일/줄이 기록되는지 확인한다. 포트가 불명확하거나 8189이면 별도 ImageServer를 잘못 실행하지 않는지 확인한다.
5. 별도 ImageServer 포트 게임은 ImageServer와 게임 서버가 함께 시작되고 역순으로 함께 종료되며, 8189 게임은 게임 서버만 시작·종료하는지 확인한다.
6. all-in-one 패키지는 원본 entrypoint가 실행되고 PC 브라우저는 열리지 않으며, 해당 게임 실행 그룹만 시작·종료되는지 확인한다.
7. PC UI/Android가 SSE snapshot과 등록/시작/중지 및 서버별 상태 이벤트를 받아 같은 카드 상태를 표시하는지 확인한다.
8. GameHub 동작이 PC ImageGen 8189 / ComfyUI 8188의 시작·중지·요청·응답에 관여하지 않고, 기존 공식 route와 동작이 변경되지 않는지 확인한다.
9. 기존 Android와 새 PC Host 조합에서 Comfy 설정·토큰·전환 상태가 변경되지 않는지 확인한다.

전체 PC/다른 게임 폴더 해시, PID/프로세스 계보 스캔, 범용 소스 분석 엔진, 소스 실행/역컴파일, 별도 테스트 프레임워크, 자체 정적 HTTP 서버, 두 번째 Tailscale 노드/Serve는 완료 조건에 넣지 않는다. 여기서 소스 분석은 선택된 등록 폴더의 관련 텍스트 파일에 대한 제한된 listener/실행 체인 확인만 의미한다.

## 13. 범위 밖

- Android 앱 내부 변경은 Android 저장소 문서만 담당한다.
- 공식 게시, 버전 변경, APK 생성/서명은 이번 설계 문서 커밋에 포함하지 않는다.
- PC main은 변경하지 않는다. 구현은 이 설계가 승인된 뒤 work에서 수행한다.


## 14. 구현자가 그대로 옮길 수 있는 API/서비스 계약

### 14.1 등록과 파일 경로

FileWorkspace에는 GameHub 전용 경로 메서드를 추가하지 않는다. Android가 기존 PC 폴더 탐색기로 선택한 rootId/folderPath/entryHtml을 PC 런처의 등록 흐름에 전달한다.

PC 폴더 선택은 이미 존재하는 FileWorkspace.GetRoots()의 root ID와 drive root를 사용한다.

~~~csharp
var selectedDrive = Path.GetPathRoot(selectedFolder)
    ?? throw new InvalidOperationException("드라이브 경로가 아닙니다.");
var rootId = fileWorkspace.GetRootIdForPath(selectedDrive);
var relativeFolder = Path.GetRelativePath(selectedDrive, selectedFolder)
    .Replace(Path.DirectorySeparatorChar, '/');
~~~

등록 시 PC 런처가 rootId/folderPath/entryHtml을 보관한다. Android 경로는 기존 RemotePcGameFolderPickerActivity가 반환한 값을 그대로 사용한다. PC UI에서 직접 선택한 경로는 선택 폴더와 drive root로 상대 경로를 계산한다. PC 런처는 실행 시 등록된 폴더를 working directory로 사용하며, 새로운 Host 경로 해석 API를 추가하지 않는다.

### 14.2 저장 및 서비스 공개 메서드

저장 위치는 기존 PC Manager app-data 아래 하나다.

~~~text
{PC Manager app-data}/GameHub/games.json
~~~

PC Manager의 GameHubStore가 디렉터리를 만들고 등록 데이터만 저장한다. Host 인증/Tailscale 상태, 기존 Comfy 설정 및 ImageGen 설정은 수정하지 않는다.

~~~csharp
public sealed class GameHubLauncherController
{
    Task<IReadOnlyList<GameHubGameDto>> GetGamesAsync(CancellationToken ct);
    Task<GameHubGameDto> RegisterAsync(RegisterGameRequest request, CancellationToken ct);
    Task<GameHubGameDto> ConfigureAsync(Guid gameId, ConfigureGameRequest request, CancellationToken ct);
    Task<GameHubStartResult> StartAsync(Guid gameId, CancellationToken ct);
    Task<GameHubGameDto> StopAsync(Guid gameId, CancellationToken ct);
    Task<bool> RemoveAsync(Guid gameId, CancellationToken ct);
    IAsyncEnumerable<GameHubSnapshot> WatchAsync(CancellationToken ct);
}
~~~

등록 시 분석은 선택된 게임 폴더의 시작 스크립트·manifest·관련 텍스트 소스만 대상으로 한다. listener bind/listen 호출, 실제 설정 포트, 시작 스크립트의 호출 연결을 확인해 ImageServer 진입점/포트/근거 파일/줄을 저장한다. HTML entry와 패키지 manifest·실행 스크립트의 관계를 이용해 `allInOneWebGame`인지 판별한다. 소스를 실행하거나 수정하지 않으며, 불명확한 후보는 PC UI에서 수동 확정하기 전까지 실행하지 않는다.

Start/Stop은 PC 런처의 GameHubLauncherController에서 동일 gameId별 semaphore 1개로 직렬화한다. 별도 ImageServer 포트가 확인된 게임은 image server → game server 순으로 시작하고 game server → image server 순으로 종료한다. 8189는 공용 ImageGen으로 분류해 게임 서버만 시작·종료한다. all-in-one은 원본 package entrypoint와 실행 그룹을 한 번에 시작·종료한다. 이미 running/starting인 게임은 기존 상태를 반환하고, 실패 시 해당 gameId에서 런처가 직접 시작한 프로세스만 정리한다. 기존 PC ImageGen 8189 및 ComfyUI 8188 프로세스에는 Start/Stop을 호출하지 않는다.

### 14.3 DI 및 route 등록

Program.cs의 기존 FileWorkspace, ImageGenGateway, ComfyUiGateway 등록·미들웨어·route 및 기존 request-size middleware는 그대로 유지한다. GameHub Host 경로는 기존 Tailscale Serve relay만 담당하고, PC 런처의 실행 관리와 이미지 생성 연동을 Host에 추가하지 않는다.

~~~csharp
// PC Manager owns GameHubStore, GameHubEventHub and GameHubLauncherController.
// Existing Host exposes the existing Tailscale Serve relay path for GameHub.
// No GameHub ImageGen/Comfy service or route is registered.
app.MapGameHubEndpoints();
~~~

GameHubEndpoints.MapGameHubEndpoints()는 아래 계약으로 route를 등록한다.

~~~text
GET    /v1/gamehub/games
POST   /v1/gamehub/games
PUT    /v1/gamehub/games/{gameId:guid}
POST   /v1/gamehub/games/{gameId:guid}/start
POST   /v1/gamehub/games/{gameId:guid}/stop
DELETE /v1/gamehub/games/{gameId:guid}
GET    /v1/gamehub/events
GET/HEAD/HTTP game methods /v1/gamehub/games/{gameId:guid}/content/{**contentPath}
~~~

GET /v1/gamehub/events는 PC 런처가 만든 streaming text/event-stream 응답이며 Host는 이를 Tailscale Serve 경로로 relay한다. GameHub content/control route는 기존 Host/Tailscale 연결을 통과하되, Host에는 게임 프로세스 관리자나 이미지 요청 처리기를 추가하지 않는다. 기존 request-size middleware 및 모든 legacy path 제한은 변경하지 않는다. 별도 middleware, 인증 방식, 포트, listener, sidecar는 만들지 않는다.

### 14.4 Content delivery and ImageServer boundary

GameHubContentProxy는 게임 content 요청에 대한 Tailscale Serve relay 경로다. PC 런처가 실행한 정적 HTML content server 또는 원본 native game server로 HTTP/WebSocket 요청을 그대로 전달한다. Host는 요청 method, path/query, body, headers와 response를 게임 의미에 맞게 파싱·변환하지 않는다. GameHub가 이미지 생성 요청을 식별하거나 별도 경로로 분리하지 않는다.

게임 자체의 별도 ImageServer는 게임의 원본 로컬 dependency다. PC 런처가 해당 게임의 원본 진입점만 실행하고 게임 서버가 원래 설정한 방식으로 사용한다. GameHub Host에 별도 ImageServer API/URL을 만들지 않고 Android에도 해당 포트를 공개하지 않는다. 기존 PC ImageGen 8189/ComfyUI 8188은 이미 실행된 독립 환경이며 GameHub relay 경로와 무관하다.

### 14.5 Process entrypoint

- .exe: resolved game folder를 WorkingDirectory로 설정하고 UseShellExecute=false로 직접 실행한다.
- .cmd/.bat: %ComSpec% /c <script> [arguments]로 실행하되 원본 스크립트를 수정하지 않는다. 스크립트가 인수를 실제 서버 EXE로 전달하지 않으면 batch parser를 만들지 않고 실제 서버 EXE를 직접 선택한다.
- 원본 실행 진입점이 desktop browser를 여는 유형이면 PC 브라우저 자동 실행을 반드시 막는다. --no-browser는 해당 원본 실행 파일이 실제 지원하는 것이 확인된 경우에만 전달한다. 다른 원본 설정으로 브라우저 실행을 끌 수 있으면 그 설정을 사용한다. 둘 다 불가능하면 browser를 열지 않는 server-only entrypoint를 선택하고, 그런 entrypoint도 확인되지 않으면 needsConfiguration으로 둔다. PC에서 브라우저를 임의로 띄워 대체하지 않는다.
- PC 런처가 Process.Start를 수행하고 반환된 정확한 process handle을 소유하며 해당 handle만 stop한다. Host는 게임 프로세스를 시작·종료하지 않는다. PID database, process ancestry, listener owner scanner, ImageServer 공개 route는 추가하지 않는다.

### 14.6 SSE wire contract

서버는 full snapshot만 전송하며 event history를 저장하지 않는다.

~~~text
Content-Type: text/event-stream
Cache-Control: no-cache
X-Accel-Buffering: no

event: snapshot
data: {"games":[...]}

event: update
data: {"games":[...]}

: keep-alive
~~~

PC 런처가 구독 직후 snapshot 하나를 보낸다. 등록/설정/시작/중지/실패가 발생할 때 최신 전체 목록을 담은 update를 보낸다. 15~20초마다 comment heartbeat를 보낸다. Host는 이 SSE 응답을 그대로 relay한다. subscriber별 bounded channel 용량은 1이며 최신 snapshot만 유지한다. 연결이 끊기면 구독을 정리한다. 재연결은 현재 snapshot으로 복구하므로 Last-Event-ID ring buffer가 필요 없다.


### 14.7 PC Manager SSE client timeout

기존 ManagedServiceSupervisor.CreateLoopbackHttpClient()의 기본 timeout은 일반 Host API 호출용 3초다. GameHubApiClient는 일반 명령에 기본 client를 사용하고, SSE stream에는 같은 helper를 Timeout.InfiniteTimeSpan으로 호출해 별도 long-lived HttpClient를 사용한다. SSE response는 ResponseHeadersRead로 받고, UI 창 종료 시 cancellation token으로 stream을 닫는다. 기존 Manager supervision timeout이나 Host timeout은 변경하지 않는다.
