(() => {
  'use strict';
  const TM = globalThis.TM;
  const { percent } = TM.format;
  const { color } = TM.views;

  function ring(radius, window, dark) {
    const circle = `cx="23" cy="23" r="${radius}" fill="none" stroke-width="4"`;
    const track = `<circle ${circle} stroke="var(--track)"/>`;
    if (!window || window.util <= 0) return track;
    const length = 2 * Math.PI * radius;
    const dash = `${((length * window.util) / 100).toFixed(2)} ${length.toFixed(2)}`;
    return `${track}<circle ${circle} stroke="${color(window.util, dark)}" stroke-linecap="round" stroke-dasharray="${dash}" transform="rotate(-90 23 23)"/>`;
  }

  function badge({ session, weekly }, dark) {
    const main = (session || weekly).util;
    const label = `Session ${percent(session)} · Weekly ${percent(weekly)} — click: details · drag: move · double-click: expand`;
    return `<button class="badge" data-act="toggle" title="${label}" aria-label="${label}">
      <svg viewBox="0 0 46 46" aria-hidden="true">${ring(19, session, dark)}${ring(12.5, weekly, dark)}
      <text x="23" y="26.5" text-anchor="middle" font-size="10" font-weight="700" fill="var(--fg)">${Math.round(main)}</text></svg>
    </button>`;
  }

  TM.views.badge = badge;
})();
