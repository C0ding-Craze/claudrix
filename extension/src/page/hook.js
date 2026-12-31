(() => {
  'use strict';
  const connect = window.__claudrix;
  delete window.__claudrix;
  if (!connect || window.__claudrixHooked) return;
  window.__claudrixHooked = true;
  const { post, pageChatId, readEvents } = connect;

  const RE_CONVERSATION = /\/api\/organizations\/[^/]+\/chat_conversations\/([0-9a-f-]{36})(?:\?|$)/i;
  const RE_USAGE = /\/api\/organizations\/([^/]+)\/usage(?:\?|$)/i;
  const RE_COMPLETION = /\/chat_conversations\/([0-9a-f-]{36})\/(?:completion|retry_completion)(?:\?|$)/i;
  const RE_TIMELINE = /ConversationService\/StreamTimeline/i;

  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const startChatId = pageChatId();
    const response = await originalFetch.apply(this, args);
    try {
      const [request, init = {}] = args;
      const url = request instanceof Request ? request.url : String(request);
      const method = String(init.method || (request instanceof Request ? request.method : 'GET')).toUpperCase();
      inspect(url, method, response, startChatId);
    } catch (_) {}
    return response;
  };

  for (const name of ['pushState', 'replaceState']) {
    const original = history[name];
    history[name] = function (...args) {
      const result = original.apply(this, args);
      post('nav', {});
      return result;
    };
  }
  window.addEventListener('popstate', () => post('nav', {}));

  function inspect(url, method, response, startChatId) {
    if (!response.ok || !(url.includes('/api/') || url.includes('claudeai-rpc'))) return;

    if (method === 'GET') {
      const usage = url.match(RE_USAGE);
      const conversation = url.match(RE_CONVERSATION);
      if (usage) {
        response.clone().json().then((data) => post('usage', { org: usage[1], data }), () => {});
      } else if (conversation) {
        response.clone().json().then((data) => post('conversation', { id: conversation[1], data }), () => {});
      }
      return;
    }

    if (method !== 'POST' || !response.body) return;
    const contentType = response.headers.get('content-type') || '';
    if (RE_TIMELINE.test(url) || contentType.includes('connect+proto')) {
      connect.read(response.clone(), (windows) => {
        post('limits', { windows });
        post('reply_end', { chatId: startChatId || pageChatId(), at: Date.now() });
      });
      return;
    }
    const completion = url.match(RE_COMPLETION);
    if (completion || contentType.includes('text/event-stream')) {
      readEvents(response.clone(), completion?.[1] ?? null, startChatId);
    }
  }
})();
