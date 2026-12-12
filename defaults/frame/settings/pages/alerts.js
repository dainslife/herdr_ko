import { div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { MONO } from "../ui.js";
import { playSound, run, window } from "herdr";

export const alertsPage = {
  alerts(t) {
    const sounds = this.person.sounds ?? {};
    const on = sounds.enabled !== false;
    const file = (f) => (f ? div().font_family(MONO).child(f.split(/[\\/]/).pop()) : "Herdr 기본 소리");
    return v_flex().w_full().gap(26)
      .child(this.group(t, "소리", [
        this.row(
          t,
          "소리 재생",
          "에이전트가 확인을 기다릴 때, 또는 보고 있지 않을 때 완료되면 재생합니다.",
          this.toggle(t, "st-sounds", on, (_e, cx) => this.change((p) => (p.sounds = { ...(p.sounds ?? {}), enabled: !on }), cx, "sounds")),
          "sounds",
        ),
        this.row(t, "에이전트 확인 필요", file(sounds.blocked), this.button(t, "st-play-blocked", "재생", () => playSound("blocked"))),
        this.row(t, "에이전트 완료", file(sounds.done), this.button(t, "st-play-done", "재생", () => playSound("done"))),
      ], "원하는 소리를 쓰려면 settings.json의 sounds.done과 sounds.blocked를 MP3로 설정하도록 에이전트에 요청하세요."))
      .child(this.group(t, "알림", [
        this.row(
          t,
          "알림 표시",
          "Herdr가 앱과 에이전트 알림을 표시할 위치를 선택합니다.",
          this.segmented(t, "st-notifications", [
            ["in_app", "앱 내"], ["system", "시스템"],
          ], this.person.notifications ?? "in_app", (value, cx) => this.change((p) => {
            if (value === "in_app") delete p.notifications;
            else p.notifications = value;
          }, cx, "notifications")),
          "notifications",
        ),
        this.row(
          t,
          "시험 알림 보내기",
          window()?.platform === "macos"
            ? "macOS에서 처음 한 번 권한을 요청하기도 합니다."
            : "Herdr 밖에서 알림이 표시되는 방식을 확인합니다.",
          this.button(t, "st-test-notification", "보내기", () => run("app.test_notification")),
        ),
      ]));
  },
};
