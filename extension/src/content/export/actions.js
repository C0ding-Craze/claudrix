(() => {
  'use strict';
  const TM = globalThis.TM;
  const { toMarkdown, fileName } = TM.markdown;
  const { writeClipboard, saveFile } = TM.deliver;
  let clearTimer = 0;

  async function build() {
    const chatId = TM.state.chatId;
    const fresh = await TM.api.fetchConversation();
    const data = fresh || TM.state.conversation;
    if (!data || chatId !== TM.state.chatId) throw new Error('Could not load this chat. Reload the page and try again.');
    return { markdown: toMarkdown(data), name: fileName(data.name) };
  }

  async function run(kind, task) {
    if (TM.state.action?.busy) return;
    clearTimeout(clearTimer);
    TM.state.action = { kind, busy: true };
    TM.widget.render();
    try {
      TM.state.action = { kind, message: await task() };
    } catch (error) {
      TM.state.action = { kind, failed: true, message: error.message };
    }
    TM.widget.render();
    clearTimer = setTimeout(() => {
      TM.state.action = null;
      TM.widget.render();
    }, 4000);
  }

  TM.exporter = {
    copy: () =>
      run('copy', async () => {
        const pending = build();
        await writeClipboard(pending);
        const { markdown } = await pending;
        return `~${TM.format.tokens(TM.estimateTokens(markdown))} tokens copied`;
      }),
    download: () =>
      run('download', async () => {
        const file = await build();
        saveFile(file);
        return `Saved ${file.name}`;
      })
  };
})();
