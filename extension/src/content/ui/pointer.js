(() => {
  'use strict';
  const TM = globalThis.TM;
  const DRAG_THRESHOLD = 4;
  let wrap;
  let repaint;
  let pressed = false;
  let drag = null;
  let resize = null;
  let suppressClick = false;

  const hasUsage = () => {
    const windows = TM.usage.visible();
    return Boolean(windows.session || windows.weekly);
  };

  function onPointerDown(event) {
    if (event.button !== 0) return;
    pressed = true;
    const resizer = event.target.closest('.rz');
    const handle = resizer || event.target.closest('.grip, .badge');
    if (!handle) return;
    try {
      handle.setPointerCapture(event.pointerId);
    } catch (_) {}
    if (resizer) {
      resize = { pointerX: event.clientX, width: wrap.offsetWidth };
    } else {
      const { left, top } = wrap.getBoundingClientRect();
      drag = { pointerX: event.clientX, pointerY: event.clientY, x: left, y: top, moved: false };
    }
  }

  function onPointerMove(event) {
    if (resize) {
      const width = Math.round(resize.width + event.clientX - resize.pointerX);
      TM.prefs.width = TM.clamp(width, TM.limits.minWidth, TM.limits.maxWidth);
      TM.position.apply();
    } else if (drag) {
      const dx = event.clientX - drag.pointerX;
      const dy = event.clientY - drag.pointerY;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      TM.prefs.position = { x: drag.x + dx, y: drag.y + dy };
      TM.position.apply();
    }
  }

  function onRelease() {
    if (!pressed) return;
    pressed = false;
    if (drag?.moved) {
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 60);
      TM.position.snap();
    }
    if (resize && TM.prefs.width < TM.limits.collapseWidth && hasUsage()) {
      TM.prefs.compact = true;
      TM.prefs.width = TM.limits.expandedWidth;
    }
    if (drag?.moved || resize) TM.storage.savePrefs();
    drag = null;
    resize = null;
    repaint();
  }

  function attach(element, render) {
    wrap = element;
    repaint = render;
    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onRelease, true);
    window.addEventListener('pointercancel', onRelease, true);
    window.addEventListener('blur', onRelease);
  }

  function consumeClick() {
    const suppressed = suppressClick;
    suppressClick = false;
    return suppressed;
  }

  TM.pointer = { attach, consumeClick, isPressed: () => pressed };
})();
