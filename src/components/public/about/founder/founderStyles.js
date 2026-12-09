// Motion for the founder section, modelled on the ÉTOFFE hero: clip-path wipe, drifting old scene with an echo trail,
// letter-by-letter word, and a word that flashes over the old scene. Every class starts with "fd-" so nothing leaks out.
const E = "cubic-bezier(.77,0,.18,1)", O = "cubic-bezier(.16,1,.3,1)";
export default `
.fd-layer{position:absolute;inset:0;overflow:hidden;visibility:hidden;clip-path:inset(0 0 0 100%)}
.fd-in .fd-active{visibility:visible;clip-path:inset(0);z-index:2}
.fd-in .fd-entering{visibility:visible;z-index:3;animation:fdWipeN 1.1s ${E} both}
.fd-in[data-dir="-1"] .fd-entering{animation-name:fdWipeP}
.fd-in .fd-leaving{visibility:visible;clip-path:inset(0);z-index:1;animation:fdDrift 1.1s ${E} both}
@keyframes fdWipeN{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0)}}
@keyframes fdWipeP{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@keyframes fdDrift{to{transform:translateX(calc(var(--dir,1) * -7%))}}
@keyframes fdBg{from{transform:scale(1.12)}to{transform:scale(1)}}
.fd-in .fd-entering .fd-bg{animation:fdBg 2.4s cubic-bezier(.22,1,.36,1) both}

.fd-word{font-size:clamp(56px,calc(var(--fd-d) * 1vw),380px)}
.fd-word.fd-short{top:40%;transform:translateY(-50%)}
@media (max-width:640px){
  .fd-word{font-size:calc(var(--fd-m) * 1vw)}
  .fd-layer .fd-word,.fd-flash .fd-word{top:20%}
  .fd-layer .fd-word.fd-short,.fd-flash .fd-word.fd-short{transform:none}
}
.fd-word span{display:inline-block;opacity:0;filter:drop-shadow(0 2px 0 rgba(0,0,0,.3))}
.fd-active .fd-word span{opacity:1}
.fd-in .fd-entering .fd-word span{animation:fdLetterIn .9s ${O} both;animation-delay:calc(.9s + var(--k) * .07s)}
.fd-in .fd-leaving .fd-word span{opacity:1;animation:fdLetterOut .7s ${E} both;animation-delay:calc(var(--k) * .04s)}
@keyframes fdLetterIn{from{opacity:0;transform:translateY(38%) scale(.94);filter:blur(10px)}to{opacity:1}}
@keyframes fdLetterOut{to{opacity:0;transform:translateY(-30%);filter:blur(8px)}}
.fd-flash{position:absolute;inset:0;z-index:5;pointer-events:none}
.fd-flash .fd-word span{animation:fdFlash 1s ${E} both;animation-delay:calc(var(--k) * .06s)}
@keyframes fdFlash{0%{opacity:0;transform:translateY(25%)}35%{opacity:1;transform:none}100%{opacity:0}}

.fd-in .fd-entering .fd-person{animation:fdPersonIn 1.7s ${O} .1s both}
.fd-in .fd-leaving .fd-person{animation:fdPersonOut 1.1s ${E} both}
.fd-ghost{opacity:0}
.fd-in .fd-leaving .fd-ghost{animation:fdPersonOut 1.1s ${E} both,fdGhost 1.1s linear both;animation-delay:calc(var(--i) * .055s)}
@keyframes fdPersonIn{from{transform:translateX(calc(-50% + var(--dir,1) * 52vw))}to{transform:translateX(-50%)}}
@keyframes fdPersonOut{to{transform:translateX(calc(-50% + var(--dir,1) * -58vw))}}
@keyframes fdGhost{from{opacity:.4}to{opacity:0}}

.fd-layer .fd-up{opacity:0}
.fd-active .fd-up{opacity:1}
.fd-in .fd-entering .fd-up{animation:fdUp .9s ${O} both;animation-delay:calc(1s + var(--i,0) * .12s)}
.fd-in .fd-leaving .fd-up{opacity:1;animation:fdFade .4s ease both}
.fd-in .fd-num{display:inline-block;animation:fdUp .7s ${O} both}
@keyframes fdUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes fdFade{to{opacity:0}}
.fd-pre .fd-layer{visibility:hidden!important}
@media (prefers-reduced-motion:reduce){
  .fd-in .fd-layer,.fd-in .fd-layer *,.fd-in .fd-num{animation:none!important}
  .fd-in .fd-entering{clip-path:inset(0)}
  .fd-entering .fd-word span,.fd-entering .fd-up{opacity:1}
  .fd-flash{display:none}
}
`;
