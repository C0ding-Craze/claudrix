(() => {
  'use strict';
  const TM = globalThis.TM;
  const KINDS = { '5h': 'session', five_hour: 'session', '7d': 'weekly', seven_day: 'weekly' };

  function collect(data, scale, fromEndpoint) {
    const found = {};
    const walk = (node, depth) => {
      if (!node || typeof node !== 'object' || depth > 4) return;
      for (const [key, value] of Object.entries(node)) {
        const kind = KINDS[key.toLowerCase()];
        if (kind && value === null && fromEndpoint) {
          found[kind] ??= { util: 0, reset: null, placeholder: true };
        } else if (!value || typeof value !== 'object' || Array.isArray(value)) {
          continue;
        } else if (kind && typeof value.utilization === 'number') {
          found[kind] = {
            util: TM.clamp(value.utilization * scale, 0, 100),
            reset: TM.toMs(value.resets_at ?? value.reset_at ?? value.resetsAt)
          };
        } else if (!kind) {
          walk(value, depth + 1);
        }
      }
    };
    walk(data, 0);
    return found;
  }

  const isLive = (window) => !window.reset || window.reset > TM.now();

  function useOrg(org) {
    if (!org || TM.state.usageOrg === org) return;
    const switched = TM.state.usageOrg !== null;
    TM.state.usageOrg = org;
    if (!switched) return;
    TM.state.usage = {};
    TM.state.plan = null;
    TM.fetchPlan().then(TM.widget.render);
  }

  function apply(found) {
    let changed = false;
    for (const [kind, next] of Object.entries(found)) {
      const previous = TM.state.usage[kind];
      const previousIsReal = previous && !previous.placeholder && isLive(previous);
      if (next.placeholder && previousIsReal) continue;
      if (!next.reset && !next.placeholder && previousIsReal) next.reset = previous.reset;
      TM.state.usage[kind] = next;
      if (!previous || ['util', 'reset', 'placeholder'].some((key) => previous[key] !== next[key])) changed = true;
    }
    if (changed) TM.storage.saveUsage();
  }

  function visible() {
    const showPlaceholders = TM.state.plan && TM.state.plan !== 'Free';
    return Object.fromEntries(
      Object.entries(TM.state.usage).filter(([, w]) => isLive(w) && (!w.placeholder || showPlaceholders))
    );
  }

  TM.usage = {
    useOrg,
    applyPercent: (data) => apply(collect(data, 1, true)),
    applyFraction: (data) => apply(collect(data, 100, false)),
    visible
  };
})();
