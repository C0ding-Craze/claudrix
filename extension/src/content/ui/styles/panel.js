(() => {
  'use strict';
  const TM = globalThis.TM;
  TM.styles = (TM.styles || '') + `
  .panel{position:absolute;top:calc(100% + 8px);left:0;width:max(100%,300px);max-width:92vw;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh);padding:12px 14px;font-size:12px;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain}
  .panel.up{top:auto;bottom:calc(100% + 8px)}
  .panel.rt{left:auto;right:0}
  h4{margin:12px 0 6px;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}
  h4:first-child{margin-top:0}
  .row{display:flex;justify-content:space-between;margin:6px 0 3px}
  .row em{font-style:normal;color:var(--mut);font-size:10px;margin-left:5px}
  .lim{margin:8px 0 10px}
  .bar{height:6px;background:var(--track);border-radius:4px;overflow:hidden}
  .bar i{display:block;height:100%;border-radius:4px;transition:width .4s,background .4s}
  .sub{color:var(--mut);font-size:11px;margin-top:3px;font-variant-numeric:tabular-nums}
  .warn{margin-top:6px;padding:6px 8px;border-radius:8px;background:rgba(217,119,87,.15);font-size:11px}
  .btn{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 10px;border-radius:8px;font-size:11px;display:block;text-align:center;width:100%;background:var(--accent);color:#fff;font-weight:600}
  .actions{display:flex;gap:8px}
.btn.secondary{background:transparent;color:var(--fg);box-shadow:inset 0 0 0 1px var(--accent)}
.btn[disabled]{opacity:.45;cursor:default}
  .chk input{accent-color:var(--accent)}
  .chk{display:flex;align-items:center;gap:6px;margin-top:12px;font-size:11px;cursor:pointer}
[hidden]{display:none!important}
`;
})();
