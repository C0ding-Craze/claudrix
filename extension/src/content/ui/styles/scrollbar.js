(() => {
  'use strict';
  const TM = globalThis.TM;
  TM.styles = (TM.styles || '') + `
  .panel::-webkit-scrollbar{width:12px}
  .panel::-webkit-scrollbar-track{background:transparent;margin:10px 0}
  .panel::-webkit-scrollbar-thumb{background:var(--thumb);border:4px solid transparent;border-radius:999px;background-clip:padding-box;min-height:36px}
  .panel::-webkit-scrollbar-thumb:hover{background-color:var(--thumb-hover)}
  .panel::-webkit-scrollbar-button{display:none}
  @supports not selector(::-webkit-scrollbar){.panel{scrollbar-width:thin;scrollbar-color:var(--thumb) transparent}}
`;
})();
