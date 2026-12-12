import { div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { telemetry } from "herdr";

import { MONO } from "../ui.js";

export const privacyPage = {
  // A report as it goes out, one line per line of JSON.
  report(t, id, title, about, report) {
    const lines = JSON.stringify(report, null, 2).split("\n");
    return v_flex()
      .w_full()
      .px(16)
      .py(12)
      .gap(4)
      .child(div().text_size(13.5).font_medium().text_color(t.foreground).child(title))
      .when(Boolean(about), (el) => el.child(div().text_size(12).line_height("17px").text_color(t.muted).child(about)))
      .child(
        v_flex()
          .id(id)
          .mt(4)
          .w_full()
          .min_w(0)
          .p(10)
          .rounded(8)
          .border_1()
          .border_color(t.subtleBorder)
          .bg(t.rail)
          .children(lines.map((l) => div().font_family(MONO).text_size(12).line_height("17px").text_color(t.muted).child(l || " "))),
      );
  },

  privacy(t) {
    const s = telemetry();
    const on = s ? s.setting : this.person.telemetry !== false;
    const at = (secs) => new Date(secs * 1000).toLocaleString();
    const why = s?.off_because ? `지금은 꺼짐: Herdr를 시작한 환경에 ${s.off_because} 설정이 있습니다.` : null;
    const rows = [
      this.row(
          t,
          "익명 사용 데이터 공유",
          why ?? "하루 한 번: 사용하는 에이전트와 기능, 공간과 탭 수, 시스템과 Herdr 버전을 보냅니다. 터미널 내용, 파일·폴더·프로젝트 이름은 절대 보내지 않습니다.",
          this.toggle(t, "st-telemetry", on, (_e, cx) =>
            this.change((p) => {
              if (on) p.telemetry = false;
              else delete p.telemetry;
            }, cx, "telemetry"),
          ),
          "telemetry",
      ),
      this.row(
          t,
          "보내는 내용",
          s && !s.sends ? "이 빌드는 소스에서 직접 빌드했으므로 아무것도 보내지 않습니다. 릴리스가 보낼 내용은 그대로 확인할 수 있습니다." : "이 컴퓨터를 떠나는 내용을 글자 그대로 보여줍니다.",
          this.button(t, "st-telemetry-show", this.showData ? "숨기기" : "표시", (_e, cx) => {
            this.showData = !this.showData;
            cx.notify();
          }),
      ),
    ];
    if (!this.showData) return this.group(t, "사용 데이터", rows);
    if (!s?.enabled) return this.group(t, "사용 데이터", rows, "꺼져 있는 동안에는 수집하거나 보내지 않습니다.");
    rows.push(...s.queued.map((r, i) => this.report(t, `st-tq-${i}`, `보내기 대기 중: ${r.day}`, "곧 그대로 전송됩니다.", r)));
    if (s.draft) rows.push(this.report(t, "st-td", "오늘 현재까지", "초안: UTC 기준 하루가 끝날 때까지 바뀌며, 그다음 한 번 전송됩니다.", s.draft));
    if (s.last_sent) rows.push(this.report(t, "st-tl", `마지막 전송: ${s.last_sent.report.day}`, `${at(s.last_sent.at)}에 전송했습니다.`, s.last_sent.report));
    return this.group(t, "사용 데이터", rows);
  },
};
