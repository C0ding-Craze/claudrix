(() => {
  'use strict';
  const TM = globalThis.TM;
  const GAP = 8;
  const EDGE = 4;
  const SNAP = 40;
  let elements = null;
  let composer = null;
  let frame = 0;
  let resizeObserver = null;
  function currentComposer() {
    if (composer?.isConnected && composer.offsetWidth) return composer;
    const next = TM.findComposer();
    if (next !== composer) {
      composer = next;
      resizeObserver.disconnect();
      for (let node = composer; node; node = node.parentElement) resizeObserver.observe(node);
    }
    return composer;
  }

  function dockPoint(height) {
    const rect = currentComposer()?.getBoundingClientRect();
    if (!rect?.width) return null;
    return { x: rect.left, y: rect.top - height - GAP, maxWidth: rect.width };
  }

  function placePanel(panel, x, y, height, docked) {
    const above = y - 16;
    const below = innerHeight - y - height - 16;
    const up = above > below || (docked && above >= 240);
    panel.classList.toggle('up', up);
    panel.classList.toggle('rt', x + panel.offsetWidth > innerWidth - 8);
    panel.style.maxHeight = `${Math.max(140, Math.min(up ? above : below, innerHeight * 0.8))}px`;
  }

  function apply() {
    if (!elements) return;
    const { wrap, pill, panel } = elements;
    const { position, width } = TM.prefs;
    const compact = pill.classList.contains('compact');
    wrap.style.width = compact ? 'auto' : `${width}px`;

    const point = position || dockPoint(pill.offsetHeight);
    wrap.style.visibility = point ? '' : 'hidden';
    if (!point) return;
    if (!compact && point.maxWidth) wrap.style.width = `${Math.min(width, point.maxWidth)}px`;

    const x = TM.clamp(point.x, EDGE, Math.max(EDGE, innerWidth - wrap.offsetWidth - EDGE));
    const y = TM.clamp(point.y, EDGE, Math.max(EDGE, innerHeight - pill.offsetHeight - EDGE));
    wrap.style.left = `${x}px`;
    wrap.style.top = `${y}px`;
    if (!panel.hidden) placePanel(panel, x, y, pill.offsetHeight, !position);
  }

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      apply();
    });
  }

  function snap() {
    const { position } = TM.prefs;
    const dock = position && dockPoint(elements.pill.offsetHeight);
    if (dock && Math.hypot(position.x - dock.x, position.y - dock.y) < SNAP) TM.prefs.position = null;
  }

  function start(parts) {
    elements = parts;
    resizeObserver = new ResizeObserver(schedule);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
  }

  TM.position = { start, apply, schedule, snap };
})();
