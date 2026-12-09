/** Soft "neumorphic" eyebrow pill, same API as the reference code: <NeumorphEyebrow intent="primary">Text</NeumorphEyebrow>.
 *  intent: "default" (neutral) | "primary" (Deep Ocean Blue tint) | "secondary" (Vibrant Orange tint - replaces the reference's green).
 *  The styles live in NEUMORPH_EYEBROW_CSS and are injected by the component that shows the pills (see VideoModal). */
export const NEUMORPH_EYEBROW_CSS = `
.ne{display:inline-flex;align-items:center;gap:7px;max-width:100%;padding:7px 16px;border-radius:999px;font-size:13px;font-weight:500;line-height:1.2;letter-spacing:-.005em;white-space:nowrap;
  color:#172033;background:linear-gradient(180deg,#ffffff 0%,#f3f8fd 100%);border:1px solid #D8EAF7;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 2px rgba(11,61,145,.06),0 1px 2px rgba(0,0,0,.28),0 8px 18px -8px rgba(0,0,0,.55);
  transition:transform .25s ease,box-shadow .25s ease}
.ne:hover{transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 2px rgba(11,61,145,.06),0 1px 2px rgba(0,0,0,.28),0 12px 22px -8px rgba(0,0,0,.6)}
.ne-primary{color:#0B3D91;background:linear-gradient(180deg,#eef5ff 0%,#dfeeff 100%);border-color:#bcd9fb}
.ne-secondary{color:#C2410C;background:linear-gradient(180deg,#fff6f0 0%,#ffe9dc 100%);border-color:#ffcfb6}
.ne-dot{flex:none;width:6px;height:6px;border-radius:999px;background:#FF6428;box-shadow:0 0 0 3px rgba(255,100,40,.18)}
@media (prefers-reduced-motion:reduce){.ne{transition:none}.ne:hover{transform:none}}
`;

export function NeumorphEyebrow({ intent = "default", dot = false, children }) {
  const tone = intent === "primary" ? " ne-primary" : intent === "secondary" ? " ne-secondary" : "";
  return <span className={`ne${tone}`}>{dot && <i className="ne-dot" aria-hidden="true" />}{children}</span>;
}
