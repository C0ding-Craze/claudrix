(() => {
  'use strict';
  const TM = globalThis.TM;
  const color = (value, dark) =>
    `hsl(${Math.round(TM.clamp(120 - 1.2 * TM.clamp(value, 0, 100), 0, 120))} 72% ${dark ? 54 : 42}%)`;

  function cacheRemaining() {
    const { chatId, stats, replyEnds } = TM.state;
    if (!stats?.count) return null;
    const last = Math.max(replyEnds[chatId] || 0, stats.lastReplyAt || 0);
    return last ? last + TM.limits.cacheTtl - TM.now() : null;
  }

  function live(name) {
    const [type, kind] = name.split(':');
    if (type === 'cache') return TM.format.clock(cacheRemaining() ?? 0);
    const reset = TM.usage.visible()[kind]?.reset;
    if (type === 'brief') return reset ? TM.format.brief(reset - TM.now()) : '';
    return reset ? `⏱ Resets in ${TM.format.countdown(reset - TM.now())}` : 'Window not started';
  }

  const bar = (value, dark, colorValue = value, attrs = '') =>
    `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(TM.clamp(value, 0, 100))}" ${attrs}><i style="width:${TM.clamp(value, 0, 100)}%;background:${color(colorValue, dark)}"></i></div>`;

  TM.views = { color, bar, live, cacheRemaining };
})();
