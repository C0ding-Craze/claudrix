(() => {
  'use strict';
  const MAX_FRAME = 64 * 1024 * 1024;
  const tm = window.__claudrix;
  if (!tm) return;
  const { mayContainWindow, scan, toWindows } = tm;

  const gunzip = async (bytes) => {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };

  async function readFrame(flags, payload) {
    if (flags & 2 || !payload.length) return null;
    const data = flags & 1 ? await gunzip(payload) : payload;
    if (!mayContainWindow(data)) return null;
    const found = {};
    scan(data, 0, found);
    return toWindows(found);
  }

  async function read(response, onWindows) {
    const reader = response.body.getReader();
    let buffer = new Uint8Array(1 << 16);
    let length = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        if (length + value.length > buffer.length) {
          let capacity = buffer.length;
          while (capacity < length + value.length) capacity *= 2;
          const grown = new Uint8Array(capacity);
          grown.set(buffer.subarray(0, length));
          buffer = grown;
        }
        buffer.set(value, length);
        length += value.length;
        let offset = 0;
        while (length - offset >= 5) {
          const size = new DataView(buffer.buffer, offset + 1, 4).getUint32(0);
          if (size > MAX_FRAME) {
            reader.cancel().catch(() => {});
            return;
          }
          if (length - offset < 5 + size) break;
          const frame = buffer.slice(offset + 5, offset + 5 + size);
          const windows = await readFrame(buffer[offset], frame).catch(() => null);
          if (windows) onWindows(windows);
          offset += 5 + size;
        }
        if (offset) {
          buffer.copyWithin(0, offset, length);
          length -= offset;
        }
      }
    } catch (_) {
      return;
    }
  }

  tm.read = read;
})();
