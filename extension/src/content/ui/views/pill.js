(() => {
  'use strict';
  const TM = globalThis.TM;
  const { percent } = TM.format;
  const { color, live } = TM.views;

  const meter = (label, short, kind, window, dark) => `
    <span class="lm">
      <span class="t">
        <small><span class="fl">${label}</span><span class="sh">${short}</span></small>
        <span class="rs" data-live="brief:${kind}">${live('brief:' + kind)}</span>
        <b>${percent(window)}</b>
      </span>
      <span class="mb"><i style="width:${window ? TM.clamp(window.util, 0, 100) : 0}%;background:${window ? color(window.util, dark) : 'transparent'}"></i></span>
    </span>`;

  const hint = () =>
    `<button class="hint" data-act="toggle" title="Show / hide details"><span class="fl">Send a message to see your usage</span><span class="sh">Send a message</span></button>`;

  function pill(windows, dark) {
    const content = windows.session || windows.weekly
      ? `<button class="seg" data-act="toggle" title="Show / hide details">${meter('Session', 'S', 'session', windows.session, dark)}${meter('Weekly', 'W', 'weekly', windows.weekly, dark)}</button>`
      : hint();
    return `<button class="grip" title="Drag to move · double-click the pill for compact mode" aria-label="Move widget">⋮⋮</button>${content}<span class="rz" title="Drag to resize" role="separator" aria-orientation="vertical" aria-label="Resize widget"></span>`;
  }

  TM.views.pill = pill;
})();
