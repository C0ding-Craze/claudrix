(() => {
  'use strict';
  const tm = window.__claudrix;
  if (!tm) return;
  const { parseMessage } = tm;

  const equalsText = (bytes, text) =>
    bytes.length === text.length && [...text].every((c, i) => bytes[i] === c.charCodeAt(0));

  function mayContainWindow(bytes) {
    for (let i = 0; i < bytes.length - 1; i++) {
      if ((bytes[i] === 0x35 && bytes[i + 1] === 0x68) || (bytes[i] === 0x37 && bytes[i + 1] === 0x64)) return true;
    }
    return false;
  }

  function extractWindow(fields) {
    const nowSeconds = Date.now() / 1000;
    let utilization = null;
    let reset = null;
    const walk = (list, depth) => {
      if (depth > 6) return;
      for (const { type, value } of list) {
        if (type === 1 && utilization === null && value >= 0 && value <= 1.5) utilization = value;
        else if (type === 0 && reset === null && value > nowSeconds - 3600 && value < nowSeconds + 8 * 86400) reset = value;
        else if (type === 2 && value.length > 1) {
          const nested = parseMessage(value);
          if (nested) walk(nested, depth + 1);
        }
      }
    };
    walk(fields, 0);
    return { utilization, reset };
  }

  function scan(bytes, depth, found) {
    if (depth > 8) return;
    const fields = parseMessage(bytes);
    if (!fields) return;
    const nested = fields.filter((f) => f.type === 2);
    const key = ['5h', '7d'].find((name) => nested.some((f) => equalsText(f.value, name)));
    if (key) {
      found[key] = extractWindow(fields);
      return;
    }
    for (const f of nested) if (f.value.length > 1) scan(f.value, depth + 1, found);
  }

  function toWindows(found) {
    const entries = Object.entries(found).filter(([, w]) => w.reset !== null);
    if (!entries.some(([, w]) => w.utilization !== null)) return null;
    return Object.fromEntries(
      entries.map(([key, w]) => [key, { utilization: w.utilization ?? 0, resets_at: w.reset }])
    );
  }

  Object.assign(tm, { mayContainWindow, scan, toWindows });
})();
