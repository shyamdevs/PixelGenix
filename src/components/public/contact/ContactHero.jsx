"use client";
import { useEffect, useRef, useState } from "react";
import { FOOTER } from "../../footerConfig";
import "./contactHero.css";

/* Contact page hero: two 3D hands (three.js) drawn as glowing letters (the "glyph lens") behind the heading. The hero is pinned while the
   visitor scrolls (Lenis keeps the scroll smooth): the hands reach towards each other, the camera pushes in and the lens closes as the hero leaves.
   The text tilts in 3D with the pointer and scrambles in like the letters. All motion is skipped for prefers-reduced-motion. */
export const HERO_DEFAULTS = {
  badge: "CONTACT US",
  title: "Let's shake hands\non your next big idea.",
  lead: "Websites, apps, software and digital marketing, built by a team that listens first. Tell us what you need.",
  primaryLabel: "Write to us",
  secondaryLabel: "Send a message",
};

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
/** Text that resolves out of random letters, on load and when its button/link is hovered. React only owns the single text node, so the node value is safe to change. */
function Scramble({ text, delay = 0, live = true, hover = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current, node = el?.firstChild;
    if (!el || !node || !live || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, timer = 0;
    const run = (duration = 750) => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - start) / duration), reveal = Math.floor(k * text.length * 1.15);
        node.nodeValue = text.split("").map((c, i) => (c === " " || c === "\n" || i < reveal ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("");
        if (k < 1) raf = requestAnimationFrame(tick); else node.nodeValue = text;
      };
      raf = requestAnimationFrame(tick);
    };
    node.nodeValue = text.replace(/\S/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
    timer = window.setTimeout(() => run(), delay);
    const target = hover ? el.closest("a,button") : null, onEnter = () => run(520);
    target?.addEventListener("pointerenter", onEnter);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); target?.removeEventListener("pointerenter", onEnter); node.nodeValue = text; };
  }, [text, delay, live, hover]);
  return <span ref={ref} aria-label={text}>{text}</span>;
}

/** Sticky pinning only works when no ancestor clips overflow (Design Studio sections do), so detect it. */
const canPin = el => { for (let n = el?.parentElement; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (/(hidden|clip|auto|scroll)/.test(`${s.overflowX} ${s.overflowY}`)) return false; } return true; };

export default function ContactHero({ editing = false, preview = false, ...texts }) {
  const t = Object.fromEntries(Object.entries(HERO_DEFAULTS).map(([k, d]) => [k, String(texts[k] ?? "").trim() ? texts[k] : d]));
  const lines = String(t.title).split("\n").map(l => l.trim()).filter(Boolean).slice(0, 3);
  const root = useRef(null), host = useRef(null), canvas = useRef(null), content = useRef(null), veil = useRef(null), cue = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const live = !editing && !preview;

  useEffect(() => {
    const el = root.current, hostEl = host.current;
    if (!el || !hostEl || !live) return;
    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const pinned = canPin(el);
    el.style.setProperty("--ch-h", pinned ? "230svh" : "100svh");
    el.dataset.pinned = pinned ? "true" : "false";
    let p = 0;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = e => { const r = el.getBoundingClientRect(); tilt.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; tilt.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
    if (!reduced) window.addEventListener("pointermove", onMove, { passive: true });
    const measure = () => {
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      p = pinned ? clamp01(-r.top / Math.max(1, r.height - vh)) : clamp01(-r.top / Math.max(1, vh));
    };
    let raf = 0;
    const paint = () => { // text drifts up and fades while the handshake takes over
      raf = requestAnimationFrame(paint); measure();
      tilt.x += (tilt.tx - tilt.x) * 0.07; tilt.y += (tilt.ty - tilt.y) * 0.07;
      if (content.current) { content.current.style.opacity = String(clamp01(1 - p * 1.7)); content.current.style.transform = `perspective(1100px) translate3d(0, ${-p * 90}px, 0) rotateX(${(-tilt.y * 3.2 + p * 8).toFixed(3)}deg) rotateY(${(tilt.x * 4.5).toFixed(3)}deg)`; }
      if (cue.current) cue.current.style.opacity = String(clamp01(1 - p * 6));
      if (veil.current) veil.current.style.opacity = String(clamp01(p * 1.2));
    };
    raf = requestAnimationFrame(paint);
    let dispose = null, dead = false;
    import("three").then(() => {
      if (dead) return;
      return import("./handshakeScene").then(mod => {
        if (dead) return;
        dispose = mod.mountHandshake({ canvas: canvas.current, host: hostEl, reduced, getProgress: () => p, getTheme: () => document.documentElement.dataset.theme, onReady: () => setReady(true) });
        if (!dispose) setFailed(true);
      });
    }).catch(() => setFailed(true));
    return () => { dead = true; cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); dispose?.(); };
  }, [live]);

  const goForm = () => {
    const el = root.current; if (!el) return;
    const target = el.offsetTop + el.offsetHeight; // the section right after the hero
    if (window.lenis) window.lenis.scrollTo(target, { duration: 1.6 }); else window.scrollTo({ top: target, behavior: "smooth" });
  };
  const email = FOOTER.contact.email;

  return <section ref={root} className={`ch${live ? "" : " ch-studio"}${ready || !live ? " is-ready" : ""}${failed ? " is-fallback" : ""}`} aria-label="Contact">
    <div className="ch-pin">
      <div className="ch-vignette" aria-hidden="true" />
      <div ref={host} className="ch-stage" aria-hidden="true"><canvas ref={canvas} /></div>
      {failed && live && <div className="ch-emoji" aria-hidden="true">🤝</div>}
      <div ref={veil} className="ch-veil" aria-hidden="true" />
      <div ref={content} className="ch-content">
        <span className="ch-badge"><Scramble text={t.badge} live={live} delay={200} /></span>
        <h1 className="ch-title">{lines.map((line, i) => <span key={i} className="ch-line"><span style={{ "--i": i }}>{line}</span></span>)}</h1>
        <p className="ch-lead">{t.lead}</p>
        <div className="ch-actions">
          {email && <a className="ch-btn" href={live ? `mailto:${email}` : undefined}><Scramble text={t.primaryLabel} live={live} delay={1100} hover /></a>}
          <button type="button" className="ch-link" onClick={live ? goForm : undefined}><Scramble text={t.secondaryLabel} live={live} delay={1250} hover /><span aria-hidden="true">↓</span></button>
        </div>
      </div>
      {live && <div ref={cue} className="ch-cue" aria-hidden="true"><span>SCROLL</span><i /></div>}
    </div>
  </section>;
}
const clamp01 = v => Math.min(1, Math.max(0, v));