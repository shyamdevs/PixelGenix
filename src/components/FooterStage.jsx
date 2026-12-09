"use client";
import { useEffect, useRef } from "react";
import { FIGURES } from "./footerFigures";
import { loadFrames, whenIdle } from "./footerFrames";

const TOTAL = FIGURES.reduce((sum, f) => sum + f.hole.w, 0) + 4 * 36; // natural row width: holes + 4 gaps (used for responsive widths)

/** One hole. Mouse: the character pops out while the pointer is on the hole and plays back out when it leaves.
 *  Touch: a tap toggles it. The hole also tilts in 3D towards the pointer. Decoration only (hidden from screen readers). */
function Hole({ fig, index }) {
  const root = useRef(null);
  const tilt = useRef(null);
  const ctl = useRef(null);
  const canvas = useRef(null);
  const { hole, anim } = fig;

  useEffect(() => { // frame player: decoded frames are drawn on one <canvas> (no decoding while playing, so the first hover is as smooth as the tenth)
    if (!anim) return;
    const cv = canvas.current, ctx = cv.getContext("2d");
    const last = anim.frames.length - 1;
    const hold = Math.min(anim.hold ?? Math.round(last / 2), last);
    const step = 1000 / (anim.fps || 14);
    const s = { i: -1, want: false, raf: 0, t: 0, bmp: null, dead: false };
    const show = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const f = s.i >= 0 ? s.bmp?.[s.i] : null;
      if (f) ctx.drawImage(f, 0, 0, cv.width, cv.height);
    };
    const tick = now => {
      if (now - s.t >= step) {
        s.t = now;
        if (s.want) { if (s.i < hold) s.i++; }
        else if (s.i >= 0) s.i = s.i < last ? s.i + 1 : -1;
        show();
      }
      s.raf = (s.want && s.i === hold) || (!s.want && s.i === -1) ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => { if (!s.raf) { s.t = 0; s.raf = requestAnimationFrame(tick); } };
    const load = () => loadFrames(anim).then(bmp => { if (s.dead) return; s.bmp = bmp; if (s.want) kick(); }); // hovered before the frames were ready: play from the start as soon as they are
    ctl.current = want => {
      if (want && !s.want && s.i > hold) s.i = Math.max(0, last - s.i); // re-entered while retracting: jump to the mirrored frame
      s.want = want;
      root.current.dataset.on = want ? "1" : "0";
      if (!s.bmp) { if (want) load(); return; }
      kick();
    };
    const stopIdle = whenIdle(load); // preload every frame shortly after the page has loaded, long before anyone reaches the footer
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "2500px 0px" }); // safety net for fast jumps to the footer
    io.observe(root.current);
    return () => { s.dead = true; stopIdle(); io.disconnect(); cancelAnimationFrame(s.raf); ctl.current = null; };
  }, [anim]);

  useEffect(() => () => cancelAnimationFrame(tilt.current?.raf || 0), []);

  const move = e => { // 3D tilt towards the pointer (rAF-throttled, CSS variables only)
    if (e.pointerType !== "mouse") return;
    const r = root.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    const t = (tilt.current ||= { raf: 0 });
    cancelAnimationFrame(t.raf);
    t.raf = requestAnimationFrame(() => { const el = root.current; if (!el) return; el.style.setProperty("--ty", `${(x * 16).toFixed(2)}deg`); el.style.setProperty("--tx", `${(-y * 12).toFixed(2)}deg`); });
  };
  const reset = () => { const el = root.current; el?.style.setProperty("--ty", "0deg"); el?.style.setProperty("--tx", "0deg"); };

  return <div ref={root} className="fs-f" data-on="0" style={{ "--i": index, "--w": `${(hole.w / TOTAL) * 100}%` }}
    onPointerEnter={e => { if (e.pointerType === "mouse") ctl.current?.(true); }}
    onPointerLeave={e => { if (e.pointerType === "mouse") { ctl.current?.(false); reset(); } }}
    onPointerMove={move}
    onPointerUp={e => { if (e.pointerType !== "mouse") ctl.current?.(root.current.dataset.on !== "1"); }}>
    <div className="fs-tilt">
      <img className="fs-hole" src={hole.src} width={hole.w} height={hole.h} alt="" draggable="false" decoding="async" />
      {anim && <div className="fs-anim" style={{ "--aw": anim.box.w, "--al": anim.box.l, "--ab": anim.box.b }}>
        <div className={anim.lenis ? "fs-lx" : "fs-lx fs-lx-off"}>
          <canvas ref={canvas} className="fs-frame" width={anim.px || 1024} height={anim.px || 1024} />
        </div>
      </div>}
    </div>
  </div>;
}

/** Lenis-driven motion for the characters. It reads the speed and position of the page scroll from Lenis (window.lenis, started in
 *  SmoothScroll.jsx) and writes two smoothed CSS variables on the row: --sv (scroll speed, damped, so characters lean and sway with the
 *  glide of the page) and --sp (soft parallax from the row's position in the viewport). Only holes with `anim.lenis` use them (.fs-lx).
 *  Without Lenis (admin / reduced motion) it falls back to the native scroll position; with reduced motion it does nothing. */
function useLenisMotion(row) {
  useEffect(() => {
    const el = row.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0, visible = false, sv = 0, last = window.scrollY, lenisOn = null;
    const loop = () => {
      const lenis = window.lenis;
      const v = lenis && Number.isFinite(lenis.velocity) ? lenis.velocity : window.scrollY - last; // Lenis speed (px per frame), else the raw scroll delta
      last = window.scrollY;
      sv += (Math.max(-60, Math.min(60, v)) - sv) * 0.09; // extra damping = the floaty lean
      const r = el.getBoundingClientRect(), vh = window.innerHeight || 1;
      const p = Math.max(-1.2, Math.min(1.2, (r.top + r.height / 2 - vh / 2) / vh)); // -1 (row above the middle) .. 1 (row below the middle)
      el.style.setProperty("--sv", sv.toFixed(3));
      el.style.setProperty("--sp", (p * 22).toFixed(2));
      raf = visible || Math.abs(sv) > 0.02 ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const attach = () => { const lenis = window.lenis; if (lenis && lenis !== lenisOn) { lenisOn?.off?.("scroll", wake); lenis.on("scroll", wake); lenisOn = lenis; } };
    attach();
    const retry = [400, 1500].map(ms => setTimeout(attach, ms)); // Lenis may start a moment after the footer mounts
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { attach(); wake(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); retry.forEach(clearTimeout); lenisOn?.off?.("scroll", wake); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); io.disconnect(); };
  }, [row]);
}

export default function FooterStage() {
  const row = useRef(null);
  useLenisMotion(row);
  // tapping anywhere else closes a touched hole
  useEffect(() => {
    const away = e => row.current?.querySelectorAll(".fs-f[data-on='1']").forEach(h => { if (!h.contains(e.target)) h.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", bubbles: true })); });
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);
  return <div ref={row} className="fs-row" aria-hidden="true">{FIGURES.map((fig, i) => <Hole key={fig.id} fig={fig} index={i} />)}</div>;
}