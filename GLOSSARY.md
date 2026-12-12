# Korean termbase — herdr_ko

Single source of truth for user-facing Korean in this fork. Read this before
translating any string. Add a row **before** using a new rendering; do not
invent a synonym because it reads better in one sentence.

A row's Korean column is the approved rendering for UI and docs. The
"Meaning in Herdr" column is behavioral: it says what the thing does in this
product, not what a dictionary says. If a string's context does not match that
meaning, stop and fix the glossary first.

## How to add a term

1. Find the behavior: `rg` the English term in `defaults/AGENTS.md`,
   `src/commands.rs`, `src/settings.rs`, and `docs/`; read the code path if the
   action has consequences.
2. Write one line that a Korean reader could act on.
3. Pick the rendering in this order: established Korean IT term, established
   loanword, descriptive phrase, keep English.
4. Add the row with rejected alternatives, then apply it everywhere and run a
   concordance check.

## Core model

| English | Korean | Meaning in Herdr | Avoid / note |
|---|---|---|---|
| Herdr | Herdr | Product name. | 허더; keep Latin. |
| herdr-app | herdr-app | The executable/window; `Herdr 앱` in prose. | 허더 앱. |
| herdr-core | herdr-core | Background runtime that owns terminals; `코어` after first mention. | `hc` is its CLI, not a synonym. |
| hc | hc | herdr-core's command line. | 에이치씨. |
| space | 공간 | A machine-bound work area holding tabs. | 워크스페이스, 작업 영역. |
| workspace | 워크스페이스 | A broader work area in upstream Herdr/docs; this app's term is `space`. | 공간 (for this app's space). |
| tab | 탭 | A group of panes inside a space. | 창. |
| pane | 페인 | A split region showing one terminal or one mod. | 팬, 창, 패널. |
| panel | 패널 | A mod-drawn block such as Files, Changes, or the sidebar. | 페인. |
| terminal | 터미널 | The PTY-backed process view. | 콘솔, 셸. |
| shell | 셸 | The program running inside a terminal. | 터미널. |
| agent | 에이전트 | A coding-agent process such as Claude Code or Codex. | AI, 어시스턴트. |
| helper | 도우미 | A sub-agent started by another agent. UI word. | 하위 에이전트, 헬퍼. |
| sub-agent | 하위 에이전트 | The same concept in technical/docs prose. | 도우미 (UI only). |
| worker | 하위 에이전트 | The same concept in the agent skill; do not use a third word. | 작업자. |
| person | 사용자 | The human using Herdr. | 사람 (in docs, okay). |
| layout | 레이아웃 | The JSON arrangement of the window. | 테마. |
| mod | 모드 | A JavaScript UI extension loaded by the app. | 플러그인, 확장; this is not "mode". |
| frame | 프레임 | An app-owned screen: welcome, settings, palette, feedback, what's new. | 창. |
| machine | 머신 | A computer running its own core, local or over SSH. | 호스트; 컴퓨터 (except `이 컴퓨터`). |
| host | 호스트 | An entry in the person's SSH config. | 머신. |
| session | 세션 | An agent or core session. | 턴. |
| turn | 턴 | Core's progress counter: it rises when a terminal stops working. | 대화 턴; use `작업 턴` in docs when ambiguous. |
| worktree | 워크트리 | A Git worktree. | 작업 폴더. |
| repository | 저장소 | A Git repository. | 리포. |
| branch | 브랜치 | A Git branch. | 가지. |
| commit | 커밋 | A Git commit; also the Commit button. | 기록. |
| diff | 변경 내용 | The code difference shown in Changes; `diff` stays in code. | 차이. |
| folder | 폴더 | A filesystem folder shown in the UI. | 디렉터리. |
| directory | 디렉터리 | A filesystem directory in technical prose. | 폴더 (when the UI says folder). |
| file | 파일 | A filesystem file. | 문서. |
| path | 경로 | A filesystem path. | 주소. |
| app home | 앱 홈 | The app's config folder (`~/.config/herdr-app`). | 설정 폴더. |
| core document | 코어 문서 | The layout/session document kept by herdr-core. | 서버 문서. |
| mark unread | 확인하지 않음으로 표시 | Lower `herdr.seen` so a finished agent looks unread. | 읽지 않음 (use the glossary `seen`). |
| installer | 설치 스크립트 / 설치 관리자 | Shell/PowerShell script vs the app's installer/updater. | 인스톨러. |
| release manifest | 릴리스 매니페스트 | The JSON describing a downloadable release. | 배포 목록. |
| notarization | 공증 | Apple's notarization step. | 노터리제이션. |
| core | 코어 | Short for herdr-core in prose. | 서버 (a core is not only a server). |
| client | 클라이언트 | A window or app connected to a core. | 사용자. |
| server | 서버 | A process serving clients. | 코어 (unless it really is herdr-core). |

## Actions and states

| English | Korean | Meaning in Herdr | Avoid / note |
|---|---|---|---|
| working | 작업 중 | The agent is busy. | 실행 중 (too generic). |
| blocked / needs you | 확인 필요 | Waiting for the person's input. | 차단됨, 블록됨. |
| done | 완료 | Finished while the person was looking elsewhere. | 끝남. |
| idle | 대기 | Not working, or a finished agent the person has seen. | 유휴 (too formal). |
| close | 닫기 | Closing a pane/tab/space ends its terminals. | 종료 (when the process ends). |
| kill | 종료 | Ending a terminal process and its sub-agents. | 닫기. |
| quit | 종료 | Closing the app; terminals keep running. | 모두 종료. |
| restart | 재시작 | Restarting the app or core; terminals keep running. | 다시 열기. |
| split | 분할 | Splitting a pane right or down. | 나누기. |
| focus | 포커스 | Keyboard focus on a pane or control. | 선택. |
| rename | 이름 변경 | Renaming a space, tab, pane, or machine. | 이름 바꾸기. |
| right-click | 오른쪽 클릭 | The macOS/Windows secondary click. | 우클릭 (in prose, okay). |
| send back | 되돌리기 | Returning a parked terminal to its parent. | 보내기. |
| resize | 크기 조절 | Dragging a pane border or resizing a window. | 크기 변경. |
| move | 이동 | Moving a space, tab, or window. | 옮기기. |
| swap | 교환 | Swapping a pane with its neighbor. | 바꾸기. |
| duplicate | 복제 | Cloning a layout or mod. | 복사 (clipboard). |
| reset | 초기화 | Returning a layout, zoom, or screen to its default. | 리셋. |
| select | 선택 | Selecting a terminal, agent, or item. | 지정. |
| selection | 선택 영역 | The selected cells or text. | 셀렉션. |
| scroll | 스크롤 | Scrolling a terminal's history view. | 스크롤링. |
| find | 찾기 | The Find bar/menu or a terminal search. | 검색 (generic search). |
| find bar | 찾기 바 | The terminal search bar. | 검색 바. |
| preset | 프리셋 | A built-in theme or layout preset. | 사전 설정. |
| label | 레이블 | A terminal label (`herdr.*`) or a display label. | 라벨. |
| generation | 세대 | A core/protocol release generation. | 세대수. |
| search | 검색 | A generic search action or feature. | 찾기 (Find). |
| detach | 분리 | Closing the client while terminals keep running. | 연결 끊기 (that is the network event). |
| attach / connect | 연결 | Connecting a client to a core or machine. | 붙이기. |
| reconnect | 다시 연결 | Re-establishing a dropped connection. | 재접속. |
| resume | 재개 | Starting a supported agent session again. | 복원 (that is layout/state). |
| restore | 복원 | Restoring a layout, window, or saved state. | 재개. |
| park | 페인에서 내리기 | Removing a terminal's pane while it keeps running. | 닫기, 종료. |
| keep | 페인에 올리기 | Giving a running terminal without a pane a pane. | 유지. |
| settle | 목록에서 치우기 | Putting a tab out of the lists while it keeps running. | 최소화 (except the win98 theme maps Minimize to settle). |
| peek | 미리보기 | A temporary view of a terminal over the tab. | 엿보기. |
| pin | 고정 | Keeping an agent at the top of the agent lists. | 즐겨찾기. |
| seen | 확인함 | The last turn a person looked at. | 읽음. |
| attention | 알림 | The sound/notification when an agent needs you or finishes. | 주의. |
| error | 오류 | A failure shown to the person. | 에러 (UI); logs keep `error`. |
| login needed | 로그인 필요 | A machine needs an SSH/login step. | 로그인 요구. |
| warning | 경고 | A non-fatal caution. | 주의. |

## UI and docs chrome

| English | Korean | Meaning in Herdr | Avoid / note |
|---|---|---|---|
| settings | 설정 | The Settings screen or `settings.json`. | 환경 설정. |
| Look (settings section) | 모양 | The appearance, font, and theme section. | 화면 (too broad). |
| Services | 서비스 | The macOS Services submenu. | 서비스 메뉴. |
| Hide Others | 기타 가리기 | The macOS menu item. | 다른 앱 가리기. |
| Show All | 모두 보기 | The macOS menu item. | 전부 보기. |
| Keys | 키 | Palette entry for keyboard shortcuts; menu uses `키보드 단축키`. | 키 설정 (too broad). |
| option | 옵션 | A layout or UI choice. | 설정값. |
| gap / pane gaps | 간격 / 페인 간격 | Space between split panes. | 여백. |
| space marks | 공간 표시 | How spaces are marked: color or letter. | 공간 마크. |
| show / folded | 표시 / 접힘 | Whether helpers are expanded or folded. | 보이기 / 접기. |
| keybinding | 키 바인딩 | The binding between a key and a command. | 단축키 (use for the key itself). |
| shortcut | 단축키 | A key combination the person presses. | 키 바인딩. |
| prefix key | 프리픽스 키 | The tmux-style leader key. | 접두 키. |
| command palette | 명령 팔레트 | The searchable list of every command. | 커맨드 팔레트. |
| What's new | 새로운 기능 | The release-highlights screen. | 새 소식. |
| Welcome | 환영합니다 | The first-run screen. | 시작 화면 (in prose, okay). |
| Go to / Picker | 이동 | The tab/space/agent jump list. | 피커. |
| Changes (panel) | 변경 사항 | The diff view of what agents changed. | 변경점. |
| overlay | 오버레이 | A window layer above the layout. | 팝업 (a popup is one kind). |
| popup | 팝업 | A small positioned overlay. | 창. |
| dialog | 대화 상자 | A modal window. | 다이얼로그. |
| notification / toast | 알림 | A corner notice or toast. | 토스트 (in code only). |
| float | 플로팅 창 | A floating pane or block. | 떠 있는 창. |
| sidebar | 사이드바 | The left panel holding spaces, agents, machines. | 측면 패널. |
| rail | 레일 | The folded sidebar strip. | 막대. |
| tab bar | 탭 바 | The row of tabs. | 탭 줄. |
| title bar | 제목 표시줄 | The window title area. | 타이틀 바. |
| taskbar | 작업 표시줄 | The win98 theme's tab strip. | 태스크바. |
| desktop | 데스크톱 | The win98 theme's background. | 바탕 화면. |
| window | 창 | An OS window; not a pane. | 페인. |
| screen | 화면 | What is visible now. | 창. |
| appearance | 화면 모드 | Light, Dark, or System. | 모양 (reserved for the Look section). |
| theme | 테마 | A color preset. | 레이아웃. |
| font | 글꼴 | A typeface. | 폰트 (in code only). |
| font weight | 글꼴 두께 | The terminal font's weight. | 폰트 굵기. |
| line height | 줄 높이 | Terminal line height. | 행 높이. |
| cell width | 셀 너비 | Terminal cell width. | 문자 폭. |
| interface font | 인터페이스 글꼴 | The UI font, distinct from the terminal font. | UI 폰트. |
| in use | 사용 중 | The selected font or setting. | 사용됨. |
| ready / available | 준비 완료 / 업데이트 가능 | Update states. | 준비됨. |
| draft | 초안 | An agent-drafted message. | 드래프트. |
| zoom (pane) | 최대화 | `pane.zoom` fills the tab with one pane. | 확대, 줌. |
| zoom (app) | 화면 확대/축소 | `app.zoom_in/out` scales the whole UI. | 페인 최대화. |
| actual size | 실제 크기 | Reset the app zoom to 100%. | 원래 크기; palette may say `확대/축소 초기화` for the same command. |
| close window | 창 닫기 | Closes the window; terminals keep running. | 앱 종료. |
| minimize | 최소화 | Minimizes the window or the win98 tab. | 치우기 (except the theme's mapping). |
| maximize | 최대화 | Maximizes the window; do not confuse with pane.zoom. | 확대. |
| update | 업데이트 | Downloading and applying a new build. | 업그레이드. |
| update mode | 업데이트 방식 | Automatic, Notify only, or Off. | 업데이트 모드 (ambiguous with mod). |
| automatic | 자동 | Check and install automatically. | 오토. |
| notify only | 알림만 | Check but let the person choose. | 알림 전용. |
| off | 끄기 | Disabled. | 꺼짐. |
| install | 설치 | Installing the app or core. | 셋업. |
| uninstall | 제거 | Removing the app or core. | 삭제 (files) / 제거 (app). |
| release | 릴리스 | A published version. | 배포 (the act). |
| build | 빌드 | A compiled artifact. | 버전. |
| version | 버전 | A version number. | 빌드. |
| changelog | 변경 사항 | The list of changes. | 체인지로그. |
| release notes | 릴리스 노트 | User-facing notes for a release. | 변경 로그. |
| telemetry | 사용 데이터 | Anonymous usage data; first mention `익명 사용 데이터(텔레메트리)`. | 추적, 감시. |
| feedback | 피드백 | The Send feedback screen. | 의견. |
| privacy | 개인정보 | The Privacy settings section. | 프라이버시. |
| herd | 기기 그룹 | The person's linked computers and phone in Herdr Cloud; `Your herd` = `내 기기 그룹`. | 무리, 허드. |
| device | 기기 | A computer or phone that joined the herd. | 장치. |
| invite | 초대 | A one-time code that adds a device to the herd. | 초대장. |
| relay | 릴레이 | The hosted server that carries herd traffic. | 중계 서버. |
| admin | 관리자 | A herd member who can invite devices and change access. | 어드민. |
| access | 접근 권한 | Which machines a herd device can reach; Full/Limited access. | 액세스. |
| fingerprint | 지문 | The key fingerprint shown for a herd device. | 핑거프린트. |
| quarantine | 격리 | A device kept out of sync after a network conflict. | 검역. |
| end-to-end encryption | 종단 간 암호화 | Herd traffic that only its devices can read. | E2E 암호화. |
| system notification | 시스템 알림 | A notification the OS shows outside Herdr. | 데스크톱 알림. |
| in-app notification | 앱 내 알림 | A notification Herdr draws itself. | 인앱 알림. |
| sound / alert sound | 소리 / 알림음 | The done/blocked sound in Settings › Alerts. | 사운드. |
| on | 켜기 | A switch or choice that is enabled; pairs with `off` = 끄기. | 켜짐. |
| download | 다운로드 | Fetching an app or core release. | 내려받기. |
| test notification | 시험 알림 | The Send a test notification row in Settings › Alerts. | 테스트 알림. |
| self-hosted | 자체 호스팅 | A herd relay run by the person, not Herdr Cloud. | 자체 서버. |
| one-time code | 일회용 코드 | An invite code that joins one device. | 1회용 코드. |
| invite code | 초대 코드 | The code or `hc join` command pasted to join a herd. | 초대 번호. |

## Platform and protocol

| English | Korean | Meaning in Herdr | Avoid / note |
|---|---|---|---|
| API | API | Application programming interface. | 에이피아이. |
| CLI | CLI | Command-line interface. | 씨엘아이. |
| PTY | PTY | Pseudo-terminal. | 가상 터미널 (in explanatory prose). |
| SSH | SSH | Secure Shell connection. | 시큐어 셸. |
| WSL | WSL | Windows Subsystem for Linux. | 리눅스 하위 시스템. |
| GPU | GPU | Graphics processor. | 그래픽 카드 (when literal). |
| JSON | JSON | Data format. | 제이슨. |
| YAML | YAML | Data format. | 야믈. |
| URL | URL | Web address. | 링크 (when it is a link). |
| OSC / ANSI / CSI | OSC / ANSI / CSI | Terminal control sequences; keep the acronyms. | 오에스씨. |
| endpoint | 엔드포인트 | A network/API address. | 끝점. |
| socket | 소켓 | The local control socket. | 포트. |
| protocol | 프로토콜 | The client/core wire protocol. | 규약. |
| viewport | 뷰포트 | The visible terminal area. | 화면 (too broad). |
| scrollback | 스크롤백 | History above the viewport. | 스크롤 기록. |
| alternate screen | 대체 화면 | The full-screen TUI buffer. | 보조 화면. |
| wide character | 전각 문자 | Double-width CJK/Hangul glyphs. | 넓은 글자. |
| glyph | 글리프 | A drawn character shape. | 문자 (too broad). |
| ligature | 합자 | Joined character shapes in a font. | 연결자. |

## Proper names and values to keep

Keep these verbatim in UI and docs:

- Products: `Herdr`, `Herdr 98`, `Claude Code`, `Codex`, `Cursor`, `OpenCode`,
  `Grok`, `Pi`, `Gemini`, `Copilot`, `Kimi`, `Crush`, `Amp`.
- Runtime: `herdr-app`, `herdr-core`, `hc`, `GPUI`, `QuickJS`, `Ghostty`,
  `Nerd Font`.
- Platforms: `macOS`, `Linux`, `Windows`, `WSL`, `SSH`, `Homebrew`, `Nix`,
  `mise`, `Vulkan`.
- Files and keys: `settings.json`, `keys.json`, `layouts/`, `mods/`,
  `frame/`, `AGENTS.md`, `herdr.d.ts`, `gpui-kit.d.ts`.
- Fonts and themes: `Geist`, `JetBrains Mono`, `Pretendard`, `PxPlus IBM VGA
  8x16`, `atom-one-dark`, `graphite`, `ink`, `moss`, `win98`.
- Key names: `Ctrl`, `Cmd`, `Option`, `Super`, `Shift`, `Alt`, `Fn`, `Esc`,
  `Page Up`, `Page Down`, `Enter`, `Tab`.

## High-risk phrases

Translate the consequence, not the verb alone.

| Source | Korean |
|---|---|
| Close a space and end its terminals. | 공간을 닫으면 터미널이 종료됩니다. |
| Close the window; terminals keep running. | 창을 닫아도 터미널은 계속 실행됩니다. |
| Quit Herdr; your terminals keep running. | Herdr를 종료해도 터미널은 계속 실행됩니다. |
| End a terminal and its sub-agents. | 터미널과 하위 에이전트를 종료합니다. |
| Park: take the pane away; it keeps running. | 페인에서 내리지만 계속 실행됩니다. |
| Settle: out of the lists, still running. | 목록에서 치워지지만 계속 실행됩니다. |
| Peek at a running terminal over the tab. | 실행 중인 터미널을 탭 위에 미리보기로 표시합니다. |
| Blocked / Needs you: waiting for the person. | 사용자의 입력을 기다리는 상태입니다. |
| Detach: close the client; terminals keep running. | 클라이언트를 분리해도 터미널은 계속 실행됩니다. |
| Resume the agent session. | 에이전트 세션을 다시 시작합니다. |
| Restore the saved layout. | 저장된 레이아웃을 복원합니다. |
| Updates apply on quit or restart. | 업데이트는 종료하거나 재시작할 때 적용됩니다. |
| Share anonymous usage data. | 익명 사용 데이터를 공유합니다. |
| Send feedback with screenshots. | 메시지와 스크린샷을 포함해 피드백을 보냅니다. |

## Open decisions

These are the current choices. Change them only with the user's approval, and
update every occurrence in the same commit.

- `space` → `공간` (shorter than `작업 공간`; docs may explain `공간(space)`).
- `pane` → `페인` (avoids confusion with `팬`/fan; matches developer usage).
- `mod` → `모드`. When `mode` means a setting choice, prefer `방식` (for
  example `업데이트 방식`); standard compounds such as `화면 모드` keep `모드`.
- `turn` → `턴`; docs may say `작업 턴` because it is core's progress counter,
  not a chat turn.
- `win98/**` game text (Mines, Solitaire, dialogs) stays English for now; it is
  a period pastiche. Translate only its window chrome if the user asks.
- `Herdr` stays Latin; read it as `허더` for particles (`Herdr를`, `Herdr가`),
  but do not write it as `허더`.
