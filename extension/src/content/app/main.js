(() => {
  'use strict';
  const TM = globalThis.TM;
  const state = TM.state;
  let nextExpiry = 0;

  function findNextExpiry() {
    const times = Object.values(TM.usage.visible()).map((w) => w.reset);
    const cache = TM.views.cacheRemaining();
    if (cache > 0) times.push(TM.now() + cache);
    const upcoming = times.filter(Boolean);
    return upcoming.length ? Math.min(...upcoming) : 0;
  }

  function refresh() {
    nextExpiry = findNextExpiry();
    TM.widget.render();
  }

  const refreshUsage = () => TM.api.fetchUsage().then(refresh);
  const refreshConversation = () => TM.api.fetchConversation().then(refresh);

  function onNavigate() {
    const id = TM.chatIdFromPath();
    if (id === state.chatId) return;
    state.chatId = id;
    state.conversation = null;
    state.stats = null;
    state.action = null;
    refresh();
    if (!id) return;
    setTimeout(() => {
      if (id === state.chatId && !state.stats) refreshConversation();
    }, 2500);
  }

  function onReplyEnd({ chatId, at }) {
    if (chatId) state.replyEnds[chatId] = at;
    onNavigate();
    refresh();
    setTimeout(refreshConversation, 1500);
    setTimeout(refreshUsage, 3000);
  }

  const handlers = {
    nav: onNavigate,
    reply_end: onReplyEnd,
    conversation({ id, data }) {
      onNavigate();
      if (id === state.chatId && TM.conversation.set(data)) refresh();
    },
    async usage({ org, data }) {
      if (org !== (await TM.api.getOrg())) return;
      TM.usage.useOrg(org);
      TM.usage.applyPercent(data);
      refresh();
    },
    limits({ windows }) {
      TM.usage.applyFraction(windows);
      refresh();
    }
  };

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.data?.tag !== 'claudrix' || !event.data.payload) return;
    handlers[event.data.type]?.(event.data.payload);
  });

  function tick() {
    if (document.hidden) return;
    onNavigate();
    if (nextExpiry && TM.now() >= nextExpiry) {
      refresh();
      refreshUsage();
    } else {
      TM.widget.refreshLive();
    }
    if (TM.now() - state.usageTriedAt > TM.limits.pollMs) refreshUsage();
  }

  async function start() {
    await TM.storage.load();
    TM.usage.useOrg(await TM.api.getOrg());
    TM.widget.mount();
    onNavigate();
    TM.api.fetchPlan().then(refresh);
    refreshUsage();
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      refresh();
      if (TM.now() - state.usageTriedAt > TM.limits.pollMs / 2) refreshUsage();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
