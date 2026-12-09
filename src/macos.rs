use gpui::*;
use herdr_shell::action::ShellAction;

actions!(herdr, [Quit, Hide, HideOthers, ShowAll, Settings]);

pub fn init(cx: &mut App) {
    cx.on_action(|_: &Quit, cx| cx.quit());
    cx.on_action(|_: &Hide, cx| cx.hide());
    cx.on_action(|_: &HideOthers, cx| cx.hide_other_apps());
    cx.on_action(|_: &ShowAll, cx| cx.unhide_other_apps());
    cx.on_action(|_: &Settings, _| crate::mods::request(crate::mods::Request::Run { name: "app.settings".into(), args: serde_json::Value::Null }));
    refresh_menus(cx);
}

pub fn action(name: &str) -> Option<Box<dyn Action>> {
    match name {
        "app.quit" => Some(Box::new(Quit)),
        "app.hide" => Some(Box::new(Hide)),
        "app.hide_others" => Some(Box::new(HideOthers)),
        "app.show_all" => Some(Box::new(ShowAll)),
        "app.settings" => Some(Box::new(Settings)),
        _ => None,
    }
}

/// Builds the menu bar again. macOS takes each item's key from the keymap
/// when the bar is built, so this runs after keys.json loads, and when the
/// layouts or the shown layout change.
pub fn refresh_menus(cx: &mut App) {
    let shown = crate::mods::shared("layout").and_then(|v| v.as_str().map(str::to_owned));
    cx.set_menus(menus(&crate::window::layout_names(), shown.as_deref()));
}

/// An item that runs a command as keys.json names it (`pane.split:right`).
/// It is the same action as the key's, so the item shows the person's key.
fn command(title: &str, command: &str) -> MenuItem {
    MenuItem::Action {
        name: title.to_owned().into(),
        action: action(command).unwrap_or_else(|| Box::new(ShellAction::new(command.to_owned()))),
        os_action: None,
        checked: false,
        disabled: false,
    }
}

/// Menu items keep the terminal command's shortcut, but editing belongs to
/// a focused control that handles editing. Other focus keeps the terminal fallback.
pub fn dispatch_edit(action: &ShellAction, terminal_focused: bool, window: &mut Window, cx: &mut App) -> bool {
    if terminal_focused {
        return false;
    }
    let action: Box<dyn Action> = match action.id() {
        "terminal.copy" => Box::new(gpui_base::input::Copy),
        "terminal.paste" => Box::new(gpui_base::input::Paste),
        _ => return false,
    };
    if !window.is_action_available(action.as_ref(), cx) {
        return false;
    }
    window.dispatch_action(action, cx);
    true
}

/// GPUI registers the menu named "Window" as the app's windows menu, so
/// macOS adds its own window items there (tiling, the window list).
pub(crate) fn menus(layouts: &[String], shown: Option<&str>) -> Vec<Menu> {
    let layout_items = layouts
        .iter()
        .map(|name| command(name, &format!("layout.switch:{name}")).checked(Some(name.as_str()) == shown))
        .chain([MenuItem::separator(), command("다음 레이아웃", "layout.switch")]);
    vec![
        Menu::new("Herdr").items([
            command("새로운 기능", "app.whats_new"),
            command("업데이트 확인…", "app.settings:updates"),
            MenuItem::separator(),
            command("설정…", "app.settings"),
            MenuItem::separator(),
            MenuItem::os_submenu("서비스", SystemMenuType::Services),
            MenuItem::separator(),
            command("Herdr 가리기", "app.hide"),
            command("기타 가리기", "app.hide_others"),
            command("모두 보기", "app.show_all"),
            MenuItem::separator(),
            command("Herdr 종료", "app.quit"),
        ]),
        Menu::new("파일").items([
            command("새 탭", "tab.new"),
            command("새 공간", "space.new"),
            MenuItem::separator(),
            command("오른쪽으로 분할", "pane.split:right"),
            command("아래로 분할", "pane.split:down"),
            MenuItem::separator(),
            command("탭 이름 변경…", "tab.rename"),
            command("공간 이름 변경…", "space.rename"),
            MenuItem::separator(),
            command("페인 닫기", "pane.close"),
            command("탭 닫기", "tab.close"),
            command("공간 닫기", "space.close"),
        ]),
        Menu::new("편집").items([
            MenuItem::os_action("복사", ShellAction::new("terminal.copy"), OsAction::Copy),
            MenuItem::os_action("붙여넣기", ShellAction::new("terminal.paste"), OsAction::Paste),
            MenuItem::separator(),
            command("찾기…", "terminal.search"),
        ]),
        Menu::new("보기").items([
            MenuItem::submenu(Menu::new("레이아웃").items(layout_items)),
            command("사이드바 표시/숨기기", "layout.toggle:sidebar"),
            command("페인 최대화", "pane.zoom"),
            MenuItem::separator(),
            command("실제 크기", "app.zoom_reset"),
            command("화면 확대", "app.zoom_in"),
            command("화면 축소", "app.zoom_out"),
            MenuItem::separator(),
            command("명령 팔레트…", "app.palette"),
        ]),
        Menu::new("Window").items([
            command("최소화", "window.minimize"),
            command("최대화", "window.maximize"),
            MenuItem::separator(),
            command("탭으로 이동…", "mod.open:picker"),
            command("다음 탭", "tab.next"),
            command("이전 탭", "tab.prev"),
            command("다음 공간", "space.next"),
            command("이전 공간", "space.prev"),
            command("다음 에이전트", "agent.next"),
            command("이전 에이전트", "agent.prev"),
        ]),
        Menu::new("도움말").items([
            command("키보드 단축키", "app.help"),
            command("Herdr에 오신 것을 환영합니다", "app.welcome"),
            MenuItem::separator(),
            command("피드백 보내기…", "app.feedback"),
        ]),
    ]
}

#[cfg(test)]
mod tests {
    // Not `super::*`: gpui's `test` attribute would replace the standard one.
    use super::{ShellAction, menus};
    use gpui::{Action, Keymap, Menu, MenuItem};

    fn actions(items: &[MenuItem], out: &mut Vec<(String, Box<dyn Action>)>) {
        for item in items {
            match item {
                MenuItem::Action { name, action, .. } => out.push((name.to_string(), action.boxed_clone())),
                MenuItem::Submenu(menu) => actions(&menu.items, out),
                _ => {}
            }
        }
    }

    fn all(menus: &[Menu]) -> Vec<(String, Box<dyn Action>)> {
        let mut out = Vec::new();
        for menu in menus {
            actions(&menu.items, &mut out);
        }
        out
    }

    /// A renamed command would leave an item that does nothing.
    #[test]
    fn every_menu_item_runs_a_command() {
        let menus = menus(&["main".into(), "terminals".into()], Some("main"));
        for (title, action) in all(&menus) {
            let Some(shell) = action.as_any().downcast_ref::<ShellAction>() else { continue };
            let (name, value) = shell.id().split_once(':').map_or((shell.id(), None), |(n, v)| (n, Some(v)));
            let c = crate::commands::find(name).unwrap_or_else(|| panic!("{title}: no command {name:?}"));
            if let Some(v) = value {
                assert!(!crate::commands::shorthand(c, v).is_null(), "{title}: {name} takes no {v:?}");
            }
        }
        assert!(menus.iter().any(|m| m.name == "Window"));
    }

    /// Items show the key the keymap binds to the same command.
    #[cfg(target_os = "macos")]
    #[gpui::test]
    fn menu_items_show_the_shipped_keys(cx: &mut gpui::TestAppContext) {
        let keymap = Keymap::new(cx.read(|cx| crate::keys::parse(crate::keys::DEFAULTS, cx)).unwrap());
        let menus = menus(&[], None);
        let items = all(&menus);
        let key = |title: &str| {
            let (_, action) = items.iter().find(|(t, _)| t == title).unwrap();
            keymap.bindings_for_action(action.as_ref()).next().map(|b| b.keystrokes()[0].unparse(gpui::OperatingSystem::Mac))
        };
        assert_eq!(key("새 탭").as_deref(), Some("cmd-t"));
        assert_eq!(key("오른쪽으로 분할").as_deref(), Some("cmd-d"));
        assert_eq!(key("설정…").as_deref(), Some("cmd-,"));
        assert_eq!(key("Herdr 종료").as_deref(), Some("cmd-q"));
        assert_eq!(key("복사").as_deref(), Some("cmd-c"));
        assert_eq!(key("사이드바 표시/숨기기").as_deref(), Some("cmd-b"));
        assert_eq!(key("최소화").as_deref(), Some("cmd-m"));
    }

    #[gpui::test]
    fn clipboard_items_show_personal_keys(cx: &mut gpui::TestAppContext) {
        let keymap = Keymap::new(cx.read(|cx| crate::keys::parse(r#"{"global":{"cmd-alt-c":"terminal.copy","cmd-alt-v":"terminal.paste"}}"#, cx)).unwrap());
        let items = all(&menus(&[], None));
        for (title, shortcut) in [("복사", "cmd-alt-c"), ("붙여넣기", "cmd-alt-v")] {
            let (_, action) = items.iter().find(|(name, _)| name == title).unwrap();
            assert_eq!(keymap.bindings_for_action(action.as_ref()).next().unwrap().keystrokes()[0], gpui::KeyBinding::new(shortcut, gpui::NoAction, None).keystrokes()[0]);
        }
    }

    #[test]
    fn the_layout_menu_marks_the_shown_layout() {
        let menus = menus(&["main".into(), "terminals".into()], Some("terminals"));
        let view = menus.iter().find(|m| m.name == "보기").unwrap();
        let Some(MenuItem::Submenu(layouts)) = view.items.first() else { panic!("보기 starts with 레이아웃") };
        let checked: Vec<String> = layouts
            .items
            .iter()
            .filter_map(|i| match i {
                MenuItem::Action { name, checked: true, .. } => Some(name.to_string()),
                _ => None,
            })
            .collect();
        assert_eq!(checked, ["terminals"]);
    }
}
