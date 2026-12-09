/* Styles of GlassSidebar.jsx (kept apart so the component stays short). PAD = side padding in px. */
export const SIDEBAR_CSS = (PAD) => `
.gs-wrap{--gs-panel:#fff;--gs-pad:${PAD}px;--gs-r:18px}
html[data-theme="dark"] .gs-wrap{--gs-panel:#0e1b3d}
.gs{position:relative;z-index:30;display:flex;flex-direction:column;color:#fff;isolation:isolate;
  background:linear-gradient(165deg,rgba(var(--pg-secondary-rgb)/.55) 0%,rgba(var(--pg-primary-rgb)/.96) 38%,rgba(var(--pg-night-rgb)/1) 100%);
  border:1px solid rgba(255,255,255,.16);border-right:0;border-radius:28px 0 0 28px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 40px rgba(var(--pg-secondary-rgb)/.12),-14px 24px 50px -16px rgba(var(--pg-night-rgb)/.3);
  transition:width .5s cubic-bezier(.22,1,.36,1)}
.gs::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;
  background:radial-gradient(120% 60% at 0% 0%,rgba(255,255,255,.16),transparent 55%),radial-gradient(90% 50% at 100% 100%,rgba(var(--pg-secondary-rgb)/.18),transparent 60%)}
.gs{min-height:440px}
.gs-stick{display:flex;flex-direction:column;min-height:0;max-height:100vh}
.gs-sticky .gs-stick{position:sticky;top:96px;max-height:calc(100vh - 110px)}
.gs-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:18px var(--gs-pad) 14px}
.gs-mini .gs-head{flex-direction:column;justify-content:center;padding-left:0;padding-right:0}
.gs-logo{position:relative;display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:999px;overflow:hidden;background:#fff;
  border:2px solid rgba(255,255,255,.6);box-shadow:0 8px 20px rgba(0,0,0,.22);transition:transform .35s ease}
.gs-logo:hover{transform:scale(1.06) rotate(-4deg)}
.gs-logo img,.gs-logo svg{position:absolute;inset:0;display:block;width:100%;height:100%}
.gs-logo img{object-fit:cover;z-index:1}
.gs-toggle{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:999px;color:#fff;
  background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2);transition:background .25s ease,transform .25s ease}
.gs-toggle:hover{background:rgba(255,255,255,.3)}
.gs-brand{display:flex;align-items:center;gap:8px;min-width:0}
.gs-mini .gs-brand{flex-direction:column;gap:10px}
.gs-search{width:36px;height:36px;background:rgba(255,255,255,.2)}
.gs-search:hover{background:#fff;color:rgb(var(--pg-primary-rgb));transform:scale(1.08)}
.gs-title{margin:2px var(--gs-pad) 8px;font:700 10px/1 var(--font-mono,"DM Mono",monospace);letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.6);white-space:nowrap;overflow:hidden;transition:opacity .3s ease}
.gs-mini .gs-title{opacity:0;height:0;margin:0}
.gs-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:visible;padding:6px 0 18px;scrollbar-width:none}
.gs-scroll::-webkit-scrollbar{display:none}
.gs-mini .gs-scroll{overflow:visible}
.gs-list{position:relative;list-style:none;margin:0;padding:0 0 0 var(--gs-pad);display:grid;gap:10px}
.gs-tab{position:absolute;left:var(--gs-pad);right:0;top:0;height:0;z-index:0;background:var(--gs-panel);border-radius:var(--gs-r) 0 0 var(--gs-r);
  transition:transform .55s cubic-bezier(.22,1,.36,1),height .55s cubic-bezier(.22,1,.36,1),opacity .3s ease;will-change:transform,height}
.gs-tab::before,.gs-tab::after{content:"";position:absolute;right:0;width:var(--gs-r);height:var(--gs-r);pointer-events:none}
.gs-tab::before{top:calc(var(--gs-r) * -1);background:radial-gradient(circle at 0 0,transparent calc(var(--gs-r) - .5px),var(--gs-panel) var(--gs-r))}
.gs-tab::after{bottom:calc(var(--gs-r) * -1);background:radial-gradient(circle at 0 100%,transparent calc(var(--gs-r) - .5px),var(--gs-panel) var(--gs-r))}
.gs-item{position:relative;z-index:1;margin-right:var(--gs-pad)}
.gs-btn{position:relative;display:flex;align-items:center;gap:12px;width:100%;height:48px;padding:0 14px;border-radius:var(--gs-r);text-align:left;font-size:13px;font-weight:600;color:rgba(255,255,255,.95);
  background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14);transition:background .3s ease,color .3s ease,transform .3s ease,border-color .3s ease,padding .4s ease}
.gs-btn:hover{background:rgba(255,255,255,.2);transform:translateX(2px)}
.gs-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}
.gs-btn.on{background:transparent;border-color:transparent;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;color:rgb(var(--pg-primary-rgb));transform:none}
html[data-theme="dark"] .gs-btn.on{color:#eaf3ff}
.gs-ico{flex:none;transition:transform .3s ease,color .3s ease}
.gs-btn:hover .gs-ico{transform:scale(1.12);color:rgb(var(--pg-accent-soft-rgb))}
.gs-btn.on .gs-ico{color:rgb(var(--pg-accent-rgb))}
.gs-ico-img{flex:none;width:20px;height:20px;object-fit:contain;border-radius:6px;transition:transform .3s ease}
.gs-btn:hover .gs-ico-img{transform:scale(1.12)}
.gs-mini .gs-ico-img{width:24px;height:24px}
.gs-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:opacity .3s ease}
.gs-count{flex:none;min-width:22px;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;text-align:center;background:rgba(255,255,255,.18);transition:opacity .3s ease}
.gs-btn.on .gs-count{background:rgba(var(--pg-accent-rgb)/.14);color:rgb(var(--pg-accent-ink-rgb))}
.gs-mini .gs-btn{justify-content:center;padding:0}
.gs-mini .gs-label,.gs-mini .gs-count{position:absolute;opacity:0;pointer-events:none}
.gs-tip{position:absolute;left:calc(100% + 12px);top:50%;z-index:60;transform:translate(-4px,-50%);white-space:nowrap;padding:8px 12px;border-radius:12px;font-size:11px;font-weight:700;color:#fff;
  background:rgba(var(--pg-night-rgb)/.92);border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 30px rgba(0,0,0,.3);opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease}
.gs-mini .gs-btn:hover .gs-tip{opacity:1;transform:translate(0,-50%)}
.gs-empty{margin:6px var(--gs-pad) 0;padding:14px;border-radius:16px;border:1px dashed rgba(255,255,255,.3);font-size:11px;line-height:1.6;color:rgba(255,255,255,.75)}
.gs-mini .gs-empty{display:none}
.gs-close{display:none}
@media (max-width:1023px){
  .gs{position:fixed;z-index:60;top:0;bottom:0;left:0;width:min(86vw,300px)!important;border-radius:0 28px 28px 0;border-right:1px solid rgba(255,255,255,.16);transform:translateX(-105%);transition:transform .45s cubic-bezier(.22,1,.36,1)}
  .gs.gs-open{transform:none}
  .gs-list{padding-right:var(--gs-pad)}
  .gs-tab{right:var(--gs-pad);border-radius:var(--gs-r)}
  .gs-tab::before,.gs-tab::after{display:none}
  .gs-btn.on{color:rgb(var(--pg-primary-rgb))}
  .gs-sticky .gs-stick{position:static;max-height:100vh;height:100%}
  .gs-close{display:grid}
  .gs-toggle-desktop{display:none}
}
@media (prefers-reduced-motion:reduce){.gs,.gs-tab,.gs-btn,.gs-label{transition:none}}
`;