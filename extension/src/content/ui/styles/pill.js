(() => {
  'use strict';
  const TM = globalThis.TM;
  TM.styles = (TM.styles || '') + `
  .pill{display:flex;align-items:center;width:100%;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:999px;box-shadow:var(--sh);font-size:12px;line-height:1;overflow:hidden}
  .pill:not(.compact){container-type:inline-size;container-name:pill}
  .grip{all:unset;display:block;cursor:grab;padding:10px 6px 10px 12px;color:var(--mut);user-select:none;touch-action:none}
  .grip:active{cursor:grabbing}
  .grip:focus-visible,.seg:focus-visible,.hint:focus-visible,.btn:focus-visible,.badge:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
  .seg{all:unset;cursor:pointer;flex:1;min-width:0;display:flex;gap:18px;padding:10px 4px 10px 4px}
  .hint{all:unset;cursor:pointer;flex:1;min-width:0;padding:10px 4px;line-height:22px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hint .sh{display:none}
.lm{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
  .lm .t{display:flex;justify-content:space-between;align-items:baseline;gap:6px;white-space:nowrap}
  .lm small{color:var(--mut);font-size:10px;text-transform:uppercase;letter-spacing:.04em}
  .lm .sh{display:none}
  .lm .rs{display:none;color:var(--mut);font-size:10px;font-variant-numeric:tabular-nums}
  .lm b{font-variant-numeric:tabular-nums;font-weight:600}
  .mb{display:block;width:100%;height:5px;background:var(--track);border-radius:3px;overflow:hidden}
  .mb i{display:block;height:100%;border-radius:3px;transition:width .4s,background .4s}
  .rz{flex:none;align-self:stretch;width:16px;display:flex;align-items:center;justify-content:center;cursor:ew-resize;color:var(--mut);opacity:.55;touch-action:none}
  .rz::before{content:"";width:2px;height:14px;border-radius:1px;background:currentColor}
  .rz:hover{opacity:1}
  @container pill (max-width:250px){.lm .fl,.hint .fl{display:none}.lm .sh,.hint .sh{display:inline}.seg{gap:12px}}
  @container pill (max-width:190px){.seg{gap:8px}.grip{padding-left:8px;padding-right:3px}.rz{width:12px}}
  @container pill (min-width:400px){.lm .rs{display:inline}.seg{gap:28px}}
  .pill.compact{width:46px;height:46px;border-radius:50%;justify-content:center}
  .badge{all:unset;display:block;width:100%;height:100%;cursor:pointer;touch-action:none;border-radius:50%}
  .badge svg{display:block;width:100%;height:100%}
`;
})();
