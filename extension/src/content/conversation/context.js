(() => {
  'use strict';
  const TM = globalThis.TM;
  // shortcut: hard-coded model list, update it when Anthropic ships a new model
  const MILLION = ['fable-5-1', 'fable-5-2', 'opus-5', 'opus-5-5', 'opus-5-6', 'sonnet-5', 'sonnet-5-5', 'sonnet-5-6', 'haiku-5-5'];
  const HALF_MILLION = ['fable-5', 'opus-4-6', 'opus-4-7', 'opus-4-8', 'sonnet-4-6'];

  function contextLimit(model) {
    const id = String(model || '').match(/^claude-([a-z]+-\d(?:-\d(?!\d))?)/)?.[1];
    if (TM.state.plan === 'Free') return 200000;
    if (MILLION.includes(id)) return 1000000;
    if (HALF_MILLION.includes(id)) return 500000;
    return 200000;
  }

  TM.contextLimit = contextLimit;
})();
