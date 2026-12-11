"use client";
import { useEffect, useRef } from "react";

/* Page loader: a dark bar that burns like a fuse, from the right end towards the left, with a flame, drifting smoke and flying ash / embers.
   The seconds written on the bar are the REAL time the page has needed so far (they count up while the page loads).
   When the page is ready (`done`), the fuse races through the rest of the bar, the final time stays on screen as "Loaded in 1.4s",
   and `onFinish` is called so the page can appear.
   - The fuse only shows if loading takes longer than SHOW_AFTER ms, so a page that is already fast never flashes a loader.
   - The burn can not know how long the page will take, so it moves quickly at first and slows down (it never reaches the end before the page is ready).
   Drawn with one <canvas>, no packages. Reduced motion: the bar and the time only, without flame, smoke and ash. */
const SHOW_AFTER = 220;   // ms of loading before the loader is shown at all
const TAU = 2600;         // how slowly the fuse creeps while the page is still loading (bigger = slower)
const BURN_FINISH = 460;  // ms the fuse needs to burn the rest of the bar once the page is ready
const SETTLE = 380;       // ms the final time stays visible after the bar is gone (set 0 to open the page at once)
const MAX_PARTICLES = 200;

const clamp01 = value => Math.min(1, Math.max(0, value));
const rand = (a, b) => a + Math.random() * (b - a);

export default function FuseLoader({ done = false, onFinish }) {
  const canvasRef = useRef(null);
  const doneRef = useRef(done), finishRef = useRef(onFinish);
  doneRef.current = done; finishRef.current = onFinish;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return undefined;
    const ctx = cv.getContext("2d");
    const calm = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const H = 270;
    let W = 0, raf = 0, stopped = false;
    const S = { start: performance.now(), last: performance.now(), p: 0, doneAt: 0, doneP: 0, finalMs: 0, burnedAt: 0, shown: false, called: false, smoke: [], bits: [] };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.parentElement.getBoundingClientRect().width;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`; cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const BH = 36, BY = 176;
    const roundRect = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); };
    // ragged burnt edge
    const edgeAt = (xf, y, t) => xf + Math.sin(y * 1.7 + t * 0.011) * 1.7 + Math.sin(y * 0.63 - t * 0.007) * 2.4 + Math.sin(y * 3.1 + t * 0.02) * 0.9;
    const unburnedPath = (x0, xf, t) => {
      ctx.beginPath(); ctx.moveTo(x0 - 2, BY - 2);
      for (let y = BY - 2; y <= BY + BH + 2; y += 2) ctx.lineTo(Math.max(x0 - 2, edgeAt(xf, y, t)), y);
      ctx.lineTo(x0 - 2, BY + BH + 2); ctx.closePath();
    };

    const frame = now => {
      if (stopped) return;
      const dt = Math.min(48, now - S.last); S.last = now;
      const elapsed = now - S.start;
      const bw = Math.min(380, W - 48), x0 = (W - bw) / 2, x1 = x0 + bw;

      if (doneRef.current && !S.doneAt) {
        S.doneAt = now; S.doneP = S.p; S.finalMs = elapsed;
        if (elapsed < SHOW_AFTER) { S.called = true; finishRef.current?.(); return; } // fast page: nothing was shown, nothing to finish
      }
      if (!S.shown && elapsed >= SHOW_AFTER) S.shown = true;

      // progress of the burn (0 = untouched, 1 = burnt through)
      if (!S.doneAt) S.p = 0.9 * (1 - Math.exp(-Math.max(0, elapsed - SHOW_AFTER) / TAU));
      else { const t = clamp01((now - S.doneAt) / BURN_FINISH); S.p = S.doneP + (1 - S.doneP) * t * t; if (S.p >= 1 && !S.burnedAt) S.burnedAt = now; }
      const burnt = S.burnedAt ? now - S.burnedAt : -1;
      const fire = burnt < 0 ? 1 : clamp01(1 - burnt / 260);
      const xf = x1 - S.p * bw;
      const fadeIn = clamp01((elapsed - SHOW_AFTER) / 260);
      const ink = getComputedStyle(cv).color;

      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = S.shown ? fadeIn : 0;

      // soft ghost of the part that has already burnt
      if (S.p > 0.01 && S.p < 1) { const g = ctx.createLinearGradient(xf, 0, x1, 0); g.addColorStop(0, "rgba(120,126,140,.13)"); g.addColorStop(1, "rgba(120,126,140,0)"); ctx.fillStyle = g; roundRect(xf, BY, x1 - xf, BH, 7); ctx.fill(); }

      // the bar that is still unburnt
      if (S.p < 1) {
        const label = S.doneAt ? `Loaded in ${(S.finalMs / 1000).toFixed(1)}s` : `Loading page · ${(elapsed / 1000).toFixed(1)}s`;
        ctx.save();
        roundRect(x0, BY, bw, BH, 7); ctx.clip();
        unburnedPath(x0, xf, now); ctx.clip();
        const g = ctx.createLinearGradient(0, BY, 0, BY + BH); g.addColorStop(0, "#1c2656"); g.addColorStop(1, "#0a1740");
        ctx.fillStyle = g; ctx.fillRect(x0 - 4, BY - 4, bw + 8, BH + 8);
        ctx.font = "600 13px 'DM Sans', system-ui, sans-serif"; ctx.textBaseline = "middle"; ctx.fillStyle = "#e9eefc";
        ctx.fillText(label, x0 + 14, BY + BH / 2 + 0.5);
        // charred band next to the fire
        ctx.beginPath();
        for (let y = BY - 2; y <= BY + BH + 2; y += 2) { const ex = edgeAt(xf, y, now) - 3; y === BY - 2 ? ctx.moveTo(ex, y) : ctx.lineTo(ex, y); }
        ctx.strokeStyle = "rgba(8,5,4,.78)"; ctx.lineWidth = 6; ctx.stroke();
        ctx.restore();
        // glowing ember line on the edge
        ctx.save(); roundRect(x0, BY, bw, BH, 7); ctx.clip();
        ctx.beginPath();
        for (let y = BY - 2; y <= BY + BH + 2; y += 2) { const ex = edgeAt(xf, y, now); y === BY - 2 ? ctx.moveTo(ex, y) : ctx.lineTo(ex, y); }
        ctx.strokeStyle = `rgba(255,120,40,${0.95 * fire})`; ctx.lineWidth = 2; ctx.shadowColor = "rgba(255,110,30,.95)"; ctx.shadowBlur = 12; ctx.stroke();
        ctx.restore();
      }

      if (!calm && fire > 0 && S.shown) {
        const fy = BY + BH / 2;
        // glow around the fire
        const glow = ctx.createRadialGradient(xf, fy, 2, xf, fy, 78);
        glow.addColorStop(0, `rgba(255,110,40,${0.34 * fire})`); glow.addColorStop(1, "rgba(255,110,40,0)");
        ctx.fillStyle = glow; ctx.fillRect(xf - 80, fy - 80, 160, 160);
        // flame tongues standing on the edge of the bar
        const tongues = [{ dx: 0, w: 7, h: 30, ph: 0 }, { dx: -4, w: 5, h: 20, ph: 2.1 }, { dx: 4, w: 5, h: 17, ph: 4.2 }];
        tongues.forEach((tg, k) => {
          const flick = 0.72 + 0.28 * Math.sin(now * 0.021 + tg.ph) * Math.sin(now * 0.013 + tg.ph * 1.7);
          const h = tg.h * flick * fire + 6, sway = Math.sin(now * 0.012 + tg.ph) * 4;
          const bx = xf + tg.dx, by = BY + 10 + k * 3;
          const g = ctx.createLinearGradient(0, by, 0, by - h);
          g.addColorStop(0, "rgba(255,70,10,.95)"); g.addColorStop(0.45, "rgba(255,150,30,.92)"); g.addColorStop(1, "rgba(255,226,110,0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(bx - tg.w, by); ctx.quadraticCurveTo(bx - tg.w * 1.3, by - h * 0.45, bx + sway, by - h); ctx.quadraticCurveTo(bx + tg.w * 1.3, by - h * 0.4, bx + tg.w, by); ctx.closePath(); ctx.fill();
        });
        // small flames along the edge
        for (let i = 0; i < 5; i++) {
          const y = BY + 4 + i * ((BH - 8) / 4), r = (5 + 3 * Math.sin(now * 0.02 + i * 1.9)) * fire;
          const e = ctx.createRadialGradient(edgeAt(xf, y, now), y, 0, edgeAt(xf, y, now), y, r + 3);
          e.addColorStop(0, "rgba(255,220,120,.9)"); e.addColorStop(0.5, "rgba(255,120,30,.55)"); e.addColorStop(1, "rgba(255,80,10,0)");
          ctx.fillStyle = e; ctx.beginPath(); ctx.arc(edgeAt(xf, y, now), y, r + 3, 0, 6.283); ctx.fill();
        }
        // spawn smoke and ash
        if (fire > 0.2 && S.smoke.length < MAX_PARTICLES) {
          const n = (dt / 16) * 0.9;
          for (let i = 0; i < n; i++) if (Math.random() < 0.55) S.smoke.push({ x: xf + rand(-4, 5), y: BY - 6, vx: rand(0.012, 0.034), vy: -rand(0.026, 0.05), r: rand(5, 9), g: rand(0.010, 0.017), age: 0, life: rand(1500, 2300), a: rand(0.2, 0.3) });
          for (let i = 0; i < n * 2; i++) if (Math.random() < 0.6) { const ember = Math.random() < 0.3; S.bits.push({ x: xf + rand(-2, 6), y: rand(BY, BY + BH), vx: rand(0.02, 0.09), vy: -rand(0.01, 0.06), s: ember ? rand(1.2, 2.2) : rand(0.8, 1.8), age: 0, life: ember ? rand(450, 900) : rand(900, 1500), ember }); }
        }
      }

      // smoke + ash (they keep moving after the fire has gone out)
      ctx.shadowBlur = 0;
      for (let i = S.smoke.length - 1; i >= 0; i--) {
        const s = S.smoke[i]; s.age += dt; if (s.age > s.life) { S.smoke.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.g * dt; s.vy *= 0.9992;
        const k = s.age / s.life, a = s.a * Math.sin(Math.min(1, k * 3) * 1.57) * (1 - k);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        g.addColorStop(0, `rgba(96,102,116,${a})`); g.addColorStop(1, "rgba(96,102,116,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      for (let i = S.bits.length - 1; i >= 0; i--) {
        const b = S.bits[i]; b.age += dt; if (b.age > b.life) { S.bits.splice(i, 1); continue; }
        b.vy += 0.00005 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        const a = 1 - b.age / b.life;
        ctx.fillStyle = b.ember ? `rgba(255,${Math.round(110 + 90 * a)},40,${a})` : `rgba(30,30,38,${a * 0.85})`;
        ctx.fillRect(b.x, b.y, b.s, b.s);
      }

      // the time stays on screen after the bar is gone
      if (S.doneAt) {
        const a = clamp01((now - S.doneAt - BURN_FINISH * 0.85) / 240);
        if (a > 0) { ctx.globalAlpha = a * fadeIn; ctx.fillStyle = ink; ctx.font = "700 15px 'DM Sans', system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(`Loaded in ${(S.finalMs / 1000).toFixed(1)}s`, W / 2, BY + BH / 2 + 4); ctx.textAlign = "left"; }
      }
      ctx.globalAlpha = 1;

      if (S.burnedAt && burnt > SETTLE - 220) cv.style.opacity = String(clamp01(1 - (burnt - (SETTLE - 220)) / 220));
      if (S.burnedAt && burnt >= SETTLE && !S.called) { S.called = true; finishRef.current?.(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { stopped = true; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <div className="relative mx-auto flex min-h-[70vh] w-full max-w-[560px] items-center justify-center px-4 py-20 text-pg-primary" role="status" aria-live="polite">
    <span className="sr-only">{done ? "Page loaded" : "Loading page"}</span>
    <div className="w-full"><canvas ref={canvasRef} aria-hidden="true" className="block" style={{ color: "inherit" }} /></div>
  </div>;
}