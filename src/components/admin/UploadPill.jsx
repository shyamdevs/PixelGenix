"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Check, Film, UploadCloud } from "lucide-react";
import "./uploadPill.css";

/* "Taffy" upload pill for the admin: a soft pill that you drop a file on. While the file uploads, the pill stretches into a gooey bulge that
   travels along the top edge with the real upload progress (the file card rides inside it, the percentage floats above). At 100% the pill
   fills with the brand gradient, shrinks to a small "Uploaded" pill and pops a few confetti dots. Colours come from the --pg-* theme tokens.
   Everything is drawn from one requestAnimationFrame loop (springs), so React only re-renders when the phase changes. */

const TOP = 30, H = 52, PAD = 6, SVGH = 92, R = H / 2, COMPACT = 64;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** one semi-implicit spring step on s[k] (velocity s[v]) towards target */
const spr = (s, k, v, target, K, C, dt) => { s[v] += (-K * (s[k] - target) - C * s[v]) * dt; s[k] += s[v] * dt; };

/** Outline of the pill; the upper half is pushed up by a gaussian bump centred on bx. */
function outline(x0, x1, bx, bumpH, sigma) {
  const cy = TOP + R, pts = [];
  const disp = (x, y) => { if (bumpH < 0.05) return y; const k = clamp((cy - y) / R), t = (x - bx) / sigma; return y - bumpH * Math.exp(-t * t) * k; };
  for (let x = x0 + R; x <= x1 - R + 0.01; x += 3) pts.push([x, disp(x, TOP)]);
  for (let a = -90; a <= 90; a += 12) { const r = a * Math.PI / 180, x = x1 - R + Math.cos(r) * R, y = cy + Math.sin(r) * R; pts.push([x, disp(x, y)]); }
  pts.push([x1 - R, TOP + H], [x0 + R, TOP + H]);
  for (let a = 90; a <= 270; a += 12) { const r = a * Math.PI / 180, x = x0 + R + Math.cos(r) * R, y = cy + Math.sin(r) * R; pts.push([x, disp(x, y)]); }
  return "M" + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";
}

const DOTS = 14;

export default function UploadPill({ accept, onUpload, idleText = "Drop file to upload", overText = "Release to upload", disabled = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [phase, setPhase] = useState("idle"); // idle | uploading | finishing | done | error
  const [over, setOver] = useState(false);
  const [file, setFile] = useState(null);
  const [thumb, setThumb] = useState("");
  const wrap = useRef(null), input = useRef(null), svg = useRef(null), pBase = useRef(null), pFill = useRef(null), pDash = useRef(null), clip = useRef(null), dots = useRef(null), card = useRef(null), pct = useRef(null);
  const A = useRef({ w: 320, phase: "idle", target: 0, p: 0, pv: 0, x0: PAD, x0v: 0, x1: 314, x1v: 0, bx: PAD + R, bv: 0, bh: 0, bhv: 0, fo: 0, fov: 0, co: -90, cov: 0, reduced: false, doneAt: 0, errAt: 0, parts: [], shown: -1, tone: "" });

  const go = next => { A.current.phase = next; setPhase(next); };

  useEffect(() => {
    const S = A.current, el = wrap.current;
    if (!el) return;
    S.reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const measure = () => { const node = svg.current; if (!node || !el.isConnected) return; S.w = Math.max(220, el.clientWidth); node.setAttribute("viewBox", `0 0 ${S.w} ${SVGH}`); if (S.phase !== "done") { S.x1 = S.w - PAD; } };
    const ro = new ResizeObserver(measure); ro.observe(el); measure(); S.x0 = PAD; S.x1 = S.w - PAD; S.bx = S.x0 + R;
    let raf = 0, last = performance.now();
    const frame = now => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      const rm = S.reduced, active = S.phase === "uploading" || S.phase === "finishing", done = S.phase === "done";
      const t0 = done ? S.w / 2 - COMPACT : PAD, t1 = done ? S.w / 2 + COMPACT : S.w - PAD;
      if (rm) { S.x0 = t0; S.x1 = t1; S.p = S.target; S.bh = 0; S.fo = done ? 1 : active ? 0.13 : 0; S.co = 0; }
      else {
        spr(S, "x0", "x0v", t0, 130, 21, dt); spr(S, "x1", "x1v", t1, 130, 21, dt); spr(S, "p", "pv", S.target, 60, 15.5, dt);
      }
      const p = clamp(S.p);
      if (!rm) {
        spr(S, "bx", "bv", S.x0 + R + (S.x1 - S.x0 - 2 * R) * p, 150, 22, dt);
        const base = active ? 10 * (1 - clamp((p - 0.9) / 0.1) * 0.85) : 0;
        spr(S, "bh", "bhv", base + Math.min(7, Math.abs(S.bv) * 0.012), 160, 24, dt);
        spr(S, "fo", "fov", done ? 1 : active ? 0.13 : 0, 60, 14, dt);
        spr(S, "co", "cov", 0, 130, 21, dt);
      } else S.bx = S.x0 + R + (S.x1 - S.x0 - 2 * R) * p;
      const sigma = 17 + Math.min(24, Math.abs(S.bv) * 0.05);
      const d = outline(S.x0, S.x1, S.bx, Math.max(0, S.bh), sigma);
      pBase.current?.setAttribute("d", d); pFill.current?.setAttribute("d", d); pDash.current?.setAttribute("d", d);
      pFill.current?.setAttribute("opacity", clamp(S.fo).toFixed(3));
      clip.current?.setAttribute("x", (S.x0 - 3).toFixed(1)); clip.current?.setAttribute("width", ((S.x1 - S.x0 + 6) * (done ? 1 : p)).toFixed(1));
      if (card.current) card.current.style.transform = `translate3d(${(S.bx - 15).toFixed(1)}px, ${(TOP + R - 19 + S.co).toFixed(1)}px, 0) rotate(${clamp(S.bv * 0.0007, -0.2, 0.2).toFixed(3)}rad) scale(${(1 + clamp(-S.co / 90) * 0.3).toFixed(3)})`;
      if (pct.current) {
        const n = Math.round(p * 100), tone = n >= 100 ? "hi" : n >= 60 ? "mid" : "low";
        pct.current.style.transform = `translate3d(${S.bx.toFixed(1)}px, 0, 0) translateX(-50%)`;
        if (n !== S.shown) { pct.current.textContent = `${n}%`; S.shown = n; }
        if (tone !== S.tone) { pct.current.dataset.tone = tone; S.tone = tone; }
      }
      // phases driven by the animation
      if (S.phase === "finishing" && S.p > 0.985) { S.doneAt = now; spawn(S); go("done"); }
      else if (S.phase === "done" && now - S.doneAt > 2400) { S.target = 0; S.p = 0; S.pv = 0; S.bx = PAD + R; go("idle"); }
      else if (S.phase === "error" && now - S.errAt > 2200) go("idle");
      // confetti
      const circles = dots.current?.children;
      if (circles) for (let i = 0; i < DOTS; i++) {
        const c = circles[i], q = S.parts[i];
        if (!q || q.life <= 0) { c.setAttribute("r", "0"); continue; }
        q.life -= dt; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        c.setAttribute("cx", q.x.toFixed(1)); c.setAttribute("cy", q.y.toFixed(1)); c.setAttribute("r", (q.r * clamp(q.life / 0.4)).toFixed(2)); c.setAttribute("opacity", clamp(q.life / 0.5).toFixed(2));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  useEffect(() => () => { if (thumb) URL.revokeObjectURL(thumb); }, [thumb]);

  function spawn(S) {
    if (S.reduced) return;
    S.parts = Array.from({ length: DOTS }, (_, i) => ({ x: S.w / 2 + (Math.random() - 0.5) * 40, y: TOP + 6, vx: (Math.random() - 0.5) * 220, vy: -(150 + Math.random() * 190), r: 2 + Math.random() * 2.6, life: 0.9 + Math.random() * 0.5, i }));
  }

  function start(picked) {
    const S = A.current;
    if (!picked || S.phase === "uploading" || S.phase === "finishing" || disabled) return;
    setFile(picked); setThumb(picked.type?.startsWith("image/") ? URL.createObjectURL(picked) : "");
    S.target = 0; S.p = 0; S.pv = 0; S.bx = S.x0 + R; S.bv = 0; S.co = S.reduced ? 0 : -90; S.cov = 0; S.shown = -1; S.parts = [];
    go("uploading");
    Promise.resolve()
      .then(() => onUpload(picked, value => { S.target = Math.max(S.target, clamp(value) * 0.97); }))
      .then(() => { S.target = 1; go("finishing"); })
      .catch(e => {
        S.target = 0;
        if (e?.cancelled) { S.p = 0; S.pv = 0; S.bx = S.x0 + R; go("idle"); return; } // the caller cancelled (e.g. closed a crop dialog): not an error
        S.errAt = performance.now(); go("error");
      });
  }

  const busy = phase === "uploading" || phase === "finishing";
  const ext = (file?.name?.split(".").pop() || "").slice(0, 4).toUpperCase();
  const isVideo = file?.type?.startsWith("video/");
  const label = phase === "done" ? <span key="done" className="up-msg"><Check size={14} strokeWidth={3} />Uploaded</span>
    : phase === "error" ? <span key="error" className="up-msg">Upload failed</span>
    : busy ? <span key="busy" className="up-msg up-name" title={file?.name}>{file?.name}</span>
    : <span key={over ? "over" : "idle"} className="up-msg">{over ? overText : idleText}</span>;

  const onDragOver = e => { if (busy || disabled || !e.dataTransfer?.types?.includes("Files")) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; setOver(true); };
  const onDragLeave = e => { if (!wrap.current.contains(e.relatedTarget)) setOver(false); };
  const onDrop = e => { e.preventDefault(); setOver(false); start(e.dataTransfer?.files?.[0]); };

  return (
    <div ref={wrap} className="up" data-phase={phase} data-over={over && !busy} onDragEnter={onDragOver} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop} style={{ height: SVGH }}>
      <svg ref={svg} className="up-svg" width="100%" height={SVGH} viewBox={`0 0 320 ${SVGH}`} aria-hidden="true">
        <defs>
          <linearGradient id={`b${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "rgb(var(--pg-bg-soft-rgb))" }} /><stop offset="1" style={{ stopColor: "rgb(var(--pg-bg-rgb))" }} /></linearGradient>
          <linearGradient id={`f${uid}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" style={{ stopColor: "rgb(var(--pg-primary-rgb))" }} /><stop offset="1" style={{ stopColor: "rgb(var(--pg-secondary-ink-rgb))" }} /></linearGradient>
          <clipPath id={`c${uid}`}><rect ref={clip} x="0" y="0" width="0" height={SVGH} /></clipPath>
        </defs>
        <path ref={pBase} className="up-base" fill={`url(#b${uid})`} />
        <path ref={pFill} className="up-fill" fill={`url(#f${uid})`} clipPath={`url(#c${uid})`} opacity="0" />
        <path ref={pDash} className="up-dash" />
        <g ref={dots}>{Array.from({ length: DOTS }, (_, i) => <circle key={i} r="0" fill={["rgb(var(--pg-secondary-rgb))", "rgb(var(--pg-accent-rgb))", "rgb(var(--pg-primary-rgb))", "rgb(var(--pg-sky-rgb))"][i % 4]} />)}</g>
      </svg>
      <span className="up-icon" aria-hidden="true"><UploadCloud size={18} strokeWidth={2.2} /></span>
      <span className="up-div" aria-hidden="true" />
      <span ref={pct} className="up-pct" aria-hidden="true" data-tone="low" />
      <span ref={card} className="up-card" aria-hidden="true">
        {thumb ? <img src={thumb} alt="" /> : isVideo ? <Film size={15} className="up-film" /> : null}
        {ext && <i className="up-tag">{ext}</i>}
      </span>
      <div className="up-label">{label}</div>
      <button type="button" className="up-hit" onClick={() => input.current?.click()} disabled={busy || disabled} aria-label={idleText} />
      <input ref={input} type="file" accept={accept} className="up-input" tabIndex={-1} onChange={e => { start(e.target.files?.[0]); e.target.value = ""; }} />
      <span className="up-sr" role="status" aria-live="polite">{phase === "uploading" ? "Uploading" : phase === "done" ? "Upload complete" : phase === "error" ? "Upload failed" : ""}</span>
    </div>
  );
}