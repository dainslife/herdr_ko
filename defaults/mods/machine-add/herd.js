import { div, PathBuilder, svg } from "gpui-kit";
import { h_flex, v_flex, Input, InputState } from "gpui-base";
import { exec, run, setShared, window } from "herdr";

async function core(args, timeout = 15000) {
  const result = await exec("hc", ["--json", ...args], { timeout });
  let value;
  try { value = JSON.parse(result.stdout || result.stderr); } catch {}
  if (result.code === 0 && value) return value;
  throw Object.assign(new Error(value?.error?.message ?? (result.stderr || result.stdout || "herdr-core가 응답하지 않습니다.").trim()),
    { kind: value?.error?.kind });
}

function text(t, content) {
  return div().text_size(12.5).line_height("18px").text_color(t.muted).child(content);
}

function button(t, id, label, action, { primary = false, selected = false, disabled = false } = {}) {
  return div().id(id).h(30).px(10).flex_none().flex().items_center().rounded(7)
    .bg(primary ? t.accent : t.control).text_color(primary ? t.accent_foreground : t.foreground)
    .when(!primary, el => el.border_1().border_color(selected ? t.accent : t.border))
    .when(selected, el => el.text_color(t.accent))
    .text_size(12).font_medium()
    .when(disabled, el => el.opacity(0.45))
    .when(!disabled, el => el.cursor_pointer().hover(s => primary ? s.opacity(0.9) : s.bg(t.controlHover)).on_click(action))
    .child(label);
}

function card(t) {
  return v_flex().gap(8).p(12).rounded(9).border_1().border_color(t.border).bg(t.card);
}

function field(t, label, state) {
  return v_flex().flex_1().min_w(0).gap(4).child(text(t, label))
    .child(Input.new(state).h(32).px(9).items_center().rounded(7).border_1()
      .border_color(t.input).bg(t.canvas).text_size(13).text_color(t.foreground));
}

// Core returns unit squares with a four-module quiet zone. Paint that geometry
// at an integer scale with a white background so it stays scannable.
function qrGeometry(svgSource) {
  const size = Number(svgSource?.match(/viewBox="0 0 (\d+) \1"/)?.[1]);
  const modules = svgSource?.match(/fill="black" d="([^"]+)"/)?.[1];
  if (!size || size > 185 || !modules) return null;
  const step = Math.max(1, Math.floor(192 / size));
  const path = PathBuilder.fill();
  for (const [, x, y] of modules.matchAll(/M(\d+) (\d+)h1v1h-1z/g)) {
    const l = Number(x) * step, top = Number(y) * step;
    path.add_polygon([[l, top], [l + step, top], [l + step, top + step], [l, top + step]], true);
  }
  return { path: path.build(), side: size * step };
}

function remaining(expires) {
  const seconds = Math.max(0, Math.ceil(expires - Date.now() / 1000));
  return seconds ? Math.floor(seconds / 60) + "분 " + seconds % 60 + "초" : "만료됨";
}

const cancelInvite = id => core(["invite", "--cancel", id]);
const cancelLogin = () => core(["network", "login", "cancel"]);
const fallbackMessage = "SSH로 자동 연결하지 못했습니다 — 대신 그 머신에서 이 명령을 실행하세요.";
const quote = name => /^[\w.~\-]+$/.test(name) ? name : "'" + name.replace(/'/g, "'\\''") + "'";

export class HerdAdd {
  constructor(owner, options, cx) {
    this.owner = owner;
    this.ssh = options?.herdSsh;
    this.startName = InputState.new();
    this.joinName = InputState.new();
    this.code = InputState.new({ placeholder: "herdr-invite/2:…" });
    this.code.on("submit", (_e, cx) => this.join(cx));
    this.code.on("change", (_e, cx) => cx.notify());
    this.scope = new Set();
    this.expiry = "No end";
    cx.spawn(async cx => {
      const status = await core(["network", "status"]).catch(error => ({ error }));
      const server = !status.error && !status.joined && !status.own_name
        ? await core(["server", "status"]).catch(() => null) : null;
      if (this.closed) return;
      if (status.joined) setShared("herd.discoveryDismissed", true);
      const name = status.own_name ?? server?.core?.name ?? "";
      if (!this.startName.value()) this.startName.set_value(name);
      if (!this.joinName.value()) this.joinName.set_value(name);
      this.status = status;
      this.scope = new Set(this.machines().map(m => m.key));
      cx.notify();
      if (status.joined && status.admin) this.invite(cx, false, this.ssh);
    });
    cx.timer.every(1000, cx => {
      if (!window()?.visible || this.closed || !this.ticket || this.busy || this.polling) return;
      this.polling = true;
      cx.spawn(async cx => {
        const ticket = this.ticket;
        try {
          const { invites } = await core(["invite", "--list"]);
          const joined = invites.find(i => i.id === ticket.id)?.joined;
          if (joined) {
            const status = await core(["network", "status"]);
            if (this.ticket !== ticket) return;
            const member = status.members?.find(m => m.key === joined);
            if (member) {
              this.joined = member;
              this.status = status;
              this.ticket = null;
              this.error = null;
            }
          } else if (Date.now() / 1000 >= ticket.expires_at && this.ticket === ticket) {
            this.ticket = null;
            this.error = "이 초대가 만료되었습니다. 새 코드를 만들어 다시 시도하세요.";
          }
        } catch (error) {
          if (this.ticket === ticket) this.error = error.message;
        } finally {
          this.polling = false;
          cx.notify();
        }
      });
    });
  }

  machines() {
    return (this.status?.members ?? []).filter(m => !m.blocked && m.inbound !== "nobody");
  }

  get title() {
    return this.status?.joined === false ? "내 기기 그룹 설정" : "머신 추가";
  }

  close() {
    if (this.closing) return this.closing;
    this.closed = true;
    const calls = [];
    if (this.loginPending) calls.push(cancelLogin());
    if (this.ticket) calls.push(cancelInvite(this.ticket.id));
    else if (this.creating) calls.push(this.creating.then(ticket => cancelInvite(ticket.id)));
    if (this.tempSsh) calls.push(this.removeTempSsh());
    this.closing = Promise.allSettled(calls);
    return this.closing;
  }

  login(cx) {
    if (this.closed || this.busy || this.loginPending) return;
    this.loginPending = true;
    const attempt = {};
    this.loginAttempt = attempt;
    this.error = null;
    cx.notify();
    cx.spawn(async cx => {
      try {
        const name = this.startName.value().trim();
        const approval = await core(["network", "login", "start", ...(name ? ["--name", name] : [])]);
        if (this.loginAttempt !== attempt || this.closed) return;
        this.approval = approval;
        cx.open_url(approval.url);
        cx.notify();
        await core(["network", "login", "wait"], 600000);
        setShared("herd.discoveryDismissed", true);
        if (this.loginAttempt !== attempt || this.closed) return;
        this.loginPending = false;
        this.approval = null;
        this.status = await core(["network", "status"]);
        if (!this.closed) this.invite(cx);
      } catch (error) {
        if (this.loginAttempt === attempt && !this.closed) {
          this.error = error.kind === "conflict" && /already has a herd/i.test(error.message)
            ? "계정에 이미 기기 그룹이 있습니다. 이 컴퓨터에서 기존 기기 그룹 참여를 사용하세요."
            : error.message;
          this.loginPending = false;
          this.approval = null;
        }
      } finally { cx.notify(); }
    });
  }

  cancelApproval(cx) {
    if (this.cancellingLogin) return;
    this.cancellingLogin = true;
    this.loginAttempt = null;
    cx.spawn(async cx => {
      try {
        await cancelLogin();
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loginPending = false;
        this.approval = null;
        this.cancellingLogin = false;
        cx.notify();
      }
    });
  }

  join(cx) {
    const token = this.code.value().trim().match(/^(?:hc join\s+)?(herdr-invite\/2:[^\s]+)(?:\s+--name\s+.+)?$/)?.[1];
    if (!token && this.code.value().trim()) {
      this.error = "다른 기기에서 초대 코드 또는 hc join 명령을 복사해 붙여넣으세요.";
      cx.notify();
    }
    if (!token || this.closed || this.busy || this.loginPending) return;
    this.busy = true;
    this.error = null;
    cx.notify();
    cx.spawn(async cx => {
      try {
        const name = this.joinName.value().trim();
        await core(["join", ...(name ? ["--name", name] : []), "--", token], 90000);
        setShared("herd.discoveryDismissed", true);
        this.owner.dismiss(cx);
      } catch (error) { this.error = error.message; }
      finally { this.busy = false; cx.notify(); }
    });
  }

  invite(cx, limited = false, ssh = null) {
    if (this.closed || this.busy || !this.status?.admin) return;
    this.inSheet = true;
    this.busy = true;
    this.joined = null;
    this.error = null;
    this.sshFallback = null;
    this.copied = false;
    cx.notify();
    cx.spawn(async cx => {
      try {
        if (this.ticket) {
          await cancelInvite(this.ticket.id);
          this.ticket = null;
        }
        let args = ["invite"];
        if (limited) {
          args.push("--no-admin", "--outbound", this.scope.size
            ? this.scope.size === this.machines().length ? "everyone" : [...this.scope].join(",")
            : "off");
          if (this.expiry !== "No end") args.push("--ttl", this.expiry);
        }
        if (this.closed) return;
        this.creating = core(args);
        this.ticket = await this.creating;
        if (this.closed) return;
        this.ticket.qr = qrGeometry(this.ticket.qr_svg);
        if (ssh) {
          cx.notify();
          await this.inviteOverSsh(ssh);
        }
      } catch (error) { this.error = error.message; }
      finally { this.creating = null; this.busy = false; cx.notify(); }
    });
  }

  removeTempSsh() {
    const temp = this.tempSsh;
    if (!temp) return;
    // Bootstrap can finish after dismissal starts. Remove the entry only once
    // the add has returned, even when the add itself reported an error.
    temp.cleanup ??= temp.added.catch(() => null).then(async () => {
      try {
        await core(["machine", "rm", "--ssh", temp.name]);
      } catch (error) {
        if (error.kind !== "machine_unknown") this.error = error.message;
      } finally {
        this.tempSsh = null;
      }
    });
    return temp.cleanup;
  }

  async inviteOverSsh(ssh) {
    this.sshRunning = true;
    try {
      const machine = ssh.existing ? ssh.name : "herd-setup-" + this.ticket.id.slice(0, 10);
      if (!ssh.existing) {
        const added = core(["machine", "add", "--temp", "--name", machine, "--", ssh.target], 35000);
        this.tempSsh = { name: machine, added };
        await added;
      }
      if (this.closed) return;
      const result = await exec("hc", ["--json", "join", this.ticket.token, "--name", ssh.name], { on: machine, timeout: 30000 });
      if (result.code !== 0) {
        let parsed;
        try { parsed = JSON.parse(result.stdout || result.stderr); } catch {}
        this.sshError = (parsed?.error?.message ?? (result.stderr || result.stdout || "").trim()) || null;
        this.sshFallback = ssh.name;
      }
    } catch (error) {
      this.sshError = error?.message || null;
      this.sshFallback = ssh.name;
    } finally {
      await this.removeTempSsh();
      this.sshRunning = false;
    }
  }

  setup(t) {
    const start = card(t).border_color(t.accent + "55")
      .child(text(t, "첫 번째 컴퓨터"))
      .child(div().font_semibold().child("새 기기 그룹 시작"))
      .child(text(t, "브라우저에서 GitHub 또는 Google로 로그인하세요. 무료 호스팅 릴레이가 포함됩니다."))
      .child(h_flex().gap(8).items_end().child(field(t, "기기 이름", this.startName))
        .child(button(t, "herd-login", "Herdr Cloud로 로그인 ↗", (_e, cx) => this.login(cx),
          { primary: true, disabled: this.loginPending || this.busy })))
      .when(this.loginPending, el => el.child(h_flex().gap(8).items_center().p(8).rounded(6).bg(t.blocked + "14")
        .child(text(t, this.approval ? "브라우저 승인을 기다리는 중…" : "Herdr Cloud를 여는 중…").flex_1())
        .when(Boolean(this.approval), row => row.child(div().font_semibold().child(this.approval.user_code)))
        .child(button(t, "herd-login-cancel", "취소", (_e, cx) => this.cancelApproval(cx), { disabled: this.cancellingLogin }))));
    return v_flex().gap(10)
      .child(text(t, "내 기기 그룹은 종단 간 암호화되어 있습니다 — 이미 가진 컴퓨터만 새 기기를 초대할 수 있습니다.")
        .p(9).rounded(7).border_1().border_color(t.border))
      .child(start)
      .child(card(t).child(text(t, "두 번째 컴퓨터")).child(div().font_semibold().child("기존 기기 그룹 참여"))
        .child(text(t, "이미 기기 그룹에 있는 컴퓨터에서 Herdr를 열어 기기 초대를 클릭하거나 hc invite를 실행한 뒤, 코드를 여기에 붙여넣으세요."))
        .child(h_flex().gap(8).items_end().child(field(t, "기기 이름", this.joinName))
          .child(field(t, "초대 코드", this.code))
          .child(button(t, "herd-join", this.busy ? "참여 중…" : "기기 그룹 참여", (_e, cx) => this.join(cx),
            { disabled: this.busy || this.loginPending || !this.code.value().trim() }))))
      .child(text(t, "직접 릴레이를 운영하나요? hc network new로 설정하세요.").text_center());
  }

  overview(t) {
    if (this.status?.error) {
      const unsupported = ["usage", "unknown_method", "method_not_found"].includes(this.status.error.kind);
      return text(t, unsupported ? "내 기기 그룹을 설정하려면 herdr-core를 업데이트하세요." : this.status.error.message);
    }
    if (!this.status) return text(t, "기기 그룹 상태 읽는 중…");
    if (!this.status.joined) return this.setup(t);
    if (!this.status.admin) return text(t, "제한된 접근 권한 — 기기 그룹 관리자만 기기를 초대할 수 있습니다.");
    return this.inviteSheet(t);
  }

  inviteSheet(t) {
    if (this.joined) {
      const group = this.joined.inbound === "nobody" ? "다른 기기" : "머신";
      const access = this.joined.outbound === "everyone" && !this.joined.expires_at ? "전체 접근 권한" : "제한된 접근 권한";
      return card(t).border_color(t.ansi2 + "55")
        .child(div().font_semibold().child(this.joined.name + " 기기가 내 기기 그룹에 참여했습니다"))
        .child(text(t, group + " · " + access))
        .child(h_flex().gap(8).justify_end()
          .child(button(t, "herd-again", "추가 초대", (_e, cx) => {
            this.limited = false;
            this.expiry = "No end";
            this.scope = new Set(this.machines().map(m => m.key));
            this.invite(cx);
          }))
          .child(button(t, "herd-done", "완료", (_e, cx) => this.owner.dismiss(cx), { primary: true })));
    }
    const ticket = this.ticket;
    if (!ticket) return this.busy ? text(t, "초대 만드는 중…")
      : button(t, "herd-retry", "초대 만들기", (_e, cx) => this.invite(cx), { primary: true });
    const command = "hc join " + ticket.token + (this.sshFallback ? " --name " + quote(this.sshFallback) : "");
    return v_flex().gap(12)
      .when(this.sshFallback, el => el.child(text(t, this.sshError ? this.sshError + " — 대신 그 머신에서 이 명령을 실행하세요." : fallbackMessage)))
      .child(card(t).child(h_flex().gap(14).items_center().flex_wrap()
        .when(Boolean(ticket.qr), row => row.child(div().size(ticket.qr.side).flex_none().bg("#ffffff")
          .child(globalThis.window.paint_path(ticket.qr.path, "#000000").size_full())))
        .child(v_flex().flex_grow(1).flex_basis(230).min_w(0).gap(8)
          .child(div().font_semibold().child("컴퓨터 또는 휴대폰 초대"))
          .child(text(t, "휴대폰의 Herdr로 스캔하거나, 다른 컴퓨터의 Herdr에 코드를 붙여넣으세요."))
          .child(h_flex().gap(6).items_center().p(7).rounded(7).border_1().border_color(t.border).bg(t.canvas)
            .child(div().flex_1().min_w(0).truncate().font_family("JetBrains Mono").text_size(12).child(command))
            .child(button(t, "herd-copy", this.copied ? "복사됨" : "복사", (_e, cx) => {
              cx.write_to_clipboard(command); this.copied = true; cx.notify();
            }, { primary: true })))
          .child(h_flex().gap(8).justify_between()
            .child(text(t, this.sshRunning ? "SSH로 연결 중…" : "기기 참여를 기다리는 중…"))
            .child(text(t, remaining(ticket.expires_at))))
          .child(h_flex().gap(8).justify_between().items_center()
            .child(text(t, (ticket.admin ? "전체 접근 권한" : "제한된 접근 권한") + " · 일회용 코드"))
            .child(button(t, "herd-invite-cancel", "초대 취소", (_e, cx) => this.owner.dismiss(cx)))))))
      .child(card(t)
        .child(h_flex().items_center().gap(8)
          .child(button(t, "herd-limited", (this.limited ? "⌄" : "›") + "  제한된 접근 권한", (_e, cx) => { this.limited = !this.limited; cx.notify(); }))
          .child(text(t, "기기가 접근할 머신을 제한하거나 만료를 설정하세요.")))
        .when(this.limited, el => el.child(text(t, "접근 가능한 머신"))
          .child(h_flex().gap(5).flex_wrap().children(this.machines().map(m => button(t, "herd-scope-" + m.key,
            (this.scope.has(m.key) ? "✓ " : "") + m.name, (_e, cx) => {
              if (!this.scope.delete(m.key)) this.scope.add(m.key);
              cx.notify();
            }, { selected: this.scope.has(m.key) }))))
          .child(text(t, "접근 권한 만료 시점"))
          .child(h_flex().gap(5).flex_wrap().children(["2h", "24h", "7d", "No end"].map(expiry => button(t, "herd-expiry-" + expiry, expiry === "No end" ? "종료 없음" : expiry, (_e, cx) => {
            this.expiry = expiry; cx.notify();
          }, { selected: this.expiry === expiry }))))
          .child(h_flex().justify_end().child(button(t, "herd-update", "코드 업데이트", (_e, cx) => this.invite(cx, true), { disabled: this.busy })))));
  }

  render(t) {
    return v_flex().gap(10)
      .child(this.inSheet ? this.inviteSheet(t) : this.overview(t))
      .when(Boolean(this.error), el => el.child(text(t, this.error).text_color(t.danger)));
  }
}
