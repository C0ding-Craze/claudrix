(() => {
  'use strict';
  const TM = (globalThis.TM = {});

  TM.limits = { minWidth: 110, maxWidth: 560, collapseWidth: 140, expandedWidth: 240, cacheTtl: 5 * 60000, pollMs: 60000 };

  TM.prefs = { position: null, width: 340, compact: false, panelOpen: false, fade: true };

  TM.state = {
    chatId: null,
    conversation: null,
    stats: null,
    replyEnds: {},
    usage: {},
    usageOrg: null,
    usageTriedAt: 0,
    plan: null,
    action: null
  };

  TM.now = () => Date.now();
  TM.clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  TM.toMs = (value) => {
    if (value == null) return null;
    if (typeof value === 'number') return value < 1e12 ? value * 1000 : value;
    const time = Date.parse(value);
    return Number.isFinite(time) ? time : null;
  };
  TM.chatIdFromPath = () => location.pathname.match(/^\/chat\/([0-9a-f-]{36})/i)?.[1] ?? null;
})();
