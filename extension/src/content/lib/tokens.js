(() => {
  'use strict';
  const TM = globalThis.TM;
  // shortcut: heuristic estimate, use a real tokenizer if accuracy matters
  const CALIBRATION = 1.1;
  const WIDE = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}]';
  const TOKEN = new RegExp(`(${WIDE})|((?:(?!${WIDE})[\\p{L}\\p{M}'])+)|(\\p{N}+)|[^\\s\\p{L}\\p{N}]`, 'gu');

  TM.estimateTokens = (text) => {
    if (typeof text !== 'string' || !text) return 0;
    let total = 0;
    for (const [, wide, word, digits] of text.matchAll(TOKEN)) {
      if (wide) total += 1.1;
      else if (word) total += word.length <= 5 ? 1 : Math.ceil(word.length / 4.2);
      else if (digits) total += Math.ceil(digits.length / 2.5);
      else total += 1;
    }
    return Math.round(total * CALIBRATION);
  };
})();
