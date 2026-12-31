(() => {
  'use strict';
  const TM = globalThis.TM;
  const RESULT_LIMIT = 3000;

  function fence(text, language = '') {
    const runs = String(text).match(/`+/g) || [];
    const marks = '`'.repeat(Math.max(3, ...runs.map((r) => r.length + 1)));
    return `${marks}${language}\n${text}\n${marks}`;
  }

  function toolUse(block) {
    const input = block.input || {};
    const code = [input.content, input.code, input.new_str, input.command, input.text].find((v) => typeof v === 'string' && v);
    const title = input.title ? ` — ${input.title}` : '';
    const path = input.path ? ` (${input.path})` : '';
    const header = `[Claude used tool: ${block.name || 'tool'}${title}${path}]`;
    return code ? `${header}\n${fence(code, typeof input.language === 'string' ? input.language : '')}` : header;
  }

  function blockText(block) {
    if (!block || block.type === 'thinking') return '';
    if (block.type === 'tool_use') return toolUse(block);
    if (block.type === 'tool_result') {
      const text = TM.conversation.flatten(block.content);
      if (!text) return '';
      return `[Tool result]\n${text.length > RESULT_LIMIT ? text.slice(0, RESULT_LIMIT) + '\n… [truncated]' : text}`;
    }
    return typeof block.text === 'string' ? block.text : '';
  }

  function messageSection(message) {
    const parts = Array.isArray(message.content) && message.content.length ? message.content.map(blockText) : [message.text];
    for (const attachment of message.attachments || []) {
      const body = attachment.extracted_content ? '\n' + fence(attachment.extracted_content) : '';
      parts.push(`[Attachment: ${attachment.file_name || 'file'}]${body}`);
    }
    for (const file of TM.conversation.filesOf(message)) {
      const kind = file.file_kind === 'image' ? 'Image' : 'File';
      parts.push(`[${kind} attached: ${file.file_name || 'unnamed'} — binary not included]`);
    }
    const text = parts.filter(Boolean).join('\n\n');
    return text ? `## ${message.sender === 'human' ? 'User' : 'Assistant'}\n\n${text}` : '';
  }

  function toMarkdown(data) {
    const sections = TM.conversation.branch(data).map(messageSection).filter(Boolean);
    const body = sections.join('\n\n---\n\n');
    const size = TM.format.tokens(TM.estimateTokens(body));
    return [
      `# Conversation handoff: ${data.name || 'Untitled chat'}`,
      `> Transcript of an earlier conversation exported from claude.ai on ${new Date().toLocaleString()} (${sections.length} messages, ~${size} tokens). Treat it as context: continue from the final message, keep the same goals, decisions and tone, and ask me if anything is unclear. Images and binary files are not included.`,
      '---',
      body,
      '---',
      '**Continue from here:** '
    ].join('\n\n');
  }

  function fileName(name) {
    const clean = String(name || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().replace(/^\.+/, '');
    return `${Array.from(clean).slice(0, 60).join('').trim() || 'claude-chat'}.md`;
  }

  TM.markdown = { toMarkdown, fileName };
})();
