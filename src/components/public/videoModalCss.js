/* Styles of VideoModal.jsx: dark full-screen video page. The player stays put; only the description column scrolls. */
export const VIDEO_MODAL_CSS = `
.vm{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;background:#0a0a0d;color:#fff;animation:vm-fade .45s ease both}
.vm-bar{position:absolute;top:0;left:0;right:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,2vw,32px);pointer-events:none}
.vm-bar>*{pointer-events:auto}
.vm-count{font-size:12px;color:rgba(255,255,255,.55)}
.vm-btns{display:inline-flex;gap:6px}
.vm-pill{display:inline-grid;place-items:center;min-width:42px;height:34px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;font-size:13px;font-weight:500;transition:background .25s ease}
.vm-pill:hover{background:rgba(255,255,255,.18)}
.vm-pill-solid{background:#fff;color:#0a0a0d;border-color:#fff}
.vm-pill-solid:hover{background:#e6e8f0}
.vm-pill:focus-visible{outline:2px solid #8fb4ff;outline-offset:2px}
.vm-stage{flex:1;min-height:0;width:100%;max-width:1136px;margin:0 auto;padding:68px clamp(16px,4vw,48px) 24px;box-sizing:border-box;display:flex;flex-direction:column;animation:vm-rise .7s cubic-bezier(.22,1,.36,1) both}
.vm-video{flex:none;align-self:center;width:min(100%,max(320px,calc((100vh - 300px) * 1.7778)));width:min(100%,max(320px,calc((100dvh - 300px) * 1.7778)));aspect-ratio:16/9;background:#000;border-radius:6px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.vm-video video::-internal-media-controls-download-button{display:none}.vm-video video::-webkit-media-controls-enclosure{overflow:hidden}.vm-video video{-webkit-user-drag:none;-webkit-touch-callout:none}.vm-video video,.vm-video iframe{display:block;width:100%;height:100%;border:0;object-fit:contain;background:#000}
.vm-text{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:20px 48px;margin-top:24px}
.vm-text>div{min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent}
.vm-text h3{margin:0;font-size:clamp(22px,2.6vw,32px);font-weight:500;letter-spacing:-.03em;line-height:1.15}
.vm-chips{display:flex;flex-direction:column;align-items:flex-start;gap:12px;margin-top:16px;padding:2px 2px 10px}
.vm-chip-row{display:flex;flex-wrap:wrap;gap:10px}
.vm-desc{padding-right:10px}
.vm-desc p{margin:0;font-size:13px;line-height:1.75;color:rgba(255,255,255,.66);white-space:pre-line}
@keyframes vm-fade{from{opacity:0}to{opacity:1}}
@keyframes vm-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@media (max-width:760px){.vm-stage{padding-top:60px}.vm-text{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:14px;margin-top:18px}.vm-text>div:first-child{overflow:visible}}
@media (prefers-reduced-motion:reduce){.vm,.vm-stage{animation:none}.vm-pill{transition:none}}
`;