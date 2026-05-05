function icon(body: string, fill = false, size = 12): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="icon-tabler" width="${size}" height="${size}" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="${fill ? "currentColor" : "none"}" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"></path>${body}</svg>`;
}

const ICONS = {
  chevronDown: icon(`<path d="M6 9l6 6l6 -6"></path>`),
  chevronRight: icon(`<path d="M9 6l6 6l-6 6"></path>`),
  record: icon(`<circle cx="12" cy="12" r="3"></circle>`, true),
  stop: icon(
    `<path d="M5 7a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z"></path>`,
  ),
  play: icon(`<path d="M7 4v16l13 -8z"></path>`),
  pause: icon(`<path d="M8 5v14"></path><path d="M16 5v14"></path>`),
  step: icon(`<path d="M6 5v14"></path><path d="M10 7l8 5l-8 5z"></path>`),
  scan: icon(
    `<path d="M4 7v-1a2 2 0 0 1 2 -2h2"></path><path d="M4 17v1a2 2 0 0 0 2 2h2"></path><path d="M16 4h2a2 2 0 0 1 2 2v1"></path><path d="M16 20h2a2 2 0 0 0 2 -2v-1"></path><path d="M5 12h14"></path>`,
  ),
  save: icon(
    `<path d="M6 4h9l5 5v11a1 1 0 0 1 -1 1h-14a1 1 0 0 1 -1 -1v-15a1 1 0 0 1 1 -1"></path><path d="M14 4v4h-6v-4"></path><path d="M8 18h8"></path><path d="M8 14h8v7h-8z"></path>`,
  ),
  export: icon(
    `<path d="M12 3v12"></path><path d="M8 11l4 4l4 -4"></path><path d="M5 21h14"></path>`,
  ),
  assert: icon(`<path d="M9 9a3 3 0 1 1 6 0c0 2 -3 3 -3 5"></path><path d="M12 18h.01"></path>`),
  edit: icon(
    `<path d="M7 20h10"></path><path d="M6 16l0 4l4 0l10 -10a2.828 2.828 0 0 0 -4 -4l-10 10"></path>`,
  ),
  close: icon(`<path d="M18 6l-12 12"></path><path d="M6 6l12 12"></path>`),
  check: icon(`<path d="M5 12l5 5l10 -10"></path>`),
};

const TOOLBOX_HTML = `<style>
:host{all:initial}
:host{--pink:#e91e8c;--pink-dim:rgba(233,30,140,0.12);--pink-glow:rgba(233,30,140,0.25);--surface:#0d0d0f;--surface-1:#141417;--surface-2:#1c1c21;--surface-3:#242429;--border:rgba(255,255,255,0.07);--border-hover:rgba(255,255,255,0.13);--border-accent:rgba(233,30,140,0.35);--text-1:#f0f0f2;--text-2:#8a8a95;--text-3:#4a4a55;--success:#1db37a;--success-dim:rgba(29,179,122,0.12);--warn:#f0a500;--warn-dim:rgba(240,165,0,0.12);--danger:#e8433a;--danger-dim:rgba(232,67,58,0.12);--info:#3d8ef0;--info-dim:rgba(61,142,240,0.12);--font-ui:"Geist",ui-sans-serif,system-ui,sans-serif;--font-mono:"Fira Code",ui-monospace,monospace;--radius:10px;--radius-sm:6px;--radius-pill:999px;--transition:0.18s cubic-bezier(0.4,0,0.2,1)}
*{box-sizing:border-box;margin:0;padding:0}
.fab{position:fixed;bottom:28px;right:28px;width:44px;height:44px;border-radius:50%;background:var(--pink);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:100;box-shadow:0 0 0 0 var(--pink-glow);transition:box-shadow var(--transition),transform var(--transition),background var(--transition)}
.fab:hover{background:#c4176e;transform:scale(1.08);box-shadow:0 0 20px var(--pink-glow)}
.fab:active{transform:scale(0.95)}
.fab svg{transition:transform 0.22s cubic-bezier(0.34,1.56,0.64,1),opacity 0.15s;position:absolute}
.fab .icon-open{opacity:1;transform:rotate(0deg) scale(1)}
.fab .icon-close{opacity:0;transform:rotate(-90deg) scale(0.5)}
.fab.active .icon-open{opacity:0;transform:rotate(90deg) scale(0.5)}
.fab.active .icon-close{opacity:1;transform:rotate(0deg) scale(1)}
.fab.recording::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:1.5px solid var(--pink);animation:pulse-ring 1.4s ease-out infinite}
@keyframes pulse-ring{0%{opacity:0.7;transform:scale(1)}100%{opacity:0;transform:scale(1.6)}}
.toolbox-wrap{position:fixed;bottom:84px;right:28px;width:300px;z-index:99;display:flex;flex-direction:column;gap:6px;transform-origin:bottom right;transition:opacity 0.18s ease,transform 0.2s cubic-bezier(0.34,1.3,0.64,1)}
.toolbox-wrap.hidden{opacity:0;pointer-events:none;transform:scale(0.85) translateY(8px)}
.toolbox-wrap.visible{opacity:1;transform:scale(1) translateY(0)}
.toolbox-wrap .panel{opacity:0;transform:translateY(6px);transition:opacity 0.18s ease,transform 0.2s cubic-bezier(0.34,1.3,0.64,1)}
.toolbox-wrap.visible .panel{opacity:1;transform:translateY(0)}
.toolbox-wrap.visible .panel:nth-child(1){transition-delay:0.03s}
.toolbox-wrap.visible .panel:nth-child(2){transition-delay:0.07s}
.toolbox-wrap.visible .panel:nth-child(3){transition-delay:0.11s}
.toolbox-wrap.visible .panel:nth-child(4){transition-delay:0.15s}
.toolbox-wrap.visible .panel:nth-child(5){transition-delay:0.18s}
.toolbox-wrap .panel:nth-child(1){transition-delay:0.06s}
.toolbox-wrap .panel:nth-child(2){transition-delay:0.02s}
.toolbox-wrap .panel:nth-child(3){transition-delay:0s}
.toolbox-wrap .panel:nth-child(4){transition-delay:0s}
.toolbox-wrap .panel:nth-child(5){transition-delay:0s}
.panel{background:var(--surface-1);border:1px solid var(--border);border-radius:var(--radius);transition:border-color var(--transition)}
.panel:hover{border-color:var(--border-hover)}
.panel-body{overflow:hidden;max-height:600px;transition:max-height 0.28s cubic-bezier(0.4,0,0.2,1),opacity 0.2s;opacity:1}
.panel-body.collapsed{max-height:0;opacity:0}
.panel-head{display:flex;align-items:center;justify-content:space-between;padding:8px 11px;cursor:pointer;user-select:none;transition:background var(--transition)}
.panel-head:hover{background:var(--surface-2)}
.panel-label{font-size:9px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-3);font-family:var(--font-ui)}
.panel-right{display:flex;align-items:center;gap:6px}
.chevron{color:var(--text-3);transition:transform 0.22s cubic-bezier(0.4,0,0.2,1)}
.chevron.open{transform:rotate(180deg)}
.sep{height:1px;background:var(--border)}
.top-bar{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 9px}
.tool-title{font-size:13px;font-weight:700;color:var(--text-1);letter-spacing:-0.01em;font-family:var(--font-ui)}
.status-badge{display:inline-flex;align-items:center;gap:4px;font-size:9px;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;padding:3px 7px 3px 6px;border-radius:var(--radius-pill);background:var(--surface-3);color:var(--text-3);transition:background var(--transition),color var(--transition);font-family:var(--font-ui)}
.status-dot{width:5px;height:5px;border-radius:50%;background:var(--text-3);transition:background var(--transition),box-shadow var(--transition)}
.status-dot.recording{background:var(--danger);box-shadow:0 0 4px var(--danger);animation:pulse-dot 1.2s ease-in-out infinite}
@keyframes pulse-dot{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(0.65);opacity:0.5}}
.status-badge.recording{background:var(--danger-dim);color:var(--danger)}
.mode-toggle{display:flex;background:var(--surface-3);border-radius:var(--radius-pill);padding:2px;gap:1px}
.mode-btn{display:inline-flex;align-items:center;gap:4px;font-family:var(--font-ui);font-size:9px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;padding:4px 10px;border-radius:var(--radius-pill);border:none;background:transparent;color:var(--text-3);cursor:pointer;position:relative;z-index:1;transition:background var(--transition) 0.03s,color var(--transition) 0.03s}
.mode-btn svg{opacity:0.55;transition:opacity var(--transition)}
.mode-btn.active{background:var(--surface-1);color:var(--text-1);box-shadow:0 1px 3px rgba(0,0,0,0.4)}
.mode-btn.active svg{opacity:1}
.mode-btn:hover:not(.active){color:var(--text-2)}
.mode-btn:hover:not(.active) svg{opacity:0.8}
.controls-row{display:flex;align-items:center;gap:5px;padding:8px 11px;flex-wrap:wrap}
.ctrl-btn{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;font-family:var(--font-ui);font-size:9px;font-weight:600;letter-spacing:0.02em;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--surface-2);color:var(--text-2);cursor:pointer;white-space:nowrap;transition:background var(--transition),border-color var(--transition),color var(--transition),transform 0.1s}
.ctrl-btn:hover{background:var(--surface-3);border-color:var(--border-hover);color:var(--text-1)}
.ctrl-btn:active{transform:scale(0.95)}
.ctrl-btn:disabled{opacity:0.4;cursor:not-allowed;pointer-events:none}
.ctrl-btn.primary{background:var(--pink);border-color:var(--pink);color:#fff}
.ctrl-btn.primary:hover{background:#c4176e;border-color:#c4176e}
.ctrl-btn.danger{background:var(--danger);border-color:var(--danger);color:#fff}
.ctrl-btn.danger:hover{background:#d0322a;border-color:#d0322a}
.ctrl-div{width:1px;height:14px;background:var(--border);flex-shrink:0}
.stats-row{display:grid;grid-template-columns:1fr 1fr 1fr;padding:8px 11px 10px}
.stat{display:flex;flex-direction:column;gap:2px;padding:0 6px 0 0}
.stat+.stat{padding-left:8px;border-left:1px solid var(--border)}
.stat-num{font-size:18px;font-weight:700;color:var(--text-1);line-height:1;letter-spacing:-0.03em;font-family:var(--font-ui)}
.stat-num.err{color:var(--danger)}
.stat-label{font-size:9px;font-weight:500;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-3);font-family:var(--font-ui)}
.session-head{display:flex;align-items:center;justify-content:space-between;padding:6px 11px}
.session-count{font-size:9px;color:var(--text-3);font-weight:500;letter-spacing:0.05em;text-transform:uppercase;font-family:var(--font-ui)}
.new-btn{font-family:var(--font-ui);font-size:9px;font-weight:600;letter-spacing:0.04em;color:var(--pink);background:none;border:none;cursor:pointer;padding:2px 6px;border-radius:var(--radius-sm);transition:background var(--transition)}
.new-btn:hover{background:var(--pink-dim)}
.new-btn:disabled{opacity:0.4;cursor:not-allowed}
.session-scroll{max-height:150px;overflow-y:auto}
.session-item{display:flex;align-items:center;gap:8px;padding:7px 11px;cursor:pointer;border-top:1px solid var(--border);transition:background var(--transition);position:relative}
.session-item:hover{background:var(--surface-2)}
.session-item.active{background:var(--surface-2)}
.session-item.active::before{content:"";position:absolute;left:0;top:6px;bottom:6px;width:2px;border-radius:0 2px 2px 0;background:var(--pink)}
.s-dot{width:6px;height:6px;border-radius:50%;background:var(--surface-3);border:1px solid var(--border-hover);flex-shrink:0;transition:background var(--transition),border-color var(--transition)}
.s-dot.active{background:var(--pink);border-color:var(--pink);box-shadow:0 0 6px var(--pink-glow)}
.s-info{flex:1;min-width:0}
.s-name{font-size:11px;font-weight:600;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-0.01em;font-family:var(--font-ui)}
.s-name-input{font-size:11px;font-weight:600;flex:1;border:none;background:transparent;color:var(--text-1);font-family:var(--font-ui);outline:none;border-bottom:1px solid var(--pink);padding:0}
.s-meta{font-size:9px;color:var(--text-3);font-family:var(--font-mono);margin-top:1px}
.s-actions{display:flex;gap:3px;opacity:0;transition:opacity var(--transition)}
.session-item:hover .s-actions{opacity:1}
.s-actions button{padding:3px;min-width:20px;height:20px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);background:var(--surface-2);color:var(--text-2);cursor:pointer;transition:background var(--transition),color var(--transition)}
.s-actions button:hover{background:var(--surface-3);color:var(--text-1)}
.selected-bar{display:none;padding:7px 11px;align-items:center;justify-content:space-between;border-top:1px solid var(--border-accent);background:var(--pink-dim)}
.selected-bar.show{display:flex}
.sel-label{font-size:9px;font-weight:600;text-transform:uppercase;letter-spacing:0.07em;color:var(--pink);margin-bottom:1px;font-family:var(--font-ui)}
.sel-name{font-size:11px;font-weight:600;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px;letter-spacing:-0.01em;font-family:var(--font-ui)}
.run-btn{font-family:var(--font-ui);font-size:10px;font-weight:700;letter-spacing:0.04em;padding:5px 11px;background:var(--pink);color:#fff;border:none;border-radius:var(--radius-sm);cursor:pointer;transition:background var(--transition),transform 0.1s}
.run-btn:hover{background:#c4176e}
.run-btn:active{transform:scale(0.95)}
.mini-progress{padding:9px 11px;display:flex;align-items:center;gap:8px}
.progress-track{flex:1;height:3px;border-radius:2px;background:var(--surface-3);overflow:hidden}
.progress-fill{height:100%;width:0%;border-radius:2px;background:linear-gradient(90deg,var(--pink),#ff6ab0);position:relative;overflow:hidden;transition:width 0.35s cubic-bezier(0.4,0,0.2,1)}
.progress-fill::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,0.35) 50%,transparent 100%);animation:shimmer 1.8s infinite}
@keyframes shimmer{from{transform:translateX(-100%)}to{transform:translateX(200%)}}
.progress-label{font-size:10px;font-family:var(--font-mono);color:var(--text-3);flex-shrink:0}
@keyframes step-pulse{0%,100%{box-shadow:0 0 6px var(--pink-glow)}50%{box-shadow:0 0 16px var(--pink-glow),0 0 24px color-mix(in srgb,var(--pink) 60%,transparent)}}
@keyframes log-slide-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
.step-list{display:flex;flex-direction:column}
.step-scroll{max-height:210px;overflow-y:auto}
.step{display:flex;align-items:center;gap:9px;padding:6px 11px;border-top:1px solid var(--border);transition:background var(--transition)}
.step:first-child{border-top:none}
.step:hover{background:var(--surface-2)}
.step-num{width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:9px;font-weight:700;font-family:var(--font-mono);background:var(--surface-3);color:var(--text-3);border:1px solid var(--border);transition:background var(--transition),color var(--transition),border-color var(--transition),box-shadow var(--transition)}
.step-num.done{background:var(--success-dim);color:var(--success);border-color:rgba(29,179,122,0.2)}
.step-num.active{background:var(--pink);color:#fff;border-color:var(--pink);box-shadow:0 0 8px var(--pink-glow);animation:step-pulse 1.2s ease-in-out infinite}
.step-num.err{background:var(--danger-dim);color:var(--danger);border-color:rgba(232,67,58,0.2)}
.step-text{font-size:11px;color:var(--text-2);letter-spacing:-0.01em;font-family:var(--font-ui)}
.step-text.active{color:var(--text-1);font-weight:600}
.step-text.done{color:var(--text-3);text-decoration:line-through;text-decoration-color:var(--surface-3)}
.step-timing{font-size:9px;font-family:var(--font-mono);color:var(--text-3);margin-left:auto;flex-shrink:0;padding-left:4px}
.step-timing.err{color:var(--danger)}
.step.has-err{background:var(--danger-dim)}
.step.skipable{cursor:pointer}
.step.skipable:hover{background:var(--surface-3)}
.step-type{display:inline-flex;font-size:7px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:1px 5px;border-radius:4px;font-family:var(--font-mono);flex-shrink:0;line-height:1.5;margin-right:1px;transition:opacity var(--transition)}
.step-type.click{background:rgba(61,142,240,0.13);color:#5b9cf5}
.step-type.input{background:rgba(29,179,122,0.13);color:#2ecc81}
.step-type.select{background:rgba(240,165,0,0.13);color:#f5b342}
.step-type.keyboard{background:rgba(233,30,140,0.13);color:#e91e8c}
.progress-footer{padding:8px 11px;border-top:1px solid var(--border);display:flex;align-items:center;gap:8px}
.log-tabs{display:flex;gap:2px;padding:7px 9px 0}
.log-tab{font-family:var(--font-ui);font-size:9px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;padding:3px 8px;border-radius:var(--radius-sm);border:none;background:transparent;color:var(--text-3);cursor:pointer;transition:background var(--transition),color var(--transition)}
.log-tab.active{background:var(--surface-3);color:var(--text-1)}
.log-entries{padding:6px 10px 8px;display:flex;flex-direction:column;gap:2px;max-height:96px;overflow-y:auto}
.log-entry{display:flex;gap:7px;font-family:var(--font-mono);font-size:10px;padding:2px 3px;border-radius:3px;transition:background var(--transition);animation:log-slide-in 0.2s ease-out both}
.log-entry:hover{background:var(--surface-2)}
.log-time{color:var(--text-3);flex-shrink:0}
.log-lvl{flex-shrink:0;font-weight:500}
.log-lvl.info{color:var(--info)}
.log-lvl.warn{color:var(--warn)}
.log-lvl.err{color:var(--danger)}
.log-msg{color:var(--text-2)}
.adv-col{display:none;flex-direction:column;gap:6px}
.adv-col.show{display:flex}
.adv-section{padding:8px 11px;border-top:1px solid var(--border)}
.adv-section:first-child{border-top:none}
.adv-section-title{font-size:9px;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;color:var(--text-3);margin-bottom:6px;font-family:var(--font-ui)}
.adv-row{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.adv-label{font-size:10px;color:var(--text-2);font-family:var(--font-ui);flex-shrink:0}
.adv-slider{flex:1;height:3px;-webkit-appearance:none;appearance:none;background:var(--surface-3);border-radius:2px;outline:none;cursor:pointer}
.adv-slider::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:var(--pink);border:2px solid var(--surface-1);cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.4)}
.adv-slider::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--pink);border:2px solid var(--surface-1);cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.4)}
.adv-slider-val{font-size:10px;font-family:var(--font-mono);color:var(--text-1);min-width:32px;text-align:right}
.chip-group{display:flex;gap:3px;flex-wrap:wrap}
.chip{font-family:var(--font-ui);font-size:8px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;padding:2px 7px;border-radius:var(--radius-pill);border:1px solid var(--border);background:var(--surface-2);color:var(--text-3);cursor:pointer;transition:all var(--transition)}
.chip.active{background:var(--pink-dim);border-color:var(--border-accent);color:var(--pink)}
.chip:hover:not(.active){border-color:var(--border-hover);color:var(--text-2)}
.toggle-row{display:flex;align-items:center;justify-content:space-between;padding:4px 0}
.toggle{position:relative;width:28px;height:16px;background:var(--surface-3);border-radius:var(--radius-pill);cursor:pointer;transition:background var(--transition);border:none;padding:0;flex-shrink:0}
.toggle.active{background:var(--pink)}
.toggle::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:var(--text-1);transition:transform var(--transition)}
.toggle.active::after{transform:translateX(12px)}
.csv-area{margin-top:4px;display:flex;flex-direction:column;gap:4px}
.csv-textarea{background:var(--surface-2);border:1px solid var(--border);color:var(--text-2);border-radius:var(--radius-sm);padding:6px 8px;font:10px/1.4 var(--font-mono);resize:vertical;min-height:48px;max-height:120px;width:100%}
.csv-textarea::placeholder{color:var(--text-3)}
.csv-parse-btn{font-family:var(--font-ui);font-size:9px;font-weight:600;padding:4px 10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--surface-2);color:var(--text-2);cursor:pointer;align-self:flex-end;transition:all var(--transition)}
.csv-parse-btn:hover{background:var(--surface-3);color:var(--text-1)}
.csv-parse-btn:disabled{opacity:0.4;cursor:not-allowed}
.csv-summary{font-size:9px;color:var(--text-3);font-family:var(--font-ui);padding:2px 0}
.dd-result{display:flex;gap:6px;margin-top:4px}
.dd-stat{padding:3px 8px;border-radius:var(--radius-sm);font-size:9px;font-weight:600;font-family:var(--font-mono)}
.dd-stat.pass{background:var(--success-dim);color:var(--success)}
.dd-stat.fail{background:var(--danger-dim);color:var(--danger)}
.dd-stat.total{background:var(--surface-3);color:var(--text-3)}
.assert-list{display:flex;flex-direction:column;gap:2px;max-height:80px;overflow-y:auto}
.assert-item{display:flex;align-items:center;gap:6px;padding:3px 0;font-size:10px;font-family:var(--font-mono)}
.assert-dot{width:5px;height:5px;border-radius:50%;flex-shrink:0}
.assert-dot.pass{background:var(--success)}
.assert-dot.fail{background:var(--danger)}
.assert-modal{position:fixed;inset:0;background:rgba(2,6,23,.55);display:none;align-items:center;justify-content:center;z-index:101}
.assert-modal.open{display:flex}
.assert-card{width:min(380px,92vw);background:var(--surface-1);border:1px solid var(--border);border-radius:var(--radius);padding:12px;display:flex;flex-direction:column;gap:10px}
.assert-title{font-size:13px;font-weight:700;color:var(--text-1);font-family:var(--font-ui)}
.assert-row{display:flex;flex-direction:column;gap:6px}
.assert-label{font-size:11px;color:var(--text-2);font-family:var(--font-ui)}
.assert-input,.assert-select{background:var(--surface-2);border:1px solid var(--border);color:var(--text-1);border-radius:var(--radius-sm);padding:7px 9px;font:12px var(--font-ui)}
.assert-input::placeholder{color:var(--text-3)}
.assert-actions{display:flex;justify-content:flex-end;gap:8px}
.assert-actions button{font-family:var(--font-ui);font-size:12px;font-weight:600;padding:5px 11px;border-radius:var(--radius-sm);border:none;cursor:pointer}
.assert-actions button.primary{background:var(--pink);color:#fff}
.assert-actions button.primary:hover{background:#c4176e}
.assert-hint{font-size:11px;color:var(--text-3);font-family:var(--font-ui)}
.assert-error{font-size:11px;color:var(--danger);min-height:16px;font-family:var(--font-ui)}
*{scrollbar-width:thin;scrollbar-color:var(--surface-3) transparent}
::-webkit-scrollbar{width:8px;height:8px}
::-webkit-scrollbar-track{background:transparent;border-radius:4px}
::-webkit-scrollbar-thumb{background:var(--surface-3);border-radius:4px;border:2px solid transparent;background-clip:content-box}
::-webkit-scrollbar-thumb:hover{background:var(--surface-2);background-clip:content-box}
.toast-container{position:fixed;top:12px;right:12px;z-index:200;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.toast{pointer-events:auto;font-family:var(--font-ui);font-size:11px;padding:8px 12px;border-radius:var(--radius-sm);box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;gap:8px;max-width:260px;animation:toast-in 0.22s cubic-bezier(0.34,1.3,0.64,1) both}
.toast.out{animation:toast-out 0.18s ease-in both}
.toast.success{background:#1a3a2a;border:1px solid rgba(29,179,122,0.3);color:var(--success)}
.toast.error{background:#3a1a1a;border:1px solid rgba(232,67,58,0.3);color:var(--danger)}
.toast.info{background:#1a2a3a;border:1px solid rgba(61,142,240,0.3);color:var(--info)}
@keyframes toast-in{from{opacity:0;transform:translateX(40px) scale(0.9)}to{opacity:1;transform:translateX(0) scale(1)}}
@keyframes toast-out{from{opacity:1;transform:translateX(0) scale(1)}to{opacity:0;transform:translateX(40px) scale(0.9)}}
.var-editor{display:flex;flex-direction:column;gap:2px}
.var-row{display:flex;gap:4px;align-items:center}
.var-row input{flex:1;background:var(--surface-2);border:1px solid var(--border);color:var(--text-1);border-radius:var(--radius-sm);padding:4px 6px;font:10px/1.4 var(--font-mono);min-width:0}
.var-row input::placeholder{color:var(--text-3)}
.var-del-btn{font-family:var(--font-ui);font-size:9px;padding:1px 5px;border-radius:3px;border:1px solid var(--border);background:var(--surface-2);color:var(--text-3);cursor:pointer;flex-shrink:0;line-height:1.4}
.var-del-btn:hover{background:var(--danger-dim);color:var(--danger);border-color:rgba(232,67,58,0.3)}
.var-add-btn{font-family:var(--font-ui);font-size:9px;font-weight:600;padding:3px 8px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--surface-2);color:var(--text-2);cursor:pointer;margin-top:4px;align-self:flex-start;transition:all var(--transition)}
.var-add-btn:hover{background:var(--surface-3);color:var(--text-1)}
.var-ref{font-size:9px;color:var(--text-3);padding:3px 6px;background:var(--surface-3);border-radius:4px;font-family:var(--font-mono);line-height:1.5;margin-top:4px}
</style>
<button class="fab" id="toolbox-fab">
  <svg class="icon-open" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><line x1="2.5" y1="4" x2="13.5" y2="4"/><line x1="2.5" y1="8" x2="13.5" y2="8"/><line x1="2.5" y1="12" x2="13.5" y2="12"/></svg>
  <svg class="icon-close" width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"><line x1="1.5" y1="1.5" x2="11.5" y2="11.5"/><line x1="11.5" y1="1.5" x2="1.5" y2="11.5"/></svg>
</button>
<div class="toolbox-wrap hidden" id="toolbox-wrap">
  <div class="panel">
    <div class="top-bar">
      <div style="display:flex;align-items:center;gap:7px">
        <span class="tool-title">Kazu Fira</span>
        <span class="status-badge" id="toolbox-state-badge">
          <span class="status-dot" id="toolbox-state-dot"></span>
          <span class="status-text" id="toolbox-state-text">Idle</span>
        </span>
      </div>
      <div class="mode-toggle" role="radiogroup" aria-label="Mode">
        <button class="mode-btn active" id="toolbox-mode-simple" role="radio" aria-checked="true">
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="4" cy="4" r="2.5"/></svg>Simple
        </button>
        <button class="mode-btn" id="toolbox-mode-adv" role="radio" aria-checked="false">
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="4" cy="4" r="2.2"/><path d="M4 1v1M4 6v1M1 4h1M6 4h1"/></svg>Advanced
        </button>
      </div>
    </div>
    <div class="sep"></div>
    <div class="controls-row">
      <button class="ctrl-btn primary" id="toolbox-record">${ICONS.record}<span>Record</span></button>
      <button class="ctrl-btn" id="toolbox-stop" disabled>${ICONS.stop}<span>Stop</span></button>
      <div class="ctrl-div"></div>
      <button class="ctrl-btn" id="toolbox-run">${ICONS.play}<span>Run</span></button>
      <button class="ctrl-btn" id="toolbox-pause" disabled>${ICONS.pause}<span>Pause</span></button>
      <button class="ctrl-btn" id="toolbox-step" disabled>${ICONS.step}<span>Step</span></button>
    </div>
    <div class="controls-row">
      <button class="ctrl-btn" id="toolbox-export">${ICONS.export}<span>Export</span></button>
      <button class="ctrl-btn" id="toolbox-assert">${ICONS.assert}<span>Assert</span></button>
      <button class="ctrl-btn" id="toolbox-scan">${ICONS.scan}<span>Scan</span></button>
      <button class="ctrl-btn" id="toolbox-save">${ICONS.save}<span>Save</span></button>
    </div>
    <div class="sep"></div>
    <div class="stats-row">
      <div class="stat"><span class="stat-num" id="toolbox-count">0</span><span class="stat-label">Mapped</span></div>
      <div class="stat"><span class="stat-num" id="toolbox-sessions-count">0</span><span class="stat-label">Sessions</span></div>
      <div class="stat"><span class="stat-num err" id="toolbox-errors">0</span><span class="stat-label">Errors</span></div>
    </div>
  </div>
  <div class="panel" id="p-sessions">
    <div class="panel-head" data-panel="p-sessions">
      <span class="panel-label">Sessions</span>
      <div class="panel-right">
        <svg class="chevron open" id="chev-p-sessions" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="2,4 6,8 10,4"/></svg>
      </div>
    </div>
    <div class="panel-body" id="body-p-sessions">
      <div class="session-head">
        <span class="session-count" id="toolbox-session-count-label">0 recordings</span>
        <button class="new-btn" id="toolbox-new-session">+ New</button>
      </div>
      <div class="selected-bar" id="toolbox-selected-bar">
        <div style="min-width:0"><div class="sel-label">Selected</div><div class="sel-name" id="toolbox-sel-name">Select a session</div></div>
        <button class="run-btn" id="toolbox-sel-run">▶ Run</button>
      </div>
      <div class="session-scroll" id="toolbox-sessions-grid"></div>
    </div>
  </div>
  <div class="panel" id="p-progress">
    <div class="panel-head" data-panel="p-progress">
      <span class="panel-label">Run progress</span>
      <div class="panel-right">
        <span style="font-size:10px;font-family:var(--font-mono);color:var(--text-3)" id="toolbox-progress-counter">0/0</span>
        <svg class="chevron open" id="chev-p-progress" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="2,4 6,8 10,4"/></svg>
      </div>
    </div>
    <div class="panel-body" id="body-p-progress">
      <div class="mini-progress">
        <div class="progress-track"><div class="progress-fill" id="toolbox-progress-fill"></div></div>
        <span class="progress-label" id="toolbox-progress-label">0 / 0</span>
      </div>
    </div>
  </div>
  <div class="adv-col" id="adv-col">
    <div class="panel" id="p-steps">
      <div class="panel-head" data-panel="p-steps">
        <span class="panel-label">Step detail</span>
        <div class="panel-right">
          <svg class="chevron open" id="chev-p-steps" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="2,4 6,8 10,4"/></svg>
        </div>
      </div>
      <div class="panel-body" id="body-p-steps">
        <div class="step-scroll"><div class="step-list" id="toolbox-step-list"></div></div>
        <div class="progress-footer">
          <div class="progress-track"><div class="progress-fill"></div></div>
          <span class="progress-label">0 / 0</span>
        </div>
      </div>
    </div>
    <div class="panel" id="p-adv-config">
    <div class="panel-head" data-panel="p-adv-config">
      <span class="panel-label">Advanced Config</span>
      <div class="panel-right">
        <svg class="chevron open" id="chev-p-adv-config" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="2,4 6,8 10,4"/></svg>
      </div>
    </div>
    <div class="panel-body" id="body-p-adv-config">
      <div class="adv-section">
        <div class="adv-section-title">Selector Priority</div>
        <div class="chip-group" id="toolbox-selector-chips">
          <button class="chip" data-selector="testid">testid</button>
          <button class="chip" data-selector="aria">aria</button>
          <button class="chip" data-selector="label">label</button>
          <button class="chip" data-selector="name">name</button>
          <button class="chip active" data-selector="css">css</button>
        </div>
      </div>
      <div class="adv-section">
        <div class="adv-section-title">Replay Speed</div>
        <div class="adv-row">
          <span class="adv-label">0.5x</span>
          <input class="adv-slider" id="toolbox-speed-slider" type="range" min="0.1" max="5" step="0.1" value="1">
          <span class="adv-slider-val" id="toolbox-speed-val">1x</span>
        </div>
      </div>
      <div class="adv-section">
        <div class="toggle-row">
          <span class="adv-section-title" style="margin:0">Variable Resolution</span>
          <button class="toggle" id="toolbox-var-toggle" role="switch" aria-checked="false"></button>
        </div>
        <div class="var-editor" id="toolbox-var-editor" style="display:none;margin-top:4px">
          <div id="toolbox-var-rows"></div>
          <button class="var-add-btn" id="toolbox-var-add">+ Add variable</button>
          <div class="var-ref">Built-ins: {{timestamp}} {{uuid}} {{date}} {{randomInt(1,100)}}</div>
        </div>
      </div>
      <div class="adv-section">
        <div class="adv-section-title">Data-Driven Replay</div>
        <div class="csv-area">
          <textarea class="csv-textarea" id="toolbox-csv-input" placeholder="Paste CSV data (header row required)&#10;email,password&#10;user1@test.com,pass1&#10;user2@test.com,pass2"></textarea>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="csv-summary" id="toolbox-csv-summary"></span>
            <div style="display:flex;gap:4px">
              <button class="csv-parse-btn" id="toolbox-csv-upload" title="Upload CSV file">📂</button>
              <button class="csv-parse-btn" id="toolbox-csv-run" disabled>▶ Data Run</button>
            </div>
          </div>
          <input type="file" accept=".csv" id="toolbox-csv-file" style="display:none">
          <div class="dd-result" id="toolbox-dd-result"></div>
        </div>
      </div>
      <div class="adv-section" id="toolbox-assert-results-section" style="display:none">
        <div class="adv-section-title">Assertion Results</div>
        <div class="assert-list" id="toolbox-assert-list"></div>
      </div>
    </div>
  </div>
  <div class="panel" id="p-log">
      <div class="panel-head" data-panel="p-log">
        <span class="panel-label">System log</span>
        <div class="panel-right">
          <svg class="chevron open" id="chev-p-log" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="2,4 6,8 10,4"/></svg>
        </div>
      </div>
      <div class="panel-body" id="body-p-log">
        <div class="log-tabs">
          <button class="log-tab active" data-level="all">All</button>
          <button class="log-tab" data-level="info">Info</button>
          <button class="log-tab" data-level="warn">Warn</button>
          <button class="log-tab" data-level="err">Error</button>
        </div>
        <div class="log-entries" id="toolbox-log-entries">
          <div class="log-entry" style="color:var(--text-3);font-size:11px;text-align:center;padding:16px 8px;font-family:var(--font-ui);display:block">No log entries yet</div>
        </div>
      </div>
    </div>
  </div>
</div>
<div class="toast-container" id="toolbox-toast-container"></div>
<div class="assert-modal" id="toolbox-assert-modal">
  <div class="assert-card">
    <div class="assert-title">Add assertion step</div>
    <div class="assert-row">
      <label class="assert-label">Selector</label>
      <input class="assert-input" id="toolbox-assert-selector" placeholder="#email or [name=&quot;email&quot;]" />
    </div>
    <div class="assert-row">
      <label class="assert-label">Property</label>
      <select class="assert-select" id="toolbox-assert-property">
        <option value="visible">visible</option>
        <option value="value">value</option>
        <option value="text">text</option>
        <option value="checked">checked</option>
      </select>
    </div>
    <div class="assert-row">
      <label class="assert-label">Expected</label>
      <input class="assert-input" id="toolbox-assert-expected" placeholder="optional for visible" />
      <div class="assert-hint" id="toolbox-assert-hint">For checked use true/false.</div>
      <div class="assert-error" id="toolbox-assert-error"></div>
    </div>
    <div class="assert-actions">
      <button id="toolbox-assert-cancel">Cancel</button>
      <button class="primary" id="toolbox-assert-apply">Add</button>
    </div>
  </div>
</div>`;

export { ICONS, icon, TOOLBOX_HTML };
