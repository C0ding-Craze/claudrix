(() => {
  'use strict';
  const TM = globalThis.TM;
  const IMAGE_TOKENS = 1500;

  function branch(data) {
    const messages = Array.isArray(data?.chat_messages) ? data.chat_messages : [];
    const byId = new Map(messages.map((m) => [m.uuid, m]));
    let current = byId.get(data?.current_leaf_message_uuid);
    if (!current) return [...messages].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    const path = [];
    const seen = new Set();
    while (current && !seen.has(current.uuid)) {
      seen.add(current.uuid);
      path.push(current);
      current = byId.get(current.parent_message_uuid);
    }
    return path.reverse();
  }

  function flatten(content) {
    if (content == null) return '';
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) return content.map(flatten).filter(Boolean).join('\n');
    return content.text || flatten(content.content);
  }

  const filesOf = (message) => ((message.files_v2?.length ? message.files_v2 : message.files) || []).filter(Boolean);
  const isImage = (file) => file.file_kind === 'image' || /^image\//.test(file.mime_type || '');

  function messageTokens(message) {
    const estimate = TM.estimateTokens;
    let total = 0;
    if (Array.isArray(message.content) && message.content.length) {
      for (const block of message.content) {
        if (!block || block.type === 'thinking') continue;
        if (block.type === 'tool_use') total += estimate(`${block.name || ''} ${JSON.stringify(block.input || {})}`);
        else if (block.type === 'tool_result') total += estimate(flatten(block.content));
        else total += estimate(block.text);
      }
    } else {
      total += estimate(message.text);
    }
    for (const attachment of message.attachments || []) total += estimate(attachment?.extracted_content);
    return total + filesOf(message).filter(isImage).length * IMAGE_TOKENS;
  }

  function analyze(data) {
    const messages = branch(data);
    let total = 0;
    let lastReplyAt = null;
    for (const message of messages) {
      total += messageTokens(message);
      if (message.sender !== 'human') lastReplyAt = TM.toMs(message.updated_at || message.created_at) ?? lastReplyAt;
    }
    return { total, count: messages.length, lastReplyAt, model: data.model };
  }

  function set(data) {
    if (!Array.isArray(data?.chat_messages)) return false;
    TM.state.conversation = data;
    TM.state.stats = analyze(data);
    return true;
  }

  TM.conversation = { branch, flatten, filesOf, set };
})();
