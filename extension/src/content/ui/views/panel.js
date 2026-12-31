(() => {
  'use strict';
  const TM = globalThis.TM;
  const { escape, tokens } = TM.format;
  const { color, bar, live, cacheRemaining } = TM.views;

  function limitRow(label, span, kind, window, dark) {
    if (!window) {
      return `<div class="lim"><div class="row"><span>${label}<em>${span}</em></span><b>—</b></div>${bar(0, dark)}<div class="sub">No data yet — send a message</div></div>`;
    }
    return `<div class="lim">
      <div class="row"><span>${label}<em>${span}</em></span><b style="color:${color(window.util, dark)}">${window.util.toFixed(window.util < 10 ? 1 : 0)}%</b></div>
      ${bar(window.util, dark)}
      <div class="sub" data-live="reset:${kind}">${live('reset:' + kind)}</div>
    </div>`;
  }

  function contextSection(dark) {
    const { stats } = TM.state;
    if (!stats) return '<div class="sub">Open a conversation to see its size.</div>';
    const limit = TM.contextLimit(stats.model);
    const used = (stats.total / limit) * 100;
    const warning = used >= 80 ? '<div class="warn">Context is getting full — consider continuing in a new chat.</div>' : '';
    return `<div class="row"><span>${tokens(stats.total)} / ${tokens(limit)} (est.)</span><b style="color:${color(used, dark)}">${used.toFixed(1)}%</b></div>
      ${bar(used, dark)}${warning}`;
  }

  function cacheSection(dark) {
    const remaining = cacheRemaining();
    if (remaining === null) return '<div class="sub">No recent reply in this chat.</div>';
    if (remaining <= 0) return '<div class="sub">Cold — next message re-reads the context.</div>';
    const value = TM.clamp((remaining / TM.limits.cacheTtl) * 100, 0, 100);
    return `<div class="row"><span>Warm — cheaper to continue</span><b data-live="cache">${live('cache')}</b></div>
      ${bar(value, dark, 100 - value, 'data-cache')}`;
  }

  function exportSection() {
    const { chatId, action } = TM.state;
    const disabled = !chatId || action?.busy ? 'disabled' : '';
    const text = (kind, idle, busy, done) => {
      if (action?.kind !== kind || action.failed) return idle;
      return action.busy ? busy : done;
    };
    const note = action?.message || 'Copies or saves this chat as Markdown with a handoff note.';
    return `<div class="actions">
        <button class="btn" data-act="copy" ${disabled}>${text('copy', 'Copy chat', 'Copying…', 'Copied ✓')}</button>
        <button class="btn secondary" data-act="download" ${disabled}>${text('download', 'Download .md', 'Saving…', 'Saved ✓')}</button>
      </div>
      <div class="sub" role="status">${escape(note)}</div>`;
  }

  function panel(windows, dark) {
    const { plan } = TM.state;
    return `${plan ? `<div class="row"><span>Plan</span><b>${escape(plan)}</b></div>` : ''}
      <h4>Limits</h4>
      ${limitRow('Session limit', '5 h', 'session', windows.session, dark)}
      ${limitRow('Weekly limit', '7 d', 'weekly', windows.weekly, dark)}
      <h4>Context</h4>
      ${contextSection(dark)}
      <h4>Prompt cache</h4>
      ${cacheSection(dark)}
      <h4>Continue elsewhere</h4>
      ${exportSection()}
      <label class="chk"><input type="checkbox" data-act="fade" ${TM.prefs.fade ? 'checked' : ''}> Fade when idle (while the panel is closed)</label>
      <div class="sub" style="margin-top:10px">Drag ⋮⋮ to move · drag the right edge to resize · double-click the pill to toggle compact mode.</div>`;
  }

  TM.views.panel = panel;
})();
