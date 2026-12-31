(() => {
  'use strict';
  const tm = window.__claudrix;
  if (!tm) return;
  const post = (type, payload) => window.postMessage({ tag: 'claudrix', type, payload }, location.origin);
  const pageChatId = () => location.pathname.match(/^\/chat\/([0-9a-f-]{36})/i)?.[1] ?? null;

  async function readEvents(response, urlChatId, startChatId) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let sawLimit = false;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data:') || !line.includes('message_limit')) continue;
          try {
            const event = JSON.parse(line.slice(5));
            if (event?.type !== 'message_limit') continue;
            sawLimit = true;
            post('limits', { windows: event.message_limit?.windows ?? event.message_limit });
          } catch (_) {}
        }
      }
    } catch (_) {}
    if (urlChatId || sawLimit) {
      post('reply_end', { chatId: urlChatId || startChatId || pageChatId(), at: Date.now() });
    }
  }

  Object.assign(tm, { post, pageChatId, readEvents });
})();
