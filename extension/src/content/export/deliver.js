(() => {
  'use strict';
  const TM = globalThis.TM;
  async function writeClipboard(pending) {
    try {
      const blob = pending.then(({ markdown }) => new Blob([markdown], { type: 'text/plain' }));
      blob.catch(() => {});
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    } catch (_) {
      const { markdown } = await pending;
      try {
        await navigator.clipboard.writeText(markdown);
      } catch (error) {
        throw new Error('The browser blocked the clipboard. Use Download .md instead.');
      }
    }
  }

  function saveFile({ markdown, name }) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }

  TM.deliver = { writeClipboard, saveFile };
})();
