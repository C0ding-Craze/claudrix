(() => {
  'use strict';
  function readVarint(bytes, start) {
    let value = 0;
    let factor = 1;
    for (let i = start; i < bytes.length && i - start < 10; i++) {
      value += (bytes[i] & 0x7f) * factor;
      factor *= 128;
      if (!(bytes[i] & 0x80)) return [value, i + 1];
    }
    return null;
  }

  function parseMessage(bytes) {
    const fields = [];
    let i = 0;
    while (i < bytes.length) {
      const key = readVarint(bytes, i);
      if (!key) return null;
      i = key[1];
      const num = Math.floor(key[0] / 8);
      const type = key[0] % 8;
      if (num === 0 || num > 536870911) return null;
      if (type === 0) {
        const v = readVarint(bytes, i);
        if (!v) return null;
        fields.push({ type, value: v[0] });
        i = v[1];
      } else if (type === 1) {
        if (i + 8 > bytes.length) return null;
        fields.push({ type, value: new DataView(bytes.buffer, bytes.byteOffset + i, 8).getFloat64(0, true) });
        i += 8;
      } else if (type === 2) {
        const size = readVarint(bytes, i);
        if (!size || size[1] + size[0] > bytes.length) return null;
        fields.push({ type, value: bytes.subarray(size[1], size[1] + size[0]) });
        i = size[1] + size[0];
      } else if (type === 5) {
        if (i + 4 > bytes.length) return null;
        i += 4;
      } else {
        return null;
      }
    }
    return fields;
  }

  window.__claudrix = { parseMessage };
})();
