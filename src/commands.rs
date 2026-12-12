//! Every command the app runs, defined once. Keys, menus, mods and
//! `herdr-app do` all run these; key checks, `herdr-app commands` and the docs come
//! from this list. Mods' own commands are `<mod>.<command>`.

use serde_json::{Value, json};

pub struct Arg {
    pub name: &'static str,
    pub required: bool,
}

pub struct Command {
    pub name: &'static str,
    pub args: &'static [Arg],
    pub about: &'static str,
}

const fn req(name: &'static str) -> Arg {
    Arg { name, required: true }
}

const fn opt(name: &'static str) -> Arg {
    Arg { name, required: false }
}

const fn cmd(name: &'static str, args: &'static [Arg], about: &'static str) -> Command {
    Command { name, args, about }
}

pub const COMMANDS: &[Command] = &[
    // What exists.
    cmd("space.new", &[opt("name"), opt("folder"), opt("tab"), opt("argv"), opt("task"), opt("machine"), opt("focus")],
        "공간을 만들며 다음을 지정합니다: 이름(기본값: 없음, 첫 터미널이 있는 곳을 따라 정해집니다), 터미널이 시작할 폴더(기본값: 포커스된 터미널의 폴더), 첫 탭의 이름(기본값: 없음, 번호로 표시됩니다), 선택적으로 에이전트(argv)와 그 첫 메시지(task), 공간이 있는 머신(`hc machine ls`; 기본값: 키와 클릭은 포커스된 공간의 머신, 스크립트에서는 이 컴퓨터; 빈 문자열: 이 컴퓨터; 터미널은 folder가 없으면 그 머신의 홈에서 시작). 만들자마자 표시됩니다. focus를 false로 하면 표시 중인 공간과 탭을 유지합니다(표시 중인 공간이 없으면 새 공간을 표시합니다)."),
    cmd("space.close", &[opt("id"), opt("confirmed")], "공간을 닫고 그 터미널을 종료합니다(confirmed가 true가 아니면 먼저 확인을 구합니다)."),
    cmd("space.rename", &[opt("id"), opt("name")], "공간 이름을 바꿉니다(이름이 없으면 사용자에게 묻습니다. 빈 이름: 다시 첫 터미널이 있는 곳을 따라 이름이 정해집니다)."),
    cmd("space.move", &[req("id"), req("index")], "공간을 지정한 위치로 이동합니다(1 = 맨 앞)."),
    cmd("tab.new", &[opt("name"), opt("space"), opt("folder"), opt("argv"), opt("task"), opt("mod"), opt("props"), opt("focus")],
        "공간에 탭을 만듭니다(기본값: 선택된 공간. 이름의 기본값: 없음, 번호로 표시됩니다). 탭에는 folder에서 시작하는 터미널을 두며, folder의 기본값은 포커스된 터미널의 폴더입니다. 선택적으로 에이전트(argv)를 실행하며 첫 메시지(task)를 전달합니다. 또는 모드를 탭의 유일한 페인으로 둡니다(`mod`, 그 `props`: 파일, 보드). 만들자마자 표시됩니다. focus를 false로 하면 해당 공간의 맨 뒤에 추가하고 표시 중인 공간과 대상 공간에서 선택된 탭을 유지합니다. 열린 공간이 없을 때 사용자가 새 탭을 만들면 공간이 시작됩니다(space.new와 같음)."),
    cmd("tab.close", &[opt("id"), opt("confirmed")], "탭을 닫고 그 터미널을 종료합니다."),
    cmd("tab.rename", &[opt("id"), opt("name")], "탭 이름을 바꿉니다(이름이 없으면 사용자에게 묻습니다. 빈 이름: 다시 번호로 표시됩니다)."),
    cmd("tab.move", &[opt("id"), opt("index"), opt("by")], "탭(id가 없으면 활성 탭)을 해당 공간의 위치로 이동합니다(1 = 맨 앞). 또는 `by`로 왼쪽(-)이나 오른쪽(+)에 놓고, 양끝을 넘으면 반대편으로 이어집니다."),
    cmd("pane.split", &[req("direction"), opt("pane"), opt("argv"), opt("mod"), opt("props")], "페인(기본값: 포커스된 페인)을 \"right\" 또는 \"down\"으로 분할하고 새 터미널을 둡니다. 또는 모드(`mod`, 그 `props`)를 옆에 둡니다."),
    cmd("pane.close", &[opt("pane")], "페인을 닫고 그 터미널을 종료합니다."),
    cmd("terminal.open", &[opt("argv"), opt("folder"), opt("place"), opt("name")], "터미널을 시작합니다. 새 탭(place \"tab\", 기본값)으로 열거나, 포커스된 페인의 \"right\"/\"down\"에 엽니다."),
    cmd("terminal.keep", &[req("terminal"), opt("place")], "페인이 없는 실행 중 터미널(하위 에이전트)을 페인에 올립니다: 새 탭, 또는 \"right\"/\"down\"."),
    cmd("terminal.park", &[req("terminal")], "터미널을 페인에서 내리고 코어의 keep을 끕니다. 터미널은 계속 실행됩니다(하위 에이전트는 다시 부모 아래에 표시됩니다)."),
    cmd("terminal.right_click", &[req("to"), opt("terminal")], "터미널(기본값: 포커스된 터미널)의 프로그램이 마우스를 가져갈 때 오른쪽 클릭이 전달될 곳을 정합니다: \"program\" 또는 \"menu\"(Herdr 메뉴, 기본값). Shift+오른쪽 클릭은 항상 메뉴입니다."),
    cmd("terminal.pin", &[req("terminal"), req("pinned")], "에이전트를 에이전트 목록 맨 위에 고정하거나(pinned true) 고정을 해제합니다(false). 고정 상태는 터미널에 함께 저장되어 모든 Herdr 클라이언트에 표시되고, 터미널이 종료되면 함께 사라집니다."),
    cmd("terminal.kill", &[req("terminal")], "터미널과 그 하위 에이전트를 종료합니다. 첫 하위 에이전트에 페인이 있거나 herdr.space 레이블이 있는 분기는 종료하지 않습니다. 코어의 상위 수명 규칙은 그대로 적용됩니다."),
    // What you see.
    cmd("space.select", &[opt("index"), opt("id")], "공간을 표시합니다(위치 또는 id)."),
    cmd("space.next", &[], "다음 공간을 표시합니다."),
    cmd("space.prev", &[], "이전 공간을 표시합니다."),
    cmd("tab.select", &[opt("index"), opt("id")], "탭을 표시합니다(공간 내 위치 또는 id)."),
    cmd("tab.settle", &[opt("id")], "이 화면에서 탭을 목록 밖으로 치웁니다(기본값: 표시 중인 탭). 계속 실행되며, 탭을 표시하거나 그 안의 에이전트가 사용자의 입력을 기다리면 다시 나타납니다."),
    cmd("tab.unsettle", &[opt("id")], "치운 탭을 다시 목록에 표시합니다."),
    cmd("tab.next", &[], "다음 탭을 표시합니다."),
    cmd("tab.prev", &[], "이전 탭을 표시합니다."),
    cmd("pane.zoom", &[opt("pane")], "이 페인을 탭 전체에 최대화합니다. 다시 실행하면 모든 페인을 표시합니다."),
    cmd("pane.rename", &[opt("pane"), opt("name")], "페인 이름을 지정합니다(기본값: 포커스된 페인. 이름이 없으면 사용자에게 묻습니다. 빈 이름: 다시 이름이 없어집니다)."),
    cmd("pane.focus", &[opt("pane"), opt("terminal")], "페인(또는 터미널을 표시하는 페인)에 포커스합니다."),
    cmd("pane.go", &[req("direction")], "\"left\", \"right\", \"up\", \"down\" 방향에 있는 페인 또는 포커스 가능한 모드로 포커스를 이동합니다."),
    cmd("pane.resize", &[req("direction"), opt("pane"), opt("px")], "페인(기본값: 포커스된 페인)의 경계를 \"left\", \"right\", \"up\", \"down\" 방향으로 px(기본값 40)만큼 옮깁니다. 구분선을 드래그하는 것과 같습니다."),
    cmd("pane.swap", &[opt("direction"), opt("pane"), opt("target")], "페인(기본값: 포커스된 페인)을 해당 방향의 이웃 페인과 교환하거나, 같은 탭의 다른 페인(target)과 교환합니다. direction 또는 target 중 하나만 지정합니다."),
    cmd("terminal.peek", &[req("terminal")], "실행 중인 터미널을 탭 위에 미리보기로 표시합니다. 탭으로 올리기와 닫기 컨트롤이 있습니다."),
    cmd("terminal.show", &[opt("terminal"), opt("pane")], "터미널을 지정한 페인의 원래 터미널 대신 임시로 표시합니다(터미널을 생략하면 원래대로 돌아갑니다)."),
    cmd("terminal.select_all", &[opt("terminal")], "터미널(기본값: 포커스된 터미널)의 화면과 스크롤백 전체를 선택해 복사할 수 있게 합니다. 대체 화면에서는 그 화면만 선택합니다."),
    cmd("terminal.select", &[opt("terminal"), opt("at"), opt("to"), opt("mode")], "터미널 선택 영역을 시작합니다(기본값: 포커스된 터미널). 기존 선택 영역은 대체됩니다. at은 기본값이 \"cursor\"이며 {row, col}을 받습니다. 셀은 0부터 세고, 행은 활성 화면을 포함한 기록의 맨 위부터 셉니다. mode는 \"cell\"(기본값), \"word\", \"line\"입니다(더블 클릭/트리플 클릭과 같음). to: {row, col}을 주면 끝점이 정확히 그 위치로 정해지고 보기가 to를 따라갑니다. to와 함께 line 모드를 쓰면 화면의 행 전체를 선택합니다. 모드(mods)는 focused().selection 또는 terminals()에서 양끝을 포함한 끝점을 읽으며, selection.end는 움직이는 끝점입니다."),
    cmd("terminal.adjust_selection", &[opt("terminal"), req("direction")], "선택 영역의 움직이는 끝점을 이동합니다: left, right, up, down, page_up, page_down, home, end, line_start, line_end. 보기가 움직이는 끝점을 따라갑니다. 선택 영역이 없으면 실패합니다. 기본값은 포커스된 터미널입니다."),
    cmd("terminal.clear_selection", &[opt("terminal")], "터미널의 선택 영역을 지웁니다(기본값: 포커스된 터미널)."),
    cmd("terminal.copy", &[], "포커스된 터미널의 선택 영역을 복사합니다. 선택 영역이 없으면 해당 키는 프로그램으로 전달됩니다."),
    cmd("terminal.scroll", &[opt("lines"), opt("pages"), opt("to"), opt("terminal")], "터미널(기본값: 포커스된 터미널)의 기록 보기를 스크롤합니다. 다음 중 하나만 지정합니다: lines(정수, 음수는 위쪽 기록 방향), pages(숫자, 소수 허용, 한 페이지는 터미널의 행 수), to: \"top\"(가장 오래된 기록) 또는 \"bottom\"(현재 화면). 프로그램이 아니라 Herdr의 보기를 스크롤합니다."),
    cmd("terminal.send_key", &[req("keys"), opt("terminal")], "keys.json 문법의 키 하나(예: ctrl-b)를 터미널(기본값: 포커스된 터미널)로 보냅니다. 프로그램의 현재 키보드 모드를 사용하고, 입력과 같은 연결을 거칩니다. 터미널에 연결된 보기가 있어야 합니다."),
    cmd("terminal.paste", &[], "포커스된 터미널에 붙여넣습니다(복사한 파일은 드롭한 것처럼 처리하고, 이미지만 있으면 terminal.paste_image처럼 붙여넣습니다)."),
    cmd("terminal.paste_image", &[], "Ctrl+V: 포커스된 터미널이 다른 머신에 있으면 클립보드의 이미지를 그 머신에 파일로 만듭니다. Windows에서는 클립보드 텍스트를 붙여넣습니다. 그 외에는 Ctrl+V가 터미널로 전달됩니다."),
    cmd("terminal.search", &[], "포커스된 터미널의 화면과 스크롤백을 검색합니다. 찾기 바와 검색어는 해당 터미널에 유지됩니다."),
    cmd("agent.focus", &[req("terminal")], "에이전트를 표시합니다(하위 에이전트 포함)."),
    cmd("agent.next", &[], "다음 에이전트를 표시합니다. 에이전트 목록에 표시되는 순서를 따릅니다."),
    cmd("agent.prev", &[], "이전 에이전트를 표시합니다."),
    cmd("agent.select", &[req("index")], "에이전트를 위치로 표시합니다(1 = 첫 번째). `agent.next`와 같은 탐색 순서를 따릅니다."),
    cmd("layout.switch", &[opt("name")], "레이아웃(layouts/<name>.json)을 표시하거나 다음 레이아웃을 표시합니다."),
    cmd("layout.clone", &[req("name"), opt("as")], "레이아웃을 복제해 표시합니다. 요청한 대상 이름이나 사용 가능한 다음 복사본 이름을 씁니다."),
    cmd("mod.clone", &[req("name"), opt("as")], "모드를 <name>-copy로 복제합니다(as로 이름 지정 가능)."),
    cmd("layout.set", &[req("layout")], "개인 레이아웃 트리를 대체합니다. 기본 제공 레이아웃은 click/look 필드만 받습니다(구조는 받지 않음)."),
    cmd("layout.toggle", &[req("id")], "레이아웃 노드를 숨기거나 표시합니다."),
    cmd("layout.show", &[req("id")], "레이아웃 노드를 표시합니다."),
    cmd("layout.hide", &[req("id")], "레이아웃 노드를 숨깁니다."),
    cmd("layout.resize", &[req("id"), opt("px"), opt("weight")], "레이아웃 노드의 크기를 조절합니다."),
    cmd("layout.select", &[req("stack"), req("child")], "스택의 자식 하나를 표시합니다."),
    cmd("layout.reset", &[opt("name")], "기본 제공 레이아웃과 그 클릭 설정을 초기화합니다(이전 파일은 따로 보관합니다)."),
    cmd("mod.open", &[req("name")], "mod.json이 설명하는 오버레이로 모드를 엽니다. 다시 실행하면 닫힙니다."),
    cmd("overlay.close", &[opt("id")], "오버레이를 닫습니다(기본값: 맨 위 대화 상자 또는 팝업)."),
    // The app.
    cmd("app.help", &[], "키 대화 상자를 열거나 닫습니다."),
    cmd("app.welcome", &[], "환영합니다 화면을 다시 표시합니다."),
    cmd("app.whats_new", &[], "이 릴리스의 새로운 기능을 표시합니다(업데이트 후 한 번 자동으로 열립니다)."),
    cmd("app.feedback", &[opt("message"), opt("from")], "사용자가 검토하고 보낼 피드백 초안을 작성합니다(from: person 또는 agent)."),
    cmd("app.palette", &[], "명령 팔레트를 열거나 닫습니다: 모든 명령을 이름과 해당 키와 함께 보여줍니다. 다시 실행하면 닫힙니다."),
    cmd("app.settings", &[opt("section")], "설정을 엽니다. 섹션은 look, machines, alerts, updates, privacy, keyboard(macOS 전용)입니다."),
    cmd("app.check_updates", &[], "지금 Herdr와 herdr-core의 새 버전이 있는지 확인합니다. 자동 확인이 꺼져 있어도 실행됩니다."),
    cmd("app.download_update", &[], "사용 가능한 Herdr 업데이트를 다운로드해 재시작할 때 적용되도록 준비합니다."),
    cmd("app.test_notification", &[], "지금 시스템 알림을 시험 발송합니다(macOS는 처음에 권한을 묻습니다)."),
    cmd("app.update_core", &[], "herdr-core를 이 세대의 최신 릴리스로 업데이트합니다. 터미널은 계속 실행됩니다."),
    cmd("app.reset", &[], "탈출구: 표시 중인 레이아웃과 키를 옆으로 치우고 기본 화면으로 돌아갑니다."),
    cmd("app.theme", &[req("name")], "테마를 사용합니다(프리셋 또는 themes/<name>.json)."),
    cmd("app.zoom_in", &[], "화면 전체를 확대합니다."),
    cmd("app.zoom_out", &[], "화면 전체를 축소합니다."),
    cmd("app.zoom_reset", &[], "실제 크기로 돌아갑니다."),
    cmd("app.update", &[], "Herdr가 다운로드한 업데이트로 재시작합니다(터미널은 계속 실행됩니다)."),
    cmd("app.restart", &[], "다운로드한 업데이트가 없어도 Herdr를 재시작합니다(터미널은 계속 실행됩니다)."),
    cmd("app.quit", &[], "Herdr를 종료합니다(macOS)."),
    cmd("app.hide", &[], "앱을 가립니다(macOS)."),
    cmd("app.hide_others", &[], "다른 앱을 가립니다(macOS)."),
    cmd("app.show_all", &[], "모든 앱을 표시합니다(macOS)."),
    cmd("window.close", &[], "창을 닫습니다(Linux에서는 Herdr가 종료됩니다)."),
    cmd("window.minimize", &[], "창을 최소화합니다."),
    cmd("window.maximize", &[], "창을 최대화합니다. 다시 실행하면 원래대로 돌아옵니다."),
];

pub fn find(name: &str) -> Option<&'static Command> {
    COMMANDS.iter().find(|c| c.name == name)
}

/// A key's `name:value` shorthand: the value fills the first argument (a
/// number fills `index` when there is one).
pub fn shorthand(c: &Command, value: &str) -> Value {
    let index = value.parse::<u64>().ok().filter(|_| c.args.iter().any(|a| a.name == "index"));
    match (index, c.args.first()) {
        (Some(i), _) => json!({ "index": i }),
        (None, Some(a)) => json!({ a.name: value }),
        (None, None) => Value::Null,
    }
}

/// Reject misspelled arguments before a command can use its current-target default.
/// Null is the argument-free form used by keys and mods.
pub fn validate_args(c: &Command, args: &Value) -> Result<(), String> {
    let valid = if c.args.is_empty() { "none".into() } else { c.args.iter().map(|a| a.name).collect::<Vec<_>>().join(", ") };
    match args {
        Value::Null => Ok(()),
        Value::Object(args) => {
            let unknown: Vec<_> = args.keys().filter(|key| !c.args.iter().any(|a| a.name == key.as_str())).map(String::as_str).collect();
            if !unknown.is_empty() {
                return Err(format!("{}: unknown argument(s): {}; valid arguments: {valid}", c.name, unknown.join(", ")));
            }
            for (key, value) in args {
                if matches!(key.as_str(), "id" | "pane" | "space" | "terminal" | "target") && !value.is_string() && !value.is_null() {
                    return Err(format!("{}: argument {key} must be a string (or null to omit it)", c.name));
                }
            }
            Ok(())
        }
        _ => Err(format!("{}: arguments must be an object; valid arguments: {valid}", c.name)),
    }
}

/// The first required argument that's missing (an empty string counts as missing).
pub fn missing(c: &Command, args: &Value) -> Option<&'static str> {
    c.args.iter().filter(|a| a.required).map(|a| a.name).find(|k| match args.get(k) {
        None | Some(Value::Null) => true,
        Some(Value::String(s)) => s.trim().is_empty(),
        _ => false,
    })
}

/// The list as data, for `herdr-app commands` and mods.
pub fn listing() -> Value {
    Value::Array(
        COMMANDS
            .iter()
            .map(|c| {
                let args: Vec<Value> = c.args.iter().map(|a| json!({ "name": a.name, "required": a.required })).collect();
                json!({ "name": c.name, "args": args, "about": c.about })
            })
            .collect(),
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The guide agents read (written to the home folder) names every command.
    #[test]
    fn the_guide_names_every_command() {
        let guide = include_str!("../defaults/AGENTS.md");
        let missing: Vec<&str> = COMMANDS.iter().map(|c| c.name).filter(|n| !guide.contains(&format!("`{n}"))).collect();
        assert!(missing.is_empty(), "defaults/AGENTS.md (## Commands) doesn't name: {missing:?}");
    }

    #[test]
    fn unknown_arguments_are_rejected_for_every_command() {
        for c in COMMANDS {
            let error = validate_args(c, &json!({ "typo": "target" })).unwrap_err();
            assert!(error.contains(c.name), "{error}");
            assert!(error.contains("unknown argument(s): typo"), "{error}");
            assert!(error.contains("valid arguments:"), "{error}");
            assert!(validate_args(c, &Value::Null).is_ok());
            assert!(validate_args(c, &json!({})).is_ok());
            assert!(validate_args(c, &json!(["target"])).is_err());
            let args: serde_json::Map<String, Value> = c.args.iter().map(|a| (a.name.into(), json!("target"))).collect();
            assert!(validate_args(c, &Value::Object(args)).is_ok());
        }
        let close = find("space.close").unwrap();
        assert_eq!(validate_args(close, &json!({"space": "X", "confirmed": true})),
            Err("space.close: unknown argument(s): space; valid arguments: id, confirmed".into()));
        assert!(validate_args(close, &json!({"id": "X", "confirmed": true})).is_ok());
    }

    #[test]
    fn malformed_targets_cannot_fall_back_to_the_current_work() {
        for (name, arg) in [("tab.close", "id"), ("pane.close", "pane"), ("space.close", "id"), ("tab.new", "space"), ("terminal.show", "terminal"), ("pane.swap", "pane"), ("pane.swap", "target")] {
            let c = find(name).unwrap();
            for value in [json!(123), json!(false), json!([]), json!({"id": "target"})] {
                let error = validate_args(c, &json!({arg: value})).unwrap_err();
                assert!(error.contains(name) && error.contains(arg), "{error}");
            }
            // Null keeps its existing omitted-argument meaning for optional targets.
            for value in [Value::Null, json!("target")] {
                assert!(validate_args(c, &json!({arg: value})).is_ok());
            }
        }
    }

    #[test]
    fn names_are_unique_and_shorthand_fills_the_first_argument() {
        let mut names: Vec<&str> = COMMANDS.iter().map(|c| c.name).collect();
        names.sort();
        names.dedup();
        assert_eq!(names.len(), COMMANDS.len());
        assert_eq!(shorthand(find("tab.select").unwrap(), "3"), json!({ "index": 3 }));
        assert_eq!(shorthand(find("agent.select").unwrap(), "3"), json!({ "index": 3 }));
        assert_eq!(shorthand(find("pane.split").unwrap(), "right"), json!({ "direction": "right" }));
        let move_ = find("space.move").unwrap();
        assert_eq!(missing(move_, &json!({ "id": " ", "index": 1 })), Some("id"));
        assert_eq!(missing(move_, &json!({ "id": "sp1", "index": 1 })), None);
        // Names are optional: none is Herdr's automatic one.
        assert_eq!(missing(find("space.new").unwrap(), &json!({})), None);
    }
}
