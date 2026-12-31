(() => {
  'use strict';
  const TM = globalThis.TM;
  TM.styles = (TM.styles || '') + `
:host{all:initial}
  *{box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
  .wrap{position:fixed;left:0;top:0;z-index:40;transition:opacity .25s;
    --bg:#fff;--fg:#1f1e1d;--mut:#73726c;--line:#e5e2da;--track:#ece9e1;--accent:#d97757;--sh:0 4px 20px rgba(0,0,0,.14);--thumb:#cfcbc0;--thumb-hover:#b4afa2;color-scheme:light}
  .wrap.dark{--bg:#262624;--fg:#f0eee6;--mut:#a09f97;--line:#3d3d3a;--track:#3a3935;--accent:#e08a6b;--sh:0 4px 24px rgba(0,0,0,.5);--thumb:#52514c;--thumb-hover:#6b6a63;color-scheme:dark}
  .wrap.fade:not(:hover):not(:focus-within){opacity:.45}
`;
})();
