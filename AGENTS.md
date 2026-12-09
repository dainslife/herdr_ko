# herdr_ko — Korean localization fork of herdr-app

`herdr_ko` is an unofficial Korean localization of the Herdr desktop app
(`herdrdev/herdr-app`), a native GPUI client of `herdr-core`. Goal: Korean UI
and user docs, shipped as a macOS `.dmg` on GitHub Releases, staying mergeable
with upstream.

Forked from `v0.1.21` (`68723d0`). `upstream` is read-only; `main` is the fork
integration branch; add `origin` when the GitHub fork exists. Read
`GLOSSARY.md` before translating any string, and `AGENTS.local.md` if present.
Upstream build/API rules live in `git show upstream/master:AGENTS.md`; this
file wins on translation and fork release policy.

## Rules

- Korean for display text and user docs; English for code, identifiers,
  commands, flags, paths, file names, JSON keys, API names, URLs, product
  names, agent names, and layout/mod IDs. Keep `herdr-app`, `Herdr.app`,
  `herdr-core`, `hc`, `settings.json`, `keys.json`, and command names verbatim.
- One concept, one Korean term. `GLOSSARY.md` is the termbase; add a row before
  using an unlisted rendering.
- Agent-facing docs stay English: `defaults/AGENTS.md` (the guide users' agents
  read) and `src/SKILL.md` (`--skill`). Translate user-facing UI and docs, not
  agent instructions. This harness and `GLOSSARY.md` also stay English.
- Source-first: read the screen, command, or code path and know the
  consequence before translating. Never invent behavior or soften a warning.
- Preserve meaning and structure: no omissions, additions, or "helpful"
  explanations in docs.
- Translate the source, never generated output: `docs/commands.md`,
  `defaults/*.d.ts`, `api/*.d.ts`, `Cargo.lock`, `target/`, `dist/`, and
  `THIRD-PARTY-NOTICES`.
- Every batch ends green: `just test`, `just docs-check`, and screenshots for
  changed UI.
- Never ship a Korean build that updates itself from, or sends telemetry or
  feedback to, upstream `herdr.dev`. See Release.

## Architecture

- `herdr-app` is the window; `herdr-core` (`hc`) owns terminals and PTYs and
  keeps them running when the window closes.
- The UI is QuickJS mods + `gpui-kit`, no DOM. `defaults/frame/` = app-owned
  screens (welcome, settings, palette, feedback, what's new);
  `defaults/mods/` = panels, menus, dialogs; `defaults/layouts/` = window
  arrangements.
- All of `defaults/**` and `src/SKILL.md` are embedded at build time. Installed
  copies under `~/.config/herdr-app` are rewritten or synced on start; edit the
  source and rebuild.
- There is no i18n layer. Korean goes in place. A string table or language
  switch is a separate, reviewed change.
- Native Rust text lives in `src/` (setup, notices, macOS menu, command
  descriptions). Translate display strings only; keep `tracing` logs, internal
  errors, protocol names, and test fixtures in English.
- Geist and JetBrains Mono are not designed for Hangul. Bundle Pretendard for
  the UI and a Korean-capable monospace for terminals; test on a clean Mac.
- The app keeps upstream's bundle id and `~/.config/herdr-app`; a Korean
  install replaces and shares settings with the upstream app.

## Upstream rules

- Keep the app core small; new behavior belongs in mods. Ask before changing
  the core or the mod API.
- `api/` and `defaults/herdr.d.ts` are locked. Run `just api-update` after
  additions; breaking changes need approval and `just api-bless`.
- Preserve released compatibility and installed user data. Commit style:
  lowercase conventional, single line, no emojis, no AI co-author; CHANGELOG in
  user words.

## Commands

Toolchain: Rust 1.95.0, Zig 0.16.0, `just`, Bun, Xcode command line tools, and
the Ghostty submodule.

```sh
git submodule update --init --recursive   # vendor/ghostty
just build                                # target/debug/herdr-app; first build is long
just test                                 # Bun script tests + cargo tests (macOS)
just check                                # same as `just test`; run before committing
just docs-generate                        # refresh docs/commands.md after `about` changes
just docs-check                           # generated pages + CLI examples in README/docs
```

- Missing `cargo`, `zig`, or `just`: tell the user and ask before installing
  system tools.
- `just check` is tests only; there is no fmt/clippy gate. Don't run repo-wide
  formatters or reorder unrelated code.
- `just install` replaces the user's installed Herdr; don't use it for QA.
- Linux: use `scripts/sandbox`. macOS: use a scratch `HERDR_APP_HOME` below.

Focused checks: `cargo test --locked -p herdr-app the_guide_`,
`cargo test --locked -p herdr-app settings_sections_and_updates`, and
`bun test scripts/settings.test.ts`. Never delete a failing test to make a
translation pass; update the copy assertion or assert a stable ID instead.

## Dev window and screenshots

Always call `target/debug/herdr-app`; the `herdr-app` on `PATH` is the user's
installed app.

```sh
export HERDR_APP_HOME="${TMPDIR:-/tmp}/herdr-ko-home"
mkdir -p "$HERDR_APP_HOME" /tmp/herdr-ko
nohup target/debug/herdr-app >/tmp/herdr-ko/app.log 2>&1 &   # record the PID
target/debug/herdr-app do app.settings --section look
target/debug/herdr-app shot /tmp/herdr-ko/settings-look.png
```

- Set `HERDR_APP_HOME` on every `do`, `check`, and `shot` call.
- `app.settings` toggles; sections: `look`, `keyboard` (macOS), `machines`,
  `alerts`, `updates`, `privacy`.
- `shot` captures overlays too. Open the PNG and inspect it.
- Kill only the PID you started. Never `pkill herdr-app`, stop the user's app,
  or touch their core.

## Where the text lives

| Surface | Source | Notes |
|---|---|---|
| App screens | `defaults/frame/{welcome,settings,palette,whatsnew,feedback}/main.js` | Embedded, rewritten on start. Tests pin much of this copy. |
| Panels, menus, dialogs | `defaults/mods/**/main.js`, `mod.json` | Embedded. `win98/**` is a pastiche; defer its game text. |
| Layout options | `defaults/layouts/*.json` | Translate `label`/`description`; keep schema keys and file names. |
| Command descriptions | `src/commands.rs` (`about`) | Feeds `herdr-app commands` and `docs/commands.md`. |
| Native UI | `src/setup.rs`, `src/window.rs`, `src/terminal.rs`, `src/macos.rs` | Setup/errors/notices, macOS menu. Tests pin copy. |
| App metadata | `scripts/package` (`Info.plist`) | Camera/microphone/AppleEvents permission prompts. |
| User's agent guide | `defaults/AGENTS.md` | Keep English. Read by agents, not end users; tests pin tokens. |
| Agent skill | `src/SKILL.md` | Keep English. Printed by `--skill`; `tests/skill.rs` compares it and `hc --skill`. |
| User docs | `README.md`, `docs/*.md` | Translate README in place. `docs/commands.md` is generated. |
| Release notes | `CHANGELOG.md` | Korean sections for fork releases; leave old upstream entries. |
| Fonts/assets | `assets/fonts/*` | Bundle Pretendard for UI and a Korean-capable monospace; keep licenses. |

Never translate commands, flags, paths, URLs, identifiers, JSON keys, key
names (`Ctrl`, `Cmd`, `Option`, `Super`, `Fn`, `Esc`, `Page Up`),
product/agent names, `herdr-core`, `hc`, or code fences/inline code.

## Translation loop (TEP + LQA)

Work in batches by screen or document; one batch = one commit. Suggested order:
frame screens → core mods → native UI → README/docs → win98 game text.
Leave agent-facing docs English.

1. **Source read** — `rg` the term/string in `defaults/AGENTS.md`,
   `src/commands.rs`, and `docs/`; read the code path for destructive actions.
   Done when you can state the behavior and consequence in one line and have a
   term list.
2. **Draft** — translate whole sentences meaning-first; keep placeholders,
   identifiers, punctuation, and line structure. Done when every string has a
   Korean draft.
3. **Term pass** — reconcile with `GLOSSARY.md`, add decisions, and `rg` for
   competing renderings. Done when one rendering per concept survives.
4. **Korean edit** — hide the English, read only Korean, fix particles,
   spacing, punctuation, and translationese; back-translate destructive,
   error, privacy, security, and permission strings. Done when it reads
   naturally and means the same.
5. **In-context QA** — build, run the scratch window, screenshot every changed
   screen at default and narrow width; check clipping, wrapping, ellipses,
   key labels, and tofu. Done when the screenshots are reviewed.
6. **Gate** — update copy assertions, run `just test` and `just docs-check`,
   review `git diff --word-diff`. Done when green and the diff has no ID, key,
   protocol, command, or behavior change; report the commands and results, not
   just "done".

## Methods and tools

- **Termbase:** `GLOSSARY.md`; one row per concept with meaning and rejected
  alternatives.
- **Concordance/TM:** `rg -n -F '<English or Korean>' defaults src docs` before
  coining anything; reuse approved wording instead of creating a synonym.
- **Parallel reading:** upstream Japanese and Simplified Chinese docs in
  `herdrdev/herdr` (`docs/next/website/src/content/docs/{ja,zh-cn}`) are a
  second reading, never the source of truth.
- **Korean references:** Microsoft Language Portal (ko-KR), Apple Style Guide,
  Google developer docs (Korean), and 국립국어원 for spacing.
- **Back-translation** for high-risk strings; **monolingual edit** for the
  final pass; **LQA categories**: accuracy, fluency, terminology, style,
  locale, runtime.
- **Diff/screenshot review:** a string that passes in a diff can still clip in
  the window.

## Korean style

- Labels/tabs/buttons: noun phrase, no period (`새 탭`, `페인 닫기`).
  Descriptions/help: `-합니다`. Steps: `-하세요`. Errors/destructive
  confirmations: short `-합니다` or a direct question.
- Address the reader implicitly. No `당신`, no `님` for the user.
- Keep labels short enough not to wrap or clip; shorten wording, not meaning.
  If a label cannot fit, propose a layout change instead of abbreviating into
  ambiguity.
- Preserve `…`, `%`, `px`, `ms`, key names, and symbols. Use `·` for inline
  lists, `“”` for quoted UI text in prose, straight quotes in code.
- No added emphasis, exclamation marks, or marketing words (`쉽게`, `간편하게`,
  `강력한`) unless the source has them.
- Remove translationese: `~를 통해` → `~로`; `~에 의해` → active; `그것은/그것을`
  → omit; `~할 수 있습니다` → `~합니다`; `~에 대한` → `~의` or rephrase; avoid
  `에서의`, `으로의`, `당신`, `만약 ~라면`, and doubled particles.
- Docs may use `한국어(English)` on first mention (`페인(pane)`); UI stays Korean
  only.

## Terms

A term is a product concept, not a dictionary word. Find its definition in the
guide/commands/settings/docs, write a one-line behavioral definition, add a row
to `GLOSSARY.md`, then apply it everywhere. Choose, in order: established Korean
IT term, established loanword, descriptive phrase, keep English. Never invent a
new metaphor.

Two examples: `space` is a machine-bound work area, so `공간` (not
`워크스페이스`); `pane.zoom` fills the tab with one pane (`최대화`) while
`app.zoom_in/out` scales the whole UI (`화면 확대/축소`), so both cannot be
`줌`. `GLOSSARY.md` lists the other traps (`park`/`keep`/`settle`/`peek`,
`close`/`kill`/`quit`, `blocked`/`needs you`, `mod`/`mode`,
`machine`/`host`, `turn`/`session`). If a glossary meaning does not match the
string's context, stop and fix the glossary first.

## Docs

- Translate `README.md` in place; mark the fork unofficial and link upstream.
  The public docs site lives in `herdrdev/herdr` (`docs/next`); this repo owns
  `README.md` and `docs/*.md`. Mirror the site only if the user asks.
- Keep code spans/fences, commands, flags, paths, URLs, JSON, and product names
  verbatim. `just docs-check` validates CLI examples.
- Preserve heading hierarchy, lists, and table columns; don't merge, split, add,
  or drop sections.
- Keep links working. If a linked heading changes, update the links or add an
  explicit anchor: `<a id="keys-keysjson"></a>` before `## 키(keys.json)`.
- `docs/commands.md` is generated from `src/commands.rs` `about`; translate
  `about`, run `just docs-generate`, never hand-edit the page.
- Keep `defaults/AGENTS.md` and `src/SKILL.md` English. They are agent
  instructions, not user docs; don't translate them even if asked to translate
  "all docs".
- Security, privacy, license, and destructive text: back-translate and get the
  user's explicit review before release.

## Tests that pin English copy

Copy is part of the test surface. Before translating a string, run
`rg -n -F '<exact English string>' scripts src --glob '*.{ts,rs}'`. Known
examples: `src/mods/render_tests.rs` (settings/update copy), `src/macos.rs`
(menu labels), `scripts/settings.test.ts` (toast titles), and other
`scripts/*.test.ts` files that load default mods. Update assertions to the
Korean copy or a stable element ID; keep the behavior coverage; run `just test`.

## Upstream sync

- `upstream` is read-only; `origin` is the fork. `main` is integration;
  translate on `ko/<area>` branches and merge when green.
- Sync on a dedicated branch: `git fetch upstream`, `git merge upstream/master`.
  Keep upstream code and re-apply Korean text; keep this `AGENTS.md` and
  `GLOSSARY.md` on conflict.
- Tag each sync point (`sync/YYYY-MM-DD`); diff from the previous tag to find
  new or changed English strings and translate them.
- No upstream pull requests or pushes unless the user asks.

## Release

Version `<upstream-version>-ko.<n>` for tags and release notes (e.g.
`0.1.21-ko.1`); bump `Cargo.toml`. If macOS bundle validation rejects the
suffix in `CFBundleShortVersionString`/`CFBundleVersion`, keep those fields
numeric and put the Korean revision only in the tag and release notes.

Run `just pre-release` before packaging: it runs tests, docs checks, the API
floor check, and release-note checks.

Blockers before packaging:

- **Self-update:** release builds check `releases.herdr.dev/app/latest.json` and
  can replace the Korean app with upstream English. Disable or repoint the
  updater. `scripts/package` sets `HERDR_APP_RELEASE=1`, enabling update and
  telemetry behavior. Core updates may stay upstream only with the user's OK.
- **Telemetry/feedback:** release builds default telemetry on and send feedback
  to `telemetry.herdr.dev`. Turn it off or repoint both endpoints. Never send
  Korean user data upstream.
- **Identity:** `scripts/package` hardcodes `Herdr.app`, `dev.herdr.app`,
  `herdr-app`, and `~/.config/herdr-app`. Keep them unless the user wants a
  side-by-side app; a rename is a dedicated commit with install/update/
  uninstall tests.
- **Licenses:** keep `LICENSE` and `THIRD-PARTY-NOTICES`; add new font/asset
  licenses and run `just notices`; mark the fork unofficial.

```sh
scripts/package                    # dist/herdr-app-macos-aarch64.tar.gz; ad-hoc without a cert
scripts/mac-dmg signed-Herdr.app out.dmg   # needs Developer ID + notary credentials
```

Without Apple credentials, build the dmg from the packaged `Herdr.app` with
`create-dmg` or `hdiutil`, and put Gatekeeper instructions in the release
notes. Smoke-test on a clean macOS user (no Pretendard): Korean renders without
tofu including terminals, core connects, settings persist, no app-update or
telemetry request, Korean menu/permission prompts/welcome/settings/palette/
feedback. Publish with `gh release create v<version> dist/Herdr-*.dmg` plus a
SHA-256 checksum; keep notes Korean and user-facing.

## Parallel work and done

Split by screen or document. Give each subagent this file, `GLOSSARY.md`, an
exact scope, and screenshot targets; never let two agents edit the same file.
Integrate one batch at a time and gate after each.

Done means:

- [ ] Every display string in the batch is Korean; leftovers only from the
      allowlist.
- [ ] Terms match `GLOSSARY.md`; new terms recorded; concordance clean.
- [ ] Default + narrow screenshots reviewed; no clipping, wrapping, tofu, or
      broken key labels.
- [ ] Destructive, error, privacy, security, and permission copy
      back-translated; high-risk copy reviewed by the user.
- [ ] Copy assertions updated; `just test` green.
- [ ] Docs regenerated/checked; `just docs-check` green.
- [ ] Diff has no ID, key, protocol, command, or behavior change.
- [ ] One surface, lowercase conventional commit (`feat(ko): ...`,
      `docs(ko): ...`, `fix(ko): ...`), no AI co-author.

Keep this file operational and in English; put term detail in `GLOSSARY.md` and
update this file in the same commit when a command, test, or release behavior
changes.
