import { div } from "gpui-kit";
import { h_flex } from "gpui-base";

export const keyboardPage = {
  keyboard(t) {
    const choices = [
      ["auto", "자동 (US 키보드에서 Alt)"],
      ["on", "Alt"],
      ["off", "문자 입력"],
      ["left", "왼쪽 Option 키가 Alt"],
      ["right", "오른쪽 Option 키가 Alt"],
    ];
    const rows = choices.map(([value, label], i) => {
      const on = (this.person.option_as_alt ?? "auto") === value;
      return h_flex()
        .id(`st-option-${value}`)
        .gap(10)
        .min_h(52)
        .px(16)
        .py(12)
        .items_center()
        .when(i === 0, (el) => el.rounded_t(10))
        .when(i === choices.length - 1, (el) => el.rounded_b(10))
        .cursor_pointer()
        .hover((s) => s.bg(t.rowHover))
        .on_click((_e, cx) => this.change((p) => { p.option_as_alt = value; }, cx, "option"))
        .child(div().text_color(on ? t.accent : t.muted).child(on ? "◉" : "○"))
        .child(div().text_size(13.5).font_medium().text_color(t.foreground).child(label));
    });
    if (this.settingsErrors?.option) rows.push(div().px(16).py(8).child(this.notice(t, this.settingsErrors.option)));
    return this.group(t, "Option 키", rows, "터미널 단축키에 Option을 사용할지, 악센트와 특수 문자 입력에 사용할지 정합니다.");
  },
};
