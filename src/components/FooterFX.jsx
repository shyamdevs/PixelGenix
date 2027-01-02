"use client";
import { useEffect, useRef } from "react";

/** Drives the footer's 3D entrance from the scroll position. It listens to Lenis (window.lenis, started in SmoothScroll.jsx), so the
 *  motion glides exactly like the page scroll; without Lenis (admin / reduced motion) it falls back to the native scroll event.
 *  It only writes two CSS variables on the <footer>: --p (0 → 1 as the footer scrolls into view) and --m (mouse x, -1..1, for the wordmark parallax). */
export default function FooterFX() {
  const mark = useRef(null);
  useEffect(() => {
    const foot = mark.current?.closest("footer");
    if (!foot) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { foot.style.setProperty("--p", "1"); return; }
    // This effect runs after the footer commits, including delayed Suspense hydration.
    foot.dataset.pgxReady = "1";
    window.dispatchEvent(new Event("pg:footer-ready"));
    let target = 0, cur = 0, raf = 0, visible = true, mx = 0, cmx = 0;
    const measure = () => {
      const r = foot.getBoundingClientRect(), vh = window.innerHeight;
      // 0 when the footer's top edge is at the bottom of the screen, 1 once ~70% of the footer is on screen
      target = Math.min(1, Math.max(0, (vh - r.top) / Math.max(1, r.height * 0.7)));
    };
    const loop = () => {
      cur += (target - cur) * 0.12; cmx += (mx - cmx) * 0.08;
      foot.style.setProperty("--p", cur.toFixed(4));
      foot.style.setProperty("--m", cmx.toFixed(4));
      raf = visible || Math.abs(target - cur) > 0.001 || Math.abs(mx - cmx) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { measure(); if (!raf) raf = requestAnimationFrame(loop); };
    const lenis = window.lenis;
    lenis?.on("scroll", wake);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    const onMove = e => { mx = (e.clientX / window.innerWidth - 0.5) * 2; if (!raf) raf = requestAnimationFrame(loop); };
    foot.addEventListener("pointermove", onMove);
    const onLeave = () => { mx = 0; };
    foot.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); }, { rootMargin: "200px" });
    io.observe(foot);
    wake();
    return () => { delete foot.dataset.pgxReady; foot.removeEventListener("pointerleave", onLeave); cancelAnimationFrame(raf); lenis?.off?.("scroll", wake); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); foot.removeEventListener("pointermove", onMove); io.disconnect(); };
  }, []);
  return <span ref={mark} hidden />;
}

