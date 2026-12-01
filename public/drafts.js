const CppDrafts = (() => {
  const sharedKey = "cpp-learn-drafts-v3";
  const previousSharedKey = "cpp-learn-drafts-v2";
  const sessionKey = "cpp-learn-tab-drafts";
  const resetKey = "cpp-learn-reset-v3";

  function draftKey(lesson) {
    return lesson.revisedTask ? `course2:${lesson.id}` : String(lesson.id);
  }

  function create(lessons, initialEpoch, legacyDrafts, onChange) {
    const starters = new Map(lessons.map(lesson => [draftKey(lesson), lesson.starterCode ?? ""]));
    const draftKeys = new Set([...starters.keys(), ...lessons.map(lesson => String(lesson.id))]);
    const branch = crypto.randomUUID?.() ?? Date.now() + "-" + Math.random();
    const bases = new Map();
    let epoch = initialEpoch;
    let pending = readSession();
    let scheduled = false;
    let revision = 0;
    let writable = true;
    let sessionSaved = true;

    function readSession() {
      try {
        const saved = JSON.parse(sessionStorage.getItem(sessionKey));
        return new Map(saved?.resetId === epoch ? Object.entries(saved.drafts).filter(([key, entry]) =>
          draftKeys.has(key) && typeof entry?.code === "string" && typeof entry.branch === "string"
        ) : []);
      } catch {
        return new Map();
      }
    }

    function writeSession() {
      try {
        if (pending.size) sessionStorage.setItem(sessionKey, JSON.stringify({
          resetId: epoch, drafts: Object.fromEntries(pending)
        }));
        else sessionStorage.removeItem(sessionKey);
        sessionSaved = true;
      } catch {
        sessionSaved = false;
      }
    }

    function readShared() {
      try {
        const raw = localStorage.getItem(sharedKey) ?? localStorage.getItem(previousSharedKey);
        const stored = JSON.parse(raw);
        const current = stored && (stored.resetId ?? "") === epoch ? stored : null;
        const drafts = current?.drafts ?? (epoch === "" && !raw ? legacyDrafts() : {});
        return {
          drafts: Object.fromEntries([...draftKeys]
            .filter(key => typeof drafts?.[key] === "string").map(key => [key, drafts[key]])),
          copies: Object.fromEntries([...draftKeys].flatMap(key => {
            const copies = current?.copies?.[key];
            return copies && typeof copies === "object"
              ? [[key, Object.fromEntries(Object.entries(copies).filter(([, code]) => typeof code === "string"))]]
              : [];
          }))
        };
      } catch {
        return null;
      }
    }

    function load(lesson) {
      const key = draftKey(lesson);
      const saved = readShared()?.drafts[key] ?? null;
      bases.set(key, saved);
      return pending.get(key)?.code ?? saved ?? starters.get(key);
    }

    function flush() {
      if (!pending.size) return;
      const shared = readShared();
      if (!shared || (localStorage.getItem(resetKey) ?? "") !== epoch) throw new Error();
      const saved = [];
      let changed = false;
      for (const [key, entry] of pending) {
        const current = shared.drafts[key] ?? null;
        const desired = entry.code === starters.get(key) ? null : entry.code;
        if (current !== entry.base && current !== desired) {
          const copies = shared.copies[key] ??= {};
          if (copies[entry.branch] !== entry.code) {
            copies[entry.branch] = entry.code;
            changed = true;
          }
          continue;
        }
        if (current !== desired) {
          if (desired === null) delete shared.drafts[key];
          else shared.drafts[key] = desired;
          changed = true;
        }
        if (Object.hasOwn(shared.copies[key] ?? {}, entry.branch)) {
          delete shared.copies[key][entry.branch];
          if (!Object.keys(shared.copies[key]).length) delete shared.copies[key];
          changed = true;
        }
        saved.push([key, desired]);
      }
      if (changed) localStorage.setItem(sharedKey, JSON.stringify({ resetId: epoch, ...shared }));
      for (const [key, source] of saved) {
        bases.set(key, source);
        pending.delete(key);
      }
      writable = true;
      writeSession();
    }

    function retry() {
      if (!pending.size || scheduled) return;
      scheduled = true;
      const savingEpoch = epoch;
      let attemptedRevision = revision;
      const locked = navigator.locks?.request(sharedKey, () => {
        if (epoch === savingEpoch) {
          attemptedRevision = revision;
          flush();
        }
      });
      (locked ?? Promise.reject()).catch(() => {
        if (epoch === savingEpoch) writable = false;
      }).finally(() => {
        scheduled = false;
        onChange();
        if (epoch !== savingEpoch || attemptedRevision !== revision) retry();
      });
    }

    function update(lesson, code) {
      const key = draftKey(lesson);
      const existing = pending.get(key);
      const base = existing ? existing.base : bases.get(key) ?? null;
      pending.set(key, { code, base, branch });
      revision += 1;
      writeSession();
      retry();
    }

    function status(lesson, currentCode) {
      const key = draftKey(lesson);
      const shared = readShared();
      const stored = shared?.drafts[key] ?? null;
      const local = pending.get(key);
      const copies = Object.values(shared?.copies[key] ?? {});
      const changedElsewhere = shared && stored !== (local ? local.base : bases.get(key) ?? null);
      const savedSource = stored ?? (changedElsewhere ? starters.get(key) : null);
      const oldKey = String(lesson.id);
      const archive = lesson.revisedTask ? [
        pending.get(oldKey)?.code,
        shared?.drafts[oldKey],
        ...Object.values(shared?.copies[oldKey] ?? {})
      ].filter(code => typeof code === "string" && code !== currentCode) : [];
      const sources = [...new Set([currentCode, ...copies, savedSource, ...archive].filter(code => code !== null))];
      let message = "";
      if (local && !writable) {
        message = sessionSaved ? "改动仅保存在此标签页。" : "改动暂留在编辑器，请下载备份。";
      } else if (local && changedElsewhere && stored !== local.code) {
        message = copies.includes(local.code) ? "各版本已分别保存。" : "本页改动正在另存为一份草稿。";
      } else if (!local && changedElsewhere && stored !== currentCode) {
        message = "另一页已保存新版本。";
      } else if (copies.some(code => code !== currentCode)) {
        message = "本章另有草稿备份。";
      } else if (archive.length) {
        message = "本章有旧版草稿，可下载找回。";
      }
      return { message, sources };
    }

    function hasDrafts() {
      const shared = readShared();
      return pending.size > 0 || Object.keys(shared?.drafts ?? {}).length > 0 ||
        Object.values(shared?.copies ?? {}).some(copies => Object.keys(copies).length > 0);
    }

    function changeEpoch(nextEpoch) {
      epoch = nextEpoch;
      bases.clear();
      pending = readSession();
      writable = true;
      writeSession();
    }

    function reset(nextEpoch) {
      changeEpoch(nextEpoch);
      const clear = () => {
        try {
          const stored = JSON.parse(localStorage.getItem(sharedKey));
          if ((localStorage.getItem(resetKey) ?? "") === nextEpoch && stored?.resetId !== nextEpoch) {
            localStorage.setItem(sharedKey, JSON.stringify({ resetId: nextEpoch, drafts: {}, copies: {} }));
          }
        } catch {}
      };
      if (navigator.locks) navigator.locks.request(sharedKey, clear).catch(() => {});
      else clear();
    }

    return { load, update, status, hasDrafts, retry, changeEpoch, reset, sharedKey };
  }

  return { create };
})();
