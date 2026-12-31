(() => {
  'use strict';
  const TM = globalThis.TM;
  const ext = globalThis.browser ?? globalThis.chrome;
  const KEYS = { prefs: 'usageBar.prefs', usage: 'usageBar.usage' };

  const write = async (key, value) => {
    try {
      await ext.storage.local.set({ [key]: value });
    } catch (_) {}
  };

  TM.storage = {
    savePrefs: () => write(KEYS.prefs, { ...TM.prefs }),
    saveUsage: () => write(KEYS.usage, { org: TM.state.usageOrg, windows: TM.state.usage }),
    async load() {
      try {
        const saved = await ext.storage.local.get([KEYS.prefs, KEYS.usage]);
        const prefs = saved[KEYS.prefs] || {};
        const { position } = prefs;
        TM.prefs.position = Number.isFinite(position?.x) && Number.isFinite(position?.y) ? position : null;
        TM.prefs.width = TM.clamp(Number(prefs.width) || TM.prefs.width, TM.limits.minWidth, TM.limits.maxWidth);
        TM.prefs.compact = prefs.compact === true;
        TM.prefs.fade = prefs.fade !== false;
        const usage = saved[KEYS.usage];
        if (usage?.windows) {
          TM.state.usageOrg = usage.org ?? null;
          TM.state.usage = usage.windows;
        }
      } catch (_) {}
    }
  };
})();
