> **HISTORICAL BACKUP — DO NOT USE AS A DESIGN OR IMPLEMENTATION REFERENCE.**
> This is an unmodified snapshot of the prior GameHub design, copied for archival preservation only. Do not consult, cite, derive requirements from, or implement this document unless the user explicitly instructs you to reference this archive.
> The active design is maintained separately in the PC/Android development repositories.

---

# Android PC Server Games — 독립 GameHub 컨테이너 및 기존 Host 공유 설계

- 저장소: wal-studio/NO-EXTRA-BRANCHES-ANDROID-DEV
- 구현 기준: Android main fefc89809f5f491334a199d4a29cc95394b7460e
- 대상: work
- PC 대응 문서: docs/superpowers/specs/2026-12-30-pc-server-games-clean-main-design.md

## 0. Android GameHub와 이미지 생성의 절대 대전제

**Android 런처의 GameHub는 이미지 생성과 아무런 관계가 없다.** GameHub는 게임 목록·세션·WebView 및 PC 게임 서버 접속만 담당한다. 이미지 생성 요청을 만들거나 가로채거나 분석하거나 수정하거나 PC에 별도로 중개하지 않는다.

PC ImageGen 8189와 ComfyUI 8188은 PC에 이미 실행·구성된 독립 환경이고, 각 게임이 원래의 설정과 동작에 따라 직접 사용한다. 게임의 이미지 생성·출력은 게임 원본 동작과 PC의 기존 서버 설정에 맡긴다. GameHub에는 ImageGen/Comfy 전용 Java bridge, JS proxy, document-start asset injection, API 호출, WebSocket 전달, 상태 확인 또는 이미지 응답 처리를 추가하지 않는다.

기존 Android WAL의 공식 ImageGen/Comfy 코드와 기존 내 게임의 이미지 기능은 삭제·수정하지 않는다. 단지 새 GameHub에서 호출하거나 공유하지 않는다.

## 1. 최종 결정

Android GameHub는 기존 내 게임 화면/세션과 분리된 Activity, UI, WebView, 세션 객체, 이벤트 구독 및 코드로 만든다. PC 연결은 현재 Android의 단일 TailscaleBridge와 RemoteHostConnection을 공유하고, PC의 기존 Remote Host Server에 접속한다. 새 Tailscale 노드나 별도 PC 주소를 만들지 않는다.

독립성은 기존 MainActivity를 상속하거나 기존 GameSessionActivity를 재사용하는 방식이 아니다. GameHubActivity가 자기 전용 UI와 WebView를 소유하고, 게임별 고유 WebView origin 및 별도 preferences namespace를 사용한다. GameHub에서 기존 game profile, 이미지 모드 preference, local folder session, CloudSave 흐름을 읽거나 수정하지 않는다.

### Android process를 중복 생성하지 않는 이유

현재 TailscaleBridge는 static Bridge 객체 하나와 noBackupFilesDir/tailscale 상태 디렉터리를 사용한다. 별도 Android process에서 같은 초기화 코드를 실행하면 동일 Tailscale 상태를 두 Bridge가 동시에 소유할 수 있고, 별도 상태 디렉터리를 쓰면 두 번째 Tailscale 기기/로그인 승인이 필요해진다.

따라서 Android process는 기존 main process를 유지하고, GameHub Activity/WebView/origin/preferences만 분리한다. GameHub 전용 process suffix나 두 번째 TailscaleBridge는 만들지 않는다. 이는 기존 Host 연결을 하나만 유지하면서 게임 저장영역을 분리하는 최소 구조다.

## 2. main의 기존 코드 및 보존 경계

| 기존 파일/메서드 | 현재 역할 | GameHub에서의 사용 |
|---|---|---|
| MainActivity.java chooseRemotePcGameFolder(), PICK_REMOTE_GAME_FOLDER 처리 | 기존 내 게임의 PC 폴더 세션 생성 | 수정하지 않음. GameHubActivity가 기존 picker Activity를 직접 호출 |
| RemotePcGameFolderPickerActivity.java | PC Host의 /v1/files/roots 및 /v1/files/list-page로 폴더 탐색, HTML 진입 파일 선택, rootId/folderPath/entryHtml 반환 | 그대로 재사용 |
| RemoteHostStore.loadConnection() | 기존 TailscaleBridge를 시작/재사용하고 RemoteHostConnection 제공 | GameHub가 그대로 호출 |
| TailscaleBridge.java | 하나의 Android Tailscale node 및 localhost proxy 수명주기 | 그대로 공유. 두 번째 node 생성 금지 |
| RemoteHostClient.java | 기존 Tailscale proxy를 통한 Host API 요청, raw request, Comfy WebSocket | GameHub 게임 접속용 transport만 재사용. 기존 Comfy 메서드/기능은 GameHub와 무관하며 변경하지 않음 |
| RemoteGameSessionContract.java, RemoteGameWebResourceBridge.java | 기존 내 게임의 PC 폴더 세션 경로 및 WebView 리소스 처리 | GameHub는 별도 GameHubSession/Bridge 사용. 기존 계약을 확장하거나 변경하지 않음 |
| MainActivity currentImageMode(), switchImageServerMode(), ImageServerModeCoordinator | 기존 공식 Android 이미지 모드 상태 및 전환 | GameHub에서 호출/변경 금지 |
| RemoteComfyClient.java, ImageGenProxy.java, comfy-image-policy.js, imagegen-proxy.js, imagegen-studio-bridge.js | 기존 공식 Android ImageGen/Comfy 기능 | GameHub에서 호출·주입·재사용하지 않는다. 기존 공식 기능과 파일은 그대로 보존 |

현재 picker는 RemoteHostStore.loadConnection()으로 기존 Tailscale 연결을 사용하고, 폴더 안의 .html/.htm을 찾아 entryHtml을 반환한다. 이 동작을 새로 구현하지 않는다.

## 3. Android UI 및 카드 동작

MainActivity의 홈 UI에는 진입 버튼 하나만 추가한다. 버튼은 GameHubActivity를 연다. 기존 PC 폴더 등록 버튼 및 기존 게임 실행 버튼은 유지한다.

GameHubActivity의 화면은 자체 카드 grid다. 각 등록 게임카드 안에 **[서버 실행] [서버 종료]** 버튼을 배치하고, 게임 서버와 별도 ImageServer의 상태를 카드 안에서 각각 표시한다.

~~~text
PC SERVER GAMES
┌────────────────────────────┐  ┌────────────────────────────┐
│ 게임 A                      │  │ 게임 B                      │
│ 게임 서버: 실행 중           │  │ 게임 서버: 중지              │
│ ImageServer: 실행 중 :8123  │  │ ImageServer: 공용 8189       │
│ [서버 실행] [서버 종료]       │  │ [서버 실행] [서버 종료]       │
│ 게임 열기                   │  │ 게임 열기                   │
└────────────────────────────┘  └────────────────────────────┘
┌────────────────────────────┐
│              +             │
│          게임 추가           │
└────────────────────────────┘
~~~

- 각 카드의 [서버 실행]/[서버 종료]는 기존 GameHubClient의 gameId별 start/stop 요청을 사용한다. 기존 Android TailscaleBridge → 기존 PC Host의 Tailscale Serve relay를 통해 PC 런처에 명령을 전달한다. **Host는 명령을 relay할 뿐 프로세스를 실행·종료하거나 실행 순서를 판단하지 않는다.** 실제 프로세스 생명주기는 PC 런처 GameHubLauncherController가 소유한다.
- 별도 이미지 서버가 없는 게임 또는 ImageServer가 공용 8189인 게임은 게임 서버만 실행·종료한다. 공용 8189/8188 자체를 Android 카드에서 시작·종료하지 않는다.
- 등록된 게임이 8189가 아닌 별도 ImageServer 포트를 사용하는 것으로 PC 런처 분석에서 확인되면 [서버 실행]은 ImageServer를 먼저 실행한 뒤 게임 서버를 실행하고, [서버 종료]는 게임 서버를 먼저 종료한 뒤 해당 ImageServer를 종료한다. 두 서버를 하나의 gameId 실행 묶음으로 관리한다.
- 올인원형 게임은 PC 런처가 확인한 원본 패키지 entrypoint를 한 번 실행/종료한다. PC 브라우저는 열지 않는다. 동일 패키지가 별도 ImageServer도 시작한다면 해당 실행 묶음의 두 상태를 함께 표시한다.
- PC 런처의 snapshot/SSE가 제공하는 `gameServerState`, `imageServerState`, `imageServerPort`, `packageMode`를 카드에 반영한다. 8189는 `공용 8189`로 표시하고 관리 대상 ImageServer처럼 표시하지 않는다.
- [게임 열기] 또는 게임 본문을 누르면 게임 서버가 실행 중일 때만 기존 Host content URL로 WebView 세션을 연다. 서버가 중지 상태이면 먼저 [서버 실행]을 누르도록 안내한다. 서버 실행 버튼은 WebView를 자동으로 열지 않는다.
- 실행 설정이 모호해 PC 런처가 `needsConfiguration`을 반환한 경우 실행 버튼을 비활성화하고 카드에 PC 설정 필요 상태를 표시한다. Android는 실행 파일·포트·ImageServer를 추측하지 않는다.
- 마지막 + 카드는 항상 목록 맨 끝에 하나만 표시한다.
- + 카드 클릭: 기존 RemotePcGameFolderPickerActivity를 시작한다. 선택 결과를 GameHubActivity가 받아 새 GameHub 등록 API로 전달한다.
- 목록 또는 상태 변경은 SSE로 갱신한다. 주기적 polling은 하지 않는다.
- GameHub 화면을 나가거나 WebView를 닫아도 PC 런처가 실행 중인 게임 서버/ImageServer는 자동으로 중지하지 않는다. 사용자가 카드의 [서버 종료]를 선택했을 때만 stop 요청을 보낸다. 종료 요청이 성공하면 해당 게임 WebView를 닫고 카드 상태를 SSE로 갱신한다.

## 4. PC 폴더 탐색기를 이용한 등록 신호

GameHubActivity는 기존 RemotePcGameFolderPickerActivity에 독립 request code를 사용해 호출한다. MainActivity의 기존 PICK_REMOTE_GAME_FOLDER result handler를 거치지 않는다.

~~~java
startActivityForResult(
    new Intent(this, RemotePcGameFolderPickerActivity.class),
    REQUEST_GAMEHUB_FOLDER);
~~~

반환 결과에서 다음 값을 그대로 받는다.

- RemotePcFileManagerActivity.RESULT_ROOT_ID
- RemotePcFileManagerActivity.RESULT_ROOT_LABEL
- RemotePcFileManagerActivity.RESULT_FOLDER_PATH
- RemotePcFileManagerActivity.RESULT_ENTRY_HTML
- RemotePcFileManagerActivity.RESULT_LABEL

GameHubActivity는 선택 직후 기존 RemoteHostConnection을 통해 다음 요청을 보낸다.

~~~http
POST /v1/gamehub/games
Content-Type: application/json

{
  "rootId": "...",
  "folderPath": "상대 폴더 경로",
  "entryHtml": "Wayward_WML_ko.html"
}
~~~

성공하면 PC 런처가 생성한 stable gameId를 받는다. 이미 같은 rootId/folderPath가 등록되어 있으면 중복 생성하지 않고 기존 레코드에 entryHtml을 갱신한다. PC 런처는 선택 폴더의 관련 시작 스크립트·manifest·소스에서 게임 서버 및 별도 ImageServer의 실제 실행 진입점과 listener 포트를 제한적으로 분석한다. 분석 근거가 불명확하면 `needsConfiguration`을 반환한다. 이후 SSE snapshot/change 이벤트를 통해 PC UI와 Android 목록에 같은 등록/분석/실행 상태가 나타난다.

Android는 실행 파일 경로, 포트 또는 launch arguments를 추측하지 않는다. PC 런처가 전달한 `packageMode`, `gameServerState`, `imageServerState`, `imageServerPort`를 표시하고, 사용자의 카드 실행/종료 명령을 기존 Host relay를 통해 전달할 뿐이다. HTML 단독 게임은 게임 content server를 사용하고, nativeServer/all-in-one 설정이 필요한 경우 PC 런처가 확인·설정한다.

## 5. Manifest 및 Activity 파일

### AndroidManifest.xml

기존 Activity/Service는 그대로 두고 GameHubActivity 하나만 추가한다. 기존 process를 유지하며 별도 task affinity로 UI task만 구분한다.

~~~xml
<activity
    android:name=".GameHubActivity"
    android:exported="false"
    android:taskAffinity="${applicationId}.gamehub"
    android:configChanges="keyboard|keyboardHidden|orientation|screenSize|smallestScreenSize" />
~~~

android:process=":gamehub" 및 WebView.setDataDirectorySuffix()는 넣지 않는다. 이는 기존 TailscaleBridge를 두 process에서 중복 초기화할 수 있기 때문이다.

### GameHubActivity.java

GameHub 전용으로 다음을 직접 소유한다.

- 카드 UI 및 마지막 + 카드
- RemotePcGameFolderPickerActivity result 처리
- RemoteHostConnection 및 GameHubClient
- GameHubEventStream
- GameHubSession 목록 및 현재 WebView
- GameHubWebViewClient
- WebView 및 WebChromeClient

MainActivity 상속 금지. 기존 MainActivity의 WebView, remoteGameSession, ImageServerModeCoordinator, imageMode preference를 공유하지 않는다.

### MainActivity.java

홈 UI에 GameHubActivity를 여는 버튼 하나를 추가한다.

~~~java
Button gameHubButton = compactButton(
    "PC 서버 게임",
    false,
    () -> startActivity(new Intent(MainActivity.this, GameHubActivity.class)));
~~~

이 버튼은 chooseRemotePcGameFolder(), launchRemoteGameProfile(), switchImageServerMode()를 호출하지 않는다.

## 6. GameHub 전용 WebView origin과 세션 격리

각 게임은 안정적인 Host gameId로부터 고유한 WebView origin을 가진다.

~~~text
https://gamehub-{gameId}.localhost/
~~~

실제 로딩 경로는 Host API의 /v1/gamehub/games/{gameId}/content/{entryHtml}에 대응시킨다. WebViewAssetLoader의 domain과 GameHubWebViewClient가 이 고유 host를 사용한다.

고유 origin은 각 게임의 localStorage/IndexedDB/cookie를 게임별로 구분하고, 기존 MainActivity의 https://localhost:{port} 게임 origin과도 구분한다. 동일 Android 앱 process에서 TailscaleBridge는 하나만 유지한다.

WebView 기본 설정:

- JavaScript, DOM storage, database storage 활성화
- file access/content access 비활성화
- mixed content 차단
- 이미지 자동 로드 활성화
- 새 창/외부 링크는 GameHub 내부 세션으로 오인하지 않고 외부 링크 처리와 분리

GameHub가 새 URL scheme, 두 번째 로컬 Tailscale proxy, Android의 직접 PC 포트 연결을 만들지 않는다.

## 7. 게임 리소스 전달

GameHubWebViewClient는 자기 게임의 synthetic origin만 처리한다. 모든 GET/HEAD 리소스 요청은 GameHubWebResourceBridge가 같은 RemoteHostConnection으로 Host에 전달한다.

Host path:

~~~text
/v1/gamehub/games/{gameId}/content/{requested-relative-path}
~~~

- Host는 staticHtml이면 FileWorkspace에서 선택 폴더 안의 파일을 반환한다.
- Host는 nativeServer이면 해당 게임의 127.0.0.1 bodyPort로 전달한다.
- Android는 bodyPort를 알지 못한다.
- 요청 URL의 게임 ID는 현재 GameHubSession의 ID와 일치해야 한다.
- WebView의 상대 경로/루트 절대 경로는 현재 GameHub origin 기준으로 GameHubWebResourceBridge가 동일 게임의 content 경로로 전달한다.
- 파일 응답은 InputStream으로 반환한다. 이미지나 게임 리소스를 Android 파일로 복사하거나 전체 버퍼로 다시 저장하지 않는다.

POST/PUT/DELETE 등 요청 본문이 필요한 게임 API는 WebView shouldInterceptRequest만으로 body를 얻으려 하지 않는다. WebView의 fetch/XHR 본문을 전달하는 GameHubRequestBridge 및 전용 document-start script를 두어 원본 method/path/headers/body bytes를 Host의 동일 gameId content proxy에 전달한다. 기존 게임 WebView의 bridge와 상태는 공유하지 않는다.

게임 WebSocket은 GameHub 전용 GameHubWebSocketBridge를 통해 같은 Host의 해당 gameId WebSocket route로 전달한다. 이는 게임 자체의 WebSocket 요청만 전달하며 Comfy/ImageGen WebSocket과 연결하지 않는다.

## 8. 이미지 생성 비관여 — 강제 경계

Android GameHub는 이미지 생성 기능을 구현하거나 중개하지 않는다.

- GameHub에서 PC Host /v1/imagegen/*, /v1/game-image-api/*, /v1/comfy/*를 호출하지 않는다.
- GameHub WebView에 이미지 생성 전용 JavaScript assets를 주입하지 않는다.
- GameHub 전용 이미지 bridge, imageGenProxyFetch, imageGenRuntimeStatus, imageMode, logImageProviderDiagnostic, Comfy 전용 WebSocket bridge/API를 만들지 않는다.
- 기존 게임의 HTML/JS가 원래 수행하는 이미지 생성 동작을 GameHub가 감지·파싱·수정·재작성하거나 별도 요청으로 중개하지 않는다.
- 게임의 이미지 생성 및 출력은 PC에 이미 열려 있는 ImageGen 8189/ComfyUI 8188과 게임 자체의 기존 설정에 맡긴다. GameHub는 해당 포트에 직접 접속하지 않고, 별도 URL이나 요청을 만들어 주지도 않는다.
- 게임 일반 리소스/게임 API/WebSocket 전달은 게임 서버에 대한 투명한 연결일 뿐이다. 이미지 생성용으로 의미를 해석하거나 이미지 endpoint로 라우팅하지 않는다.
- 기존 Android 공식 ImageGen/Comfy 모드, RemoteComfyClient, ImageGenProxy, ImageGenService, 기존 이미지 assets 및 기존 WebView 동작은 그대로 보존한다. GameHub 신규 코드가 이들 기능을 변경하거나 호출하지 않는다.

## 9. SSE 실시간 구독

GameHubActivity는 GET /v1/gamehub/events에 SSE 연결 하나를 연다.

~~~text
Accept: text/event-stream

event: snapshot
data: {"games":[...]}

event: update
data: {"games":[...]}

: keep-alive
~~~

- 연결 직후 현재 전체 목록을 snapshot으로 받는다.
- 등록/편집/시작/중지/실패 이벤트마다 update에 전체 목록이 담겨 온다.
- 연결이 끊어지면 기존 RemoteHostConnection으로 재연결한다. 재연결 시 Host가 최신 snapshot을 다시 보내므로 이벤트 ID/이벤트 로그를 저장할 필요가 없다.
- GameHubActivity가 닫히면 해당 Activity가 소유한 SSE stream과 HttpURLConnection을 닫는다. Host 게임 프로세스에는 영향이 없다.
- 기존 MainActivity의 연결 상태나 기존 PC 파일 탐색 polling 로직을 변경하지 않는다.

## 10. 정확한 Android 파일 단위 구현 목록

| 파일 | 변경 |
|---|---|
| app/src/main/AndroidManifest.xml | GameHubActivity 선언 하나 추가. 같은 main process, 별도 taskAffinity |
| app/src/main/java/com/wayward/launcher/MainActivity.java | 홈에 GameHubActivity 진입 버튼 하나 추가 |
| app/src/main/java/com/wayward/launcher/GameHubActivity.java | GameHub 전용 카드 UI, + 카드, PC picker 호출/결과, WebView 및 SSE 수명주기 |
| app/src/main/java/com/wayward/launcher/GameHubSession.java | gameId, displayName, entryHtml, 고유 WebView origin, packageMode 및 게임 서버/ImageServer별 실행 상태 |
| app/src/main/java/com/wayward/launcher/GameHubClient.java | 기존 RemoteHostConnection으로 list/register/configure/start/stop/remove API 호출. 카드의 실행/종료 버튼 요청은 기존 Host Tailscale Serve relay로 PC 런처에 전달 |
| app/src/main/java/com/wayward/launcher/GameHubEventStream.java | SSE 연결, snapshot/update 파싱 및 최신 snapshot 재연결 |
| app/src/main/java/com/wayward/launcher/GameHubWebViewClient.java | GameHub synthetic origin의 리소스와 외부 링크 구분 |
| app/src/main/java/com/wayward/launcher/GameHubWebResourceBridge.java | GET/HEAD 리소스의 same-game Host proxy |
| app/src/main/java/com/wayward/launcher/GameHubRequestBridge.java | fetch/XHR의 method/headers/body를 원본 그대로 Host content proxy로 전달 |
| app/src/main/java/com/wayward/launcher/GameHubWebSocketBridge.java | 게임 WebSocket을 현재 gameId의 Host proxy로 전달 |
| app/src/main/java/com/wayward/launcher/RemoteHostClient.java | 기존 API/Comfy 메서드는 보존하고 openEventStream(), openGameHubWebSocket()만 추가 |
| app/src/main/assets/gamehub-request-proxy.js | GameHub origin의 fetch/XHR 본문 전달 bridge |
| app/src/main/assets/gamehub-websocket-proxy.js | 게임 자체 WebSocket만 해당 gameId의 Host relay로 전달. Comfy/ImageGen과 연결하지 않음 |

다음 파일은 수정하지 않는다: RemotePcGameFolderPickerActivity.java, RemoteGameSessionContract.java, GameSessionActivity.java, RemoteGameWebResourceBridge.java, RemoteHostStore.java, TailscaleBridge.java, ImageServerModeCoordinator.java, ImageGenService.java, 기존 이미지 assets. RemoteHostClient에 필요한 확장 메서드가 생기더라도 기존 메서드의 route/timeout/재시도 정책은 바꾸지 않는다.

## 11. 혼합 버전 호환 계약

| Android | PC | 결과 |
|---|---|---|
| 기존 정식 Android | 기존 정식 PC | 기존 내 게임/PC 폴더/SAF/CloudSave/Comfy/ImageGen 유지 |
| 기존 정식 Android | GameHub Host가 추가된 PC | 기존 Android는 GameHub를 사용하지 않지만 기존 Host API와 Comfy/ImageGen이 계속 동작 |
| GameHub Android | 기존 정식 PC | /v1/gamehub 미지원만 표시. 기존 Android 내 게임/Remote Host/Comfy는 그대로 동작 |
| GameHub Android | GameHub Host가 추가된 PC | 기존 기능 + 독립 GameHub 카드/PC 폴더 등록/SSE/게임 실행 |

특히 정식 Android + GameHub PC 조합은 기존 /v1/imagegen 및 /v1/game-image-api를 변경하지 않는다는 점으로 보장한다. PC GameHub 추가가 정식 Android의 Comfy 모드 상태나 Host 연결을 전환할 수 없다.

## 12. 구현 직전 최소 검증

1. 기존 RemotePcGameFolderPickerActivity에서 폴더 선택 후 GameHubActivity가 rootId/folderPath/entryHtml을 그대로 받아 Host에 등록한다.
2. PC UI와 Android UI에서 같은 게임 목록을 보고, Android + 카드 등록 즉시 두 화면에 SSE 변경이 도착한다.
3. staticHtml 게임 카드 클릭 시 Android WebView에서 HTML/JS/CSS/이미지가 열리고 기존 MainActivity 게임 origin과 localStorage가 섞이지 않는다.
4. 카드의 [서버 실행]/[서버 종료] 요청이 Host Tailscale Serve relay를 거쳐 PC 런처에 도달하고, Host가 Process.Start/Stop을 직접 호출하지 않는지 확인한다.
5. 공용 8189 게임은 게임 서버만 시작·종료하고, 별도 ImageServer 포트 게임은 ImageServer→게임 서버 순으로 시작하고 게임 서버→ImageServer 순으로 함께 종료하는지 확인한다.
6. all-in-one 게임은 원본 패키지 entrypoint가 PC 브라우저 없이 실행되고, 카드의 실행/종료가 그 실행 묶음을 제어하는지 확인한다.
7. GameHub 코드가 ImageGen/Comfy endpoint, ImageGenProxy, Comfy WebSocket, 이미지 전용 JS asset을 호출·주입하지 않는지 확인한다. 기존 공식 ImageGen/Comfy 기능과 설정은 변경되지 않아야 한다.
8. 기존 MainActivity의 로컬 게임/원격 PC 폴더 게임/CloudSave/SAF/Comfy/ImageGen 관련 파일 변경이 없거나 진입 버튼 추가에만 한정된다.

## 13. 범위 밖

- PC 구현은 PC 저장소의 설계만 담당한다.
- Android main, 공식 릴리스, 버전, 서명키, APK는 변경하지 않는다.
- 구현은 이 설계가 work에서 승인된 뒤 Android work에서 수행한다.


## 14. 실행자가 그대로 옮길 수 있는 Android API/Bridge 계약

### 14.1 GameHubClient

GameHubClient는 RemoteHostStore.loadConnection()으로 기존 RemoteHostConnection을 가져온다. 새 TailscaleBridge, node state, login, 인증 저장소를 만들지 않는다.

~~~java
final class GameHubClient {
    List<GameHubSession> listGames(RemoteHostConnection host);
    GameHubSession registerFolder(RemoteHostConnection host, String rootId,
            String folderPath, String entryHtml);
    GameHubSession configure(RemoteHostConnection host, String gameId,
            JSONObject executionSettings);
    GameHubStartResult start(RemoteHostConnection host, String gameId);
    void stop(RemoteHostConnection host, String gameId);
    void remove(RemoteHostConnection host, String gameId);
}
~~~

각 method는 기존 RemoteHostClient의 JSON API transport를 사용한다. API path는 /v1/gamehub/*로 고정하고, PC 게임 파일의 실제 경로·bodyPort·ImageServer port를 Android에 저장하지 않는다.

### 14.2 SSE stream 연결을 위한 최소 transport 추가

기존 RemoteHostClient의 JSON API는 일반 요청 timeout이 20초이므로 장시간 SSE stream에 그대로 사용하면 안 된다. RemoteHostClient.java에 아래 additive helper 하나만 추가한다. 기존 requestJson/requestRaw/openGameResource/Comfy WebSocket 메서드는 변경하지 않는다.

~~~java
static HttpURLConnection openEventStream(
        Context context,
        RemoteHostConnection host,
        String path) throws Exception {
    HttpURLConnection connection =
            createTailscaleConnection(host, path, "GET", null, null);
    connection.setReadTimeout(0);
    connection.setRequestProperty("Accept", "text/event-stream");
    connection.setRequestProperty("Cache-Control", "no-cache");
    return connection;
}
~~~

GameHubEventStream은 전용 worker thread에서 응답을 열고 UTF-8 SSE frame의 event/data/comment 라인을 읽는다. event=snapshot 또는 event=update의 data JSON을 UI thread로 전달한다. 15~20초 comment heartbeat는 상태 변경 이벤트로 취급하지 않는다. 연결 오류 시 1, 2, 5, 10초로 재시도하고 연결이 복구되면 새 snapshot을 적용한다. Activity 종료 때 worker를 interrupt하고 connection.disconnect()를 호출한다.

### 14.3 GET/HEAD content와 fetch/XHR body

- GameHubWebViewClient.shouldInterceptRequest()는 현재 게임의 synthetic origin으로 향하는 GET/HEAD를 GameHubWebResourceBridge에 넘긴다.
- GameHubWebResourceBridge는 RemoteHostClient.openApiConnection()의 기존 Tailscale transport를 사용해 /v1/gamehub/games/{gameId}/content/{encodedPath}를 열고, 응답 stream을 WebResourceResponse로 직접 반환한다. 본문 전체를 메모리에 복사하지 않는다.
- WebView의 shouldInterceptRequest()는 POST body를 제공하지 않으므로 fetch/XHR는 gamehub-request-proxy.js가 처리한다. 기존 window.fetch와 XMLHttpRequest 원본을 보관하고, 동일 게임 origin에 대한 비-GET/HEAD 요청만 WMLHost.gameHubRequest()로 보낸다. 외부 origin 및 GET/HEAD는 원래 브라우저 경로를 유지.
- gameHubRequest()는 기존 RemoteHostClient.requestRawApiJsonEnvelope(context, host, path, method, bodyBytes, headers)를 사용해 원본 method, raw path/query, request headers, body bytes를 보존한다. 반환 envelope의 status/statusText/headers/bodyBase64를 JS fetch Response 및 XHR event 순서로 되돌린다. 기존 RemoteHostClient의 64 MiB response read limit을 그대로 사용하고 기존 transport method를 수정하지 않는다. 응답 JSON을 게임 API 의미로 해석하거나 재구성하지 않는다.
- 요청 path는 GameHubSession의 gameId에 고정한다. 페이지에서 다른 gameId를 지정할 수 없으며 기존 SAF root/file path 권한을 사용하지 않는다.

### 14.4 GameHub 전용 WebSocket

일반 웹게임이 WebSocket을 사용하는 경우만 GameHubWebSocketBridge를 사용한다. GameHub WebView에서 해당 게임의 content origin으로 발생한 WebSocket을 Tailscale 기존 RemoteHostConnection으로 연결하고, Host GameHubContentProxy의 WebSocket 전달부가 PC loopback 본체 서버로 연결한다. PC Host는 이미 app.UseWebSockets()를 사용 중이므로 별도 포트는 필요 없다.

RemoteHostClient.java에는 Comfy 전용 openComfyWebSocket()을 수정하지 않고, GameHub route path를 허용하는 additive openGameHubWebSocket() helper를 추가한다. WebSocket frame은 text/binary를 그대로 전달하고, 연결 close 시 양쪽 socket을 정리한다. GameHub WebSocket 경로는 게임 자체 WebSocket만 다룬다. 기존 Comfy WebSocket은 GameHub와 분리된 공식 기능이며 GameHub에서 호출하지 않는다.

### 14.5 GameHub의 이미지 생성 비관여 계약

GameHub에는 이미지 생성 전용 JavaScript interface, API 호출, document-start asset 또는 WebSocket 전달 기능을 제공하지 않는다. GameHub는 게임 페이지의 원본 리소스/API/WebSocket 요청만 게임 서버로 전달한다.

요청의 용도를 이미지 생성으로 판단하거나, 프롬프트·payload·응답을 가공하거나, 기존 PC ImageGen/Comfy route로 재전송하지 않는다. PC의 8189/8188은 이미 구성된 독립 이미지 생성 환경이며 각 게임이 자체 설정으로 사용한다.

기존 Android 공식 Comfy/ImageGen 기능과 기존 코드·assets는 이 설계 범위 밖이며 그대로 보존한다. GameHub 코드가 그 기능을 호출하거나 전역 모드/설정을 읽고 변경하지 않는다.

### 14.6 GameHub WebView storage 및 Activity lifecycle

- GameHubActivity는 main process에서 동작하지만 taskAffinity는 applicationId.gamehub로 분리한다.
- 각 Host gameId마다 고유한 HTTPS synthetic hostname을 쓴다: https://gamehub-{gameId}.localhost/. 다른 게임의 WebView storage와 origin이 겹치지 않는다.
- WebView instance는 GameHubActivity/GameHubSession이 소유한다. Activity 종료 시 WebView, SSE 및 해당 WebView에 매달린 게임 WebSocket만 닫는다.
- GameHub Activity 종료는 Host의 game stop API를 호출하지 않는다. 게임 프로세스 수명주기는 PC Host가 소유하고, 명시적인 카드 stop 명령만 종료한다.
- LauncherApplication, TailscaleBridge의 process/state directory 및 기존 Activity WebView storage를 변경하지 않는다.

## 15. 최종 변경 파일과 보존 파일

새 파일:

- GameHubActivity.java
- GameHubSession.java
- GameHubClient.java
- GameHubEventStream.java
- GameHubWebViewClient.java
- GameHubWebResourceBridge.java
- GameHubRequestBridge.java
- GameHubWebSocketBridge.java
- gamehub-request-proxy.js
- gamehub-websocket-proxy.js

기존 파일 변경은 정확히 다음만 허용한다.

- AndroidManifest.xml: GameHubActivity 선언
- MainActivity.java: 홈 진입 버튼 1개
- RemoteHostClient.java: openEventStream() 및 openGameHubWebSocket() additive helper 2개

기존 RemoteHostClient의 JSON, raw request, file resource, Comfy WebSocket method body와 timeout은 변경하지 않는다. RemotePcGameFolderPickerActivity, RemoteGameSessionContract, GameSessionActivity, RemoteHostStore, TailscaleBridge, ImageServerModeCoordinator, ImageGenService, 기존 image assets 및 기존 이미지 모드 화면은 수정하지 않는다.
