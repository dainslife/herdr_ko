import { div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { run, updates } from "herdr";
import { MONO } from "../ui.js";

export const updatesPage = {
  stopUpdateCheck() {
    this.updateCheck?.cancel();
    this.updateCheck = null;
    this.asked = null;
  },

  followUpdateCheck(cx) {
    this.updateCheck = cx.timer.after(300, (cx) => {
      if (updates().checking) this.asked = Date.now();
      if (Date.now() - this.asked < 3000) this.followUpdateCheck(cx);
      else this.stopUpdateCheck();
      cx.notify();
    });
  },


  updates(t) {
    const u = updates();
    const a = u.app;
    const c = u.core;
    const checks = !u.off_because && u.checks !== false;
    const at = (secs) => {
      const d = new Date(secs * 1000);
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    };
    const asked = this.asked && Date.now() - this.asked < 3000;
    const current = !a.ready && !a.available && !c.ready;
    const result = u.checking ? null : u.checked
      ? `${current ? `${asked ? "✓ " : ""}최신 상태입니다. ` : ""}${at(u.checked)}에 확인했습니다.`
      : u.check_failed
        ? "확인에 성공하지 못했습니다. 연결을 확인하고 다시 시도하세요."
        : u.mode === "off" ? "자동 확인이 꺼져 있습니다." : "매시간 업데이트를 확인합니다.";
    const check = u.checking
      ? div().px(12).py(5).text_size(13).text_color(t.dim).child("확인 중…")
      : this.button(t, "st-check-updates", "지금 확인", (_e, cx) => {
          this.stopUpdateCheck();
          this.asked = Date.now();
          run("app.check_updates");
          this.followUpdateCheck(cx);
          cx.notify();
        });
    const disabled = "HERDR_APP_NO_UPDATE로 업데이트가 꺼져 있습니다.";
    const ready = !u.off_because && a.updates && a.ready;
    const staged = !ready ? null : u.mode === "auto"
      ? `${ready} 준비 완료. 종료하거나 재시작할 때 설치됩니다.`
      : `${ready} 준비 완료. 재시작하여 설치하세요.`;
    const appCanDownload = !u.off_because && a.updates && !a.downloading && Boolean(a.available);
    const primaryId = ready ? "st-app-update" : appCanDownload ? "st-app-download" : c.error ? "st-core-retry" : "st-core-update";
    const action = (id, label, callback) =>
      this.button(t, id, label, callback, id === primaryId ? "primary" : "secondary");
    let app;
    if (u.off_because) {
      app = [disabled, null];
    } else if (!a.updates) {
      app = ["이 빌드는 git으로 업데이트됩니다.", null];
    } else if (a.downloading) {
      app = [a.available ? `${a.available} 다운로드 중…` : "다운로드 중…", null];
    } else if (a.available || a.error) {
      app = [
        a.error ? `다운로드하지 못했습니다. ${a.error}` : `${a.available} 업데이트 가능.`,
        a.available ? action("st-app-download", a.error ? "다시 시도" : "다운로드", () => run("app.download_update")) : null,
      ];
    } else {
      app = [null, null];
    }
    const core = u.off_because
      ? ["앱 내 코어 업데이트가 꺼져 있습니다.", null]
      : c.managed
        ? [`${c.managed}에서 관리합니다.${c.ready ? ` ${c.ready} 업데이트 가능.` : ""}`, null]
        : c.updating
          ? ["업데이트 중… 터미널은 계속 실행됩니다.", null]
          : c.error
            ? [`업데이트하지 못했습니다: ${c.error}`, action("st-core-retry", "다시 시도", () => run("app.update_core"))]
            : c.ready
              ? [`${c.ready} 업데이트 가능. 업데이트 중에도 터미널은 계속 실행됩니다.`, action("st-core-update", "herdr-core 업데이트", () => run("app.update_core"))]
              : checks
                ? [null, null]
                : ["이 빌드는 새 코어 릴리스를 확인하지 않습니다.", null];

    const version = (label, value) => h_flex().items_center().gap(6).child(label)
      .when(Boolean(value), el => el.child(div().font_family(MONO).text_size(12).text_color(t.dim).child(value)));
    const descriptions = {
      auto: "매시간 확인하고, 종료하거나 재시작할 때 다운로드한 업데이트를 설치합니다.",
      notify: "매시간 확인합니다. 다운로드와 재시작 시점은 직접 선택합니다.",
      off: "지금 확인을 선택할 때만 확인합니다.",
    };
    return v_flex().w_full().gap(20)
      .when(checks, (el) => el.child(this.group(t, "업데이트 방식", [
        this.row(t, "앱 업데이트", descriptions[u.mode], this.segmented(t, "st-updates", [
          ["auto", "자동"], ["notify", "알림만"], ["off", "끄기"],
        ], u.mode, (value, cx) => this.change((p) => {
          if (value === "auto") delete p.updates;
          else p.updates = value;
        }, cx, "updates")), "updates"),
        this.row(t, "업데이트 확인", result, check),
      ])))
      .child(this.group(t, "Herdr", [
        this.row(t, version("Herdr", a.version), [app[0], staged].filter(Boolean).join(" "), h_flex().max_w_full().flex_wrap().gap(8)
          .child(this.button(t, "st-whats-new", "새로운 기능", () => run("app.whats_new")))
          .when(Boolean(app[1]), (el) => el.child(app[1]))
          .when(Boolean(ready), (el) => el.child(action("st-app-update", "재시작하여 업데이트", () => run("app.update"))))),
      ]))
      .child(this.group(t, "herdr-core", [
        this.row(t, version("herdr-core", c.version), core[0], core[1]),
      ]));
  },
};
