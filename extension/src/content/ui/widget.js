(() => {
  'use strict';
  const TM = globalThis.TM;
  let host, shadow, wrap, pill, panel;
  let frame = 0;

  function isDark() {
    const root = document.documentElement;
    const mode = root.getAttribute('data-mode') || root.getAttribute('data-theme');
    if (mode === 'dark' || mode === 'light') return mode === 'dark';
    return root.classList.contains('dark') || matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function setHtml(element, html) {
    if (element.lastHtml === html) return;
    const focused = element.contains(shadow.activeElement) ? shadow.activeElement.dataset.act : null;
    const scroll = element.scrollTop;
    element.innerHTML = html;
    element.lastHtml = html;
    element.scrollTop = scroll;
    if (focused) element.querySelector(`[data-act="${focused}"]`)?.focus({ preventScroll: true });
  }

  const hasUsage = (windows) => Boolean(windows.session || windows.weekly);

  function paint() {
    if (TM.pointer.isPressed()) return;
    const dark = isDark();
    const windows = TM.usage.visible();
    const compact = TM.prefs.compact && hasUsage(windows);
    wrap.classList.toggle('dark', dark);
    wrap.classList.toggle('fade', TM.prefs.fade && !TM.prefs.panelOpen && hasUsage(windows));
    pill.classList.toggle('compact', compact);
    setHtml(pill, compact ? TM.views.badge(windows, dark) : TM.views.pill(windows, dark));
    panel.hidden = !TM.prefs.panelOpen;
    if (TM.prefs.panelOpen) setHtml(panel, TM.views.panel(windows, dark));
    TM.position.apply();
  }

  function render() {
    if (!wrap || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      paint();
    });
  }

  function update() {
    TM.storage.savePrefs();
    render();
  }

  function onClick(event) {
    if (TM.pointer.consumeClick()) return;
    const action = event.target.closest('[data-act]')?.dataset.act;
    if (action === 'toggle' && event.detail < 2) {
      TM.prefs.panelOpen = !TM.prefs.panelOpen;
      update();
    } else if (action === 'copy') {
      TM.exporter.copy();
    } else if (action === 'download') {
      TM.exporter.download();
    }
  }

  function onChange(event) {
    if (event.target.dataset.act !== 'fade') return;
    TM.prefs.fade = event.target.checked;
    update();
  }

  function onDoubleClick(event) {
    if (!event.target.closest('.pill') || event.target.closest('.rz, .hint')) return;
    if (!hasUsage(TM.usage.visible())) return;
    if (event.target.closest('[data-act="toggle"]')) TM.prefs.panelOpen = !TM.prefs.panelOpen;
    TM.prefs.compact = !TM.prefs.compact;
    if (TM.prefs.compact && TM.prefs.width < TM.limits.collapseWidth) TM.prefs.width = TM.limits.expandedWidth;
    update();
  }

  function mount() {
    host = document.createElement('div');
    host.id = 'claudrix-host';
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${TM.styles}</style><div class="wrap"><div class="pill"></div><div class="panel" hidden></div></div>`;
    wrap = shadow.querySelector('.wrap');
    pill = shadow.querySelector('.pill');
    panel = shadow.querySelector('.panel');
    document.documentElement.appendChild(host);
    TM.position.start({ wrap, pill, panel });

    wrap.addEventListener('click', onClick);
    wrap.addEventListener('change', onChange);
    wrap.addEventListener('dblclick', onDoubleClick);
    TM.pointer.attach(wrap, render);

    new MutationObserver(render).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-mode', 'data-theme']
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
    render();
  }

  function refreshLive() {
    if (!wrap || TM.pointer.isPressed()) return;
    if (!host.isConnected) document.documentElement.appendChild(host);
    for (const element of wrap.querySelectorAll('[data-live]')) {
      const text = TM.views.live(element.dataset.live);
      if (element.textContent !== text) element.textContent = text;
    }
    const cacheFill = wrap.querySelector('[data-cache] i');
    const remaining = cacheFill && TM.views.cacheRemaining();
    if (remaining > 0) {
      const value = TM.clamp((remaining / TM.limits.cacheTtl) * 100, 0, 100);
      cacheFill.style.width = `${value}%`;
      cacheFill.style.background = TM.views.color(100 - value, isDark());
    }
    TM.position.schedule();
  }

  TM.widget = { mount, render, refreshLive };
})();
