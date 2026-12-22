"use client";
import { useEffect, useRef, useState } from "react";

export default function Launch({ preview }) {
  const ref = useRef(null);
  const drag = useRef(null),
    timer = useRef(null),
    [flying, fly] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  function blast() {
    if (flying || preview) return;
    ref.current.dataset.start = String(performance.now());
    fly(true);
    timer.current = setTimeout(() => fly(false), 1650);
  }
  function steer(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) d.moved = true;
    const bank = Math.max(-1, Math.min(1, (dx * 3) / e.currentTarget.clientWidth));
    e.currentTarget.dataset.bank = String(bank);
    e.currentTarget.style.setProperty("--bank", bank * 40 + "deg");
  }
  function stop(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.dataset.bank = "0";
    e.currentTarget.style.setProperty("--bank", "0deg");
    if (!d.moved && e.type === "pointerup") blast();
  }
  useEffect(() => {
    if (preview) return;
    const el = ref.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false,
      release,
      starting = false;
    const load = new IntersectionObserver(
      async (entries) => {
        if (!entries[0].isIntersecting || starting) return;
        starting = true;
        load.disconnect();
        try {
          const { mount } = await import("./rocket");
          if (!disposed) release = mount(el, reduce);
        } catch {
          el.classList.remove("ma-webgl");
        }
      },
      { rootMargin: "550px" },
    );
    load.observe(el);
    return () => {
      disposed = true;
      load.disconnect();
      release?.();
    };
  }, [preview]);
  return (
    <div
      className="ma-space"
      ref={ref}
      role={preview ? undefined : "button"}
      tabIndex={preview ? -1 : 0}
      aria-label="Launch rocket. Drag horizontally to steer."
      data-flight={flying ? "yes" : undefined}
      onPointerDown={(e) => {
        if (preview || !e.isPrimary || e.button !== 0) return;
        drag.current = { x: e.clientX, id: e.pointerId };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={steer}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          blast();
        }
      }}
      onClick={(e) => {
        if (e.detail === 0) blast();
      }}
    >
      <span aria-live="polite" className="mp-hint">
        {flying ? "Liftoff!" : "Tap to launch · Drag to steer"}
      </span>
      <div className="ma-orbit" />
      <div className="ma-orbit ma-alt" />
      <svg className="ma-fallback" viewBox="0 0 400 400">
        <g transform="rotate(32 200 200)">
          <path fill="#ff792f" d="M174 270Q200 430 226 270Z" />
          <path fill="#329bff" d="M148 175Q88 220 106 302L180 261H220L294 302Q312 220 252 175Z" />
          <path fill="#fff" d="M157 270Q104 118 200 30Q296 118 243 270Z" />
          <path fill="#ff762e" d="M153 94Q170 55 200 30Q230 55 247 94Z" />
          <circle cx="200" cy="159" r="35" fill="#2369d5" />
          <circle cx="200" cy="159" r="25" fill="#0b285e" />
          <path fill="#45bbff" d="M184 155Q184 143 202 141Z" />
        </g>
      </svg>
    </div>
  );
}
