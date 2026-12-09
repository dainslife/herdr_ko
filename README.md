# Herdr

> **한국어 번역:** 이 저장소는 [herdrdev/herdr-app](https://github.com/herdrdev/herdr-app)의 비공식 한국어 번역판입니다.

Herdr는 터미널과 코딩 에이전트를 위한 데스크톱 앱입니다. 작업을 공간에 두고, 확인이 필요한 에이전트를 보고, 창을 닫아도 터미널은 계속 실행됩니다.

## 설치

### Linux 및 macOS

```sh
curl -fsSL https://releases.herdr.dev/app/install.sh | sh
```

Linux에는 데스크톱 세션과 정상 동작하는 Vulkan 드라이버가 필요합니다. macOS 빌드는 Apple Silicon용으로 제공되며, Intel Mac 사용자는 [소스에서 빌드](#build-from-source)할 수 있습니다. Linux 빌드는 x86-64와 ARM64입니다.

설치 스크립트는 Herdr를 앱에 추가하고 명령을 `~/.local/bin`에 넣습니다. 설치 스크립트가 요청하면 해당 폴더를 PATH에 추가하세요.
macOS에서 앱은 `~/Applications/Herdr.app`에 있습니다.
Apple Silicon에서 끌어서 놓기로 설치하려면 [Herdr.dmg](https://releases.herdr.dev/app/Herdr.dmg)를 내려받아 Herdr를 응용 프로그램 폴더로 끌어다 놓으세요.

macOS(Apple Silicon)에서는 [Homebrew](https://brew.sh/)로도 설치할 수 있습니다:

```sh
brew install --cask herdr-app
```

### Windows

curl과 tar가 설치된 x64 Windows(Windows 10 1803 이상)에서 PowerShell로 실행하세요:

```powershell
irm https://releases.herdr.dev/app/install.ps1 | iex
```

Herdr는 시작 메뉴에 나타납니다. 설치 스크립트는 `%LOCALAPPDATA%\Programs\herdr-app`을 사용자 PATH에 추가합니다. 새 터미널을 열어 적용하세요.

셸 및 PowerShell 설치 스크립트는 코드를 내려받아 실행합니다. 원한다면 [셸 설치 스크립트](distribution/install.sh) 또는 [PowerShell 설치 스크립트](distribution/install.ps1)를 먼저 읽어 보세요.
두 스크립트는 [herdr-core](https://github.com/herdrdev/herdr-core)가 없으면 함께 설치합니다.
앱은 사용할 수 없는 코어를 설치하거나 업데이트하도록 도울 수 있습니다.

Windows에서 Herdr를 제거하려면 **설정 → 앱 → 설치된 앱**을 사용합니다.
설정, 모드, herdr-core는 유지됩니다(herdr-core도 제거하려면 터미널을 닫고 `%LOCALAPPDATA%\Programs\herdr-core`를 삭제하세요).

## 작업 찾기

**공간**은 한 머신의 작업을 담으며, 보통 하나의 저장소에 모입니다. 각 공간에는 **탭**이 있습니다. 탭을 **페인**으로 분할해 터미널이나 모드 패널을 나란히 배치하세요.

이름 없는 공간은 첫 터미널의 폴더를 따릅니다. 이름이 계속 유지되길 원하면 공간이나 탭에 이름을 지정하세요.
새 탭은 포커스된 터미널의 폴더에서 시작합니다.

에이전트 사이드바는 다른 에이전트가 시작한 하위 에이전트를 포함해, 여러 공간의 에이전트를 하나의 목록으로 모읍니다.
상태를 보고하는 에이전트는 다음과 같이 표시됩니다:

- **작업 중:** 계속 작업하고 있습니다.
- **확인 필요:** 사용자의 입력을 기다립니다.
- **완료:** 다른 곳을 보는 동안 끝났습니다.
- **대기:** 작업 중이 아니거나, 이미 확인한 완료된 에이전트입니다.

에이전트를 클릭하면 해당 에이전트가 표시됩니다. 페인이 없는 하위 에이전트는 탭 위에 **미리보기**로 열립니다. 다른 작업과 나란히 두고 싶으면 탭으로 올리세요.
터미널 텍스트에 있는 실행 중인 터미널 주소를 Ctrl-클릭하면 미리 볼 수 있습니다. macOS에서는 Cmd-클릭을 사용하세요.
`t7` 같은 주소는 이 주소를 표시하는 터미널과 같은 머신에 있는 터미널을 뜻합니다. `vps/t7`은 다른 머신에 있는 터미널을 가리킵니다.

창은 터미널을 배치합니다. 코어는 터미널을 실행합니다.
창을 닫아도 터미널은 계속 실행됩니다. 페인이나 탭을 닫으면 그 안의 터미널이 종료됩니다.
재부팅이나 코어 충돌 후에도 코어가 유지하는 페인은 마지막 폴더로 돌아옵니다.
터미널에 재개 방법을 알려 주는 프로그램([OSC 7577](https://www.superlogical.com/rex/docs/build/program-resume), pi가 그렇습니다)은 그 자리에서 다시 시작합니다. 다른 페인은 새 셸을 받습니다.

## 다른 머신에서 작업하기

설정 → 머신에서 SSH 머신을 추가하거나, 사이드바의 ‘머신 추가’ 작업을 사용하세요.
SSH 구성에서 호스트를 고르거나 SSH가 해당 호스트에 접속하는 방법을 입력하세요.
그 머신의 공간은 터미널을 이 컴퓨터가 아닌 해당 머신에서 실행합니다.

각 머신은 공간, 탭, 분할을 자체 코어에 보관합니다. 연결된 화면은 이 구조와 실행 중인 터미널을 공유하지만, 포커스와 확대/축소는 각자 유지합니다.
원격 머신과 코어가 실행 중인 한, 로컬 창을 닫거나 노트북이 절전 상태가 되어도 원격 작업은 계속 실행됩니다.

## 내게 맞추기

명령 팔레트를 열어 이름으로 작업을 찾거나, 설정을 열어 글꼴, 색상, 소리 및 기타 항목을 변경하세요.
설정 > 모양에서는 터미널 줄 높이, 셀 너비, 스크롤 속도도 조정합니다. 모두 기본값은 100%이며, 레이아웃에서 `terminal_line_height` (0.8–2), `terminal_cell_width` (0.8–2), `terminal_scroll_speed` (0.1–5)로 재정의할 수 있습니다.
기본 제공 레이아웃은 Herdr, 터미널, Herdr 98입니다.
**레이아웃**은 창을 배치합니다. **모드**는 창의 패널, 메뉴, 대화 상자를 그리는 작은 JavaScript 프로그램입니다.

기본 제공 레이아웃이나 모드의 구조나 코드를 바꾸기 전에 복제하세요. 복제본은 사용자의 것으로 남고, Herdr는 시작할 때 기본 제공 파일을 업데이트합니다.
개인 레이아웃, 모드, 키 파일을 저장하면 창이 다시 불러옵니다.
편집이 잘못되면 마지막 정상 버전을 유지하고 오류를 보고합니다.

Ctrl+Shift+P는 모든 명령과 해당 키를 표시합니다(macOS에서는 Cmd+Shift+P). 키는 `keys.json`에서 변경할 수 있습니다. 이름과 타입이 있는 명령 인수용 JSON 객체를 포함한 형식은 모드 가이드의 [키 섹션](defaults/AGENTS.md#keys-keysjson)을 참고하세요.

macOS에서 Cmd+A는 터미널의 화면 전체와 스크롤백을 선택해 Cmd+C를 바로 누를 수 있게 합니다.
vim 등 대체 화면 앱에서는 해당 화면만 선택합니다.
Linux와 Windows에서는 Ctrl+A를 셸에 그대로 둡니다. 원하면 `keys.json`에서 `terminal.select_all`을 바인딩하세요.

[레이아웃과 모드](docs/mods.md) · [명령](docs/commands.md)

## 업데이트와 개인정보

설정 → 업데이트에서 자동, 알림만, 끄기를 선택할 수 있습니다. 자동은 매시간 확인하고 업데이트를 내려받아 종료하거나 재시작할 때 적용합니다. 알림만은 매시간 확인하고 내려받을 시점과 재시작할 시점을 직접 선택합니다. 끄기는 ‘지금 확인’을 클릭할 때만 확인합니다. 업데이트 중에도 터미널은 계속 실행됩니다.
패키지 관리자는 `HERDR_APP_NO_UPDATE=1`을 설정해 앱 내 업데이트를 비활성화할 수 있습니다.
macOS에서 Finder나 Dock으로 실행하면 셸 환경 변수를 상속하지 않습니다. GUI 설치(Homebrew 캐스크 포함)의 자동 업데이트를 끄려면 `settings.json`에 `"updates": "off"`를 설정하세요.
새로운 기능은 일부 업데이트 후에 표시되며 명령 팔레트에서도 열 수 있습니다.
소스에서 빌드한 앱은 스스로 업데이트하지 않습니다.

익명 사용 데이터(텔레메트리) 수집은 릴리스 빌드에서는 기본으로 켜져 있습니다. 설정 → 개인정보에서 끄세요.
모드는 샌드박스로 격리된 확장 기능이 아니라 신뢰된 코드입니다. 다른 사람의 모드를 설치하기 전에 [보안 및 개인정보](docs/security.md)를 읽어 보세요.

## 에이전트용

```sh
herdr-app --skill
```

창을 제어하는 에이전트 가이드를 출력합니다. herdr-core 스킬이 에이전트를 이곳으로 안내합니다.
프로그램 실행과 조정에는 herdr-core를 사용하고, 화면 변경에는 앱을 사용하세요.

```sh
herdr-app ls
herdr-app status
herdr-app commands
```

처음 두 명령은 열린 창을 검사합니다. 명령 목록은 창이 없어도 동작합니다.
인수는 [명령 참조](docs/commands.md)를 참고하세요.

<a id="build-from-source"></a>
## 소스에서 빌드

버그 신고, 모드 API 요청, 코드 기여에 대해서는 [기여하기](CONTRIBUTING.md)를 참고하세요.

이 저장소를 서브모듈과 함께 클론하세요. [CI](.github/workflows/ci.yml)에서 사용하는 Rust 1.95.0과 Zig 0.16.0을 사용합니다.
Linux에는 해당 워크플로에 나열된 개발 패키지가 필요합니다.

```sh
git clone --recurse-submodules https://github.com/herdrdev/herdr-app.git
cd herdr-app
just build
just test
just install
```

이 레시피를 사용하려면 [just](https://github.com/casey/just)를 설치하세요.
플랫폼 설치 스크립트는 릴리스를 빌드하고 앱을 데스크톱에 추가합니다.
Linux에서는 이 체크아웃을 링크하므로 체크아웃을 그대로 두세요.
새 빌드를 사용하려면 Herdr를 종료했다가 다시 여세요.

문서 검사에는 [Bun](https://bun.sh)도 필요합니다. `just docs-check`는 생성된 페이지와 CLI 예제를 검사하고, `just docs-generate`는 참조 페이지를 새로 고칩니다.

Windows, Linux, macOS에서 그리기 변경을 비교하려면 각 빌드에 동일한 고정 워크로드를 실행하세요:

```sh
python scripts/bench.py --bin <app executable> --set spinners --seconds 20
```

실행기는 PATH에 `hc`가 있어야 하며, 스크립트를 실행하는 Python 실행 파일을 사용합니다. 실행 설정, 카운터, 결과가 담긴 고유한 산출물 폴더를 출력한 뒤, 자체 앱과 터미널, 코어를 중지합니다. 모든 세트는 Python 픽스처 프로그램을 사용합니다. 기본 세트의 TUI 워크로드는 기존 `btop` 측정을 대체합니다. `--only spinners`는 조용한 네이티브 스피너 시나리오만 측정합니다. `--set titles`는 메인 레이아웃에서 접두사 뒤에 스피너가 도는 제목(`π ⠹ task`)을 가진 에이전트 여덟 개를 실행합니다. 창을 보이게 유지하고 디스플레이를 깨운 상태로 두며, 같은 창 활동과 디스플레이 설정으로 비교하세요. 비활성 창은 더 낮은 속도로 그릴 수 있습니다. Windows는 각 측정 경계에서 가시성, 포그라운드 활동, 디스플레이 Hz를 기록합니다. 다른 플랫폼에서는 이 관측값을 사용할 수 없음으로 표시합니다. 가시성은 가려짐을 입증하지 않습니다. 그리기는 창 렌더 호출입니다. 렌더-페인트 경과 시간 측정은 장면 마무리, 백엔드 그리기, 업로드, 화면 표시 전에 멈춥니다. OS 프로세스 CPU 시간과는 별개입니다. 둘 모두 실제 화면 표시나 FPS HUD가 계산한 MAX FPS를 측정하지 않습니다.

`python scripts/bench_compare.py ghostty --root <artifact folder>`는 macOS 비교에 해당 실행의 가짜 에이전트를 재사용합니다. 벤치마크 검사: `python -m unittest discover -s scripts -p test_bench.py`.
