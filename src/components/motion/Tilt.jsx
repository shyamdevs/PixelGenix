"use client";
import { useRef } from "react";

const calm = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** CSS 3D tilt: the card leans toward the pointer in perspective and a soft light follows the cursor. */
export default function Tilt({ children, className = "", radius = 24, max = 9 }) {
  const ref = useRef(null);
  const glare = useRef(null);
  const move = event => {
    const node = ref.current;
    if (!node || calm()) return;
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
  const leave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.transition = "transform .55s cubic-bezier(.22,1,.36,1)";
    node.style.transform = "";
    if (glare.current) glare.current.style.opacity = "0";
  };
  return <div ref={ref} onMouseMove={move} onMouseLeave={leave} className={`relative ${className}`} style={{ transformStyle: "preserve-3d", willChange: "transform" }}>
    {children}
    <span ref={glare} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300" style={{ borderRadius: radius }} />
  </div>;
}
