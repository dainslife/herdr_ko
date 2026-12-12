import { appHome, notify, readTextFile, writeTextFile } from "herdr";

const path = () => `${appHome()}/settings.json`;

async function readSettings() {
  const raw = await readTextFile(path());
  try {
    const person = raw ? JSON.parse(raw) : {};
    if (person && typeof person === "object" && !Array.isArray(person)) return { raw, person, broken: false };
  } catch {}
  return { raw, person: {}, broken: true };
}

export const store = {
  async load() {
    const revision = this.settingsRevision = (this.settingsRevision ?? 0) + 1;
    try {
      const { person, broken } = await readSettings();
      if (this.settingsRevision === revision) Object.assign(this, { person, broken, readError: null });
    } catch (error) {
      if (this.settingsRevision === revision) this.readError = `settings.json을 읽을 수 없습니다. ${error.message}`;
    }
  },

  change(edit, cx, control) {
    if (control) delete (this.settingsErrors ??= {})[control];
    cx.spawn(async (cx) => {
      const pending = (this.pendingSave ?? Promise.resolve()).then(() => this.save(edit));
      this.pendingSave = pending;
      const failed = await pending;
      if (this.pendingSave === pending) this.pendingSave = null;
      if (failed && control) this.settingsErrors[control] = [failed.title, failed.body].filter(Boolean).join(". ");
      else if (failed) notify({ ...failed, level: "error" });
      cx.notify();
    });
  },

  // Reapply the change to the latest text if another writer wins.
  async save(edit) {
    let error;
    for (let attempt = 0; attempt < 3; attempt++) {
      let raw, next;
      try {
        const state = await readSettings();
        if (state.broken) {
          await this.load();
          return { title: "settings.json에 오류가 있습니다. 먼저 수정하세요." };
        }
        ({ raw, person: next } = state);
        edit(next);
      } catch (e) {
        return { title: "settings.json을 읽을 수 없습니다.", body: String(e?.message ?? e) };
      }
      try {
        await writeTextFile(path(), JSON.stringify(next, null, 2) + "\n", raw);
        this.settingsRevision = (this.settingsRevision ?? 0) + 1;
        Object.assign(this, { person: next, broken: false, readError: null });
        return null;
      } catch (e) {
        error = e;
      }
    }
    return { title: "settings.json에 저장하지 못했습니다.", body: String(error?.message ?? error) };
  },
};
