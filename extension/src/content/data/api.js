(() => {
  'use strict';
  const TM = globalThis.TM;
  const { getJson, getOrg } = TM.client;

  const pending = new Map();
  async function fetchUsage() {
    TM.state.usageTriedAt = TM.now();
    const org = await getOrg();
    if (org) {
      TM.usage.useOrg(org);
      const data = await getJson(`/api/organizations/${org}/usage`);
      if (data) TM.usage.applyPercent(data);
    }
  }

  function fetchConversation() {
    const id = TM.state.chatId;
    if (!id) return Promise.resolve(null);
    if (!pending.has(id)) {
      const request = (async () => {
        const org = await getOrg();
        if (!org) return null;
        const data = await getJson(
          `/api/organizations/${org}/chat_conversations/${id}?tree=True&rendering_mode=messages&render_all_tools=true`
        );
        if (data && id === TM.state.chatId) TM.conversation.set(data);
        return data;
      })().finally(() => pending.delete(id));
      pending.set(id, request);
    }
    return pending.get(id);
  }

  TM.api = { getOrg, fetchPlan: TM.fetchPlan, fetchUsage, fetchConversation };
})();
