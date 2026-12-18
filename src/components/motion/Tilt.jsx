"use client";
import { useEffect, useRef } from "react";

const calm = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** CSS 3D tilt: the card leans toward the pointer in perspective and a soft light follows the cursor. */
export default function Tilt({ children, className = "", radius = 24, max = 9 }) {
  const ref = useRef(null);
  const glare = useRef(null);
  const frame = useRef(0), pointer = useRef(null), release = useRef(0);
  useEffect(() => () => { cancelAnimationFrame(frame.current); clearTimeout(release.current); }, []);
  // The GPU layer (will-change) exists only while the pointer is over the card. A permanent layer on every card of a long list costs memory
  // and slows scrolling; and the tilt is applied at most once per frame instead of once per mouse event.
  const enter = () => { clearTimeout(release.current); if (ref.current && !calm()) ref.current.style.willChange = "transform"; };
  const apply = () => {
    frame.current = 0;
    const node = ref.current, event = pointer.current;
    if (!node || !event) return;
    const box = node.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    node.style.transition = "transform .12s ease-out";
    node.style.transform = `perspective(900px) rotateX(${((0.5 - y) * max * 2).toFixed(2)}deg) rotateY(${((x - 0.5) * max * 2).toFixed(2)}deg) scale3d(1.02,1.02,1.02)`;
    if (glare.current) {
      glare.current.style.opacity = "1";
      glare.current.style.background = `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255,255,255,.22), transparent 55%)`;
    }
  };
  const move = event => {
    if (!ref.current || calm()) return;
    pointer.current = { clientX: event.clientX, clientY: event.clientY };
    if (!frame.current) frame.current = requestAnimationFrame(apply);
  };
  const leave = () => {
    const node = ref.current;
    cancelAnimationFrame(frame.current); frame.current = 0; pointer.current = null;
    if (!node) return;
    node.style.transition = "transform .55s cubic-bezier(.22,1,.36,1)";
    node.style.transform = "";
    if (glare.current) glare.current.style.opacity = "0";
    release.current = setTimeout(() => { if (ref.current) ref.current.style.willChange = ""; }, 650); // after the settle animation
  };
  return <div ref={ref} onMouseEnter={enter} onMouseMove={move} onMouseLeave={leave} className={`relative ${className}`} style={{ transformStyle: "preserve-3d" }}>
    {children}
    <span ref={glare} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300" style={{ borderRadius: radius }} />
  </div>;
}
