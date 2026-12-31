(() => {
  'use strict';
  const TM = globalThis.TM;
  function findComposer() {
    const editor =
      document.querySelector('[data-testid="chat-input"]') ||
      document.querySelector('div.ProseMirror[contenteditable="true"]');
    if (!editor) return null;
    for (let node = editor, depth = 0; node && depth < 7; node = node.parentElement, depth++) {
      if (parseFloat(getComputedStyle(node).borderTopLeftRadius) >= 12) return node;
    }
    return editor.closest('fieldset') || editor;
  }

  TM.findComposer = findComposer;
})();
