(() => {
  'use strict';
  const TM = globalThis.TM;
  const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const pad = (n) => String(n).padStart(2, '0');

  const split = (ms) => {
    const total = Math.max(0, Math.floor(ms / 1000));
    return {
      total,
      d: Math.floor(total / 86400),
      h: Math.floor((total % 86400) / 3600),
      m: Math.floor((total % 3600) / 60),
      s: total % 60
    };
  };

  TM.format = {
    escape: (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]),

    tokens(n) {
      if (n < 1000) return String(Math.round(n));
      if (n < 10000) return (n / 1000).toFixed(1) + 'k';
      if (n < 999500) return Math.round(n / 1000) + 'k';
      return +(n / 1e6).toFixed(2) + 'M';
    },

    clock(ms) {
      const { total, s } = split(ms);
      return `${Math.floor(total / 60)}:${pad(s)}`;
    },

    countdown(ms) {
      if (ms <= 0) return 'resetting…';
      const { d, h, m, s } = split(ms);
      if (d) return `${d}d ${h}h ${pad(m)}m ${pad(s)}s`;
      if (h) return `${h}h ${pad(m)}m ${pad(s)}s`;
      return `${m}m ${pad(s)}s`;
    },

    brief(ms) {
      if (ms <= 0) return '…';
      const { d, h, m } = split(ms);
      if (d) return `${d}d ${h}h`;
      return h ? `${h}h ${m}m` : `${m}m`;
    },

    percent: (window) => (window ? Math.round(window.util) + '%' : '—')
  };
})();
