"use client";
import { useCallback, useEffect, useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { CORD, rubber, stepSpring } from "./springs";
import { useTheme } from "./ThemeProvider";

/** A cord that hangs from the navbar. Pull it down and let go to switch between light and dark.
    A plain click (or Enter / Space) pulls the cord down by itself, lets go and switches the theme. */
const AUTO_PULL_TO = CORD.trigger + 16; // how far a click pulls the bead down (past the trigger point)
const AUTO_PULL_TIME = 0.2;               // seconds the automatic pull takes
const CLICK_SLOP = 4;                     // px the pointer may move and still count as a click

export default function PullCord() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  const bead = useRef(null);
  const rope = useRef(null);
  const state = useRef({ y: 0, vy: 0, x: 0, vx: 0, dragging: false, moved: false, downX: 0, downY: 0, startX: 0, startY: 0, raf: 0, last: 0, auto: null });
  const toggleRef = useRef(toggle);
  useEffect(() => { toggleRef.current = toggle; }, [toggle]);

  const paint = useCallback(() => {
    const s = state.current;
    const bx = 16 + s.x, by = CORD.rest + s.y;
    if (bead.current) bead.current.style.transform = `translate(${s.x}px, ${s.y}px)`;
    // the rope bows sideways a little while it swings
    if (rope.current) rope.current.setAttribute("d", `M16 0 Q ${16 + s.x * 0.15} ${by * 0.55} ${bx} ${by - 11}`);
  }, []);

  const loop = useCallback(time => {
    const s = state.current;
    const dt = Math.min(0.032, (time - (s.last || time)) / 1000 || 0.016);
    s.last = time;
    if (s.auto) {
      // automatic pull after a click: ease the bead down, then let go and switch the theme
      s.auto.t = Math.min(1, s.auto.t + dt / AUTO_PULL_TIME);
      const eased = 1 - Math.pow(1 - s.auto.t, 3);
      s.y = s.auto.from + (AUTO_PULL_TO - s.auto.from) * eased;
      s.vy = 0;
      if (s.auto.t >= 1) { s.auto = null; s.vy = 120; s.vx = 30; toggleRef.current(); }
    } else if (!s.dragging) {
      [s.y, s.vy] = stepSpring(s.y, s.vy, 0, CORD.stiffness, CORD.damping, dt);
    }
    [s.x, s.vx] = stepSpring(s.x, s.vx, 0, CORD.swayStiffness, CORD.swayDamping, dt);
    paint();
    const still = !s.dragging && !s.auto && Math.abs(s.y) < 0.05 && Math.abs(s.vy) < 0.5 && Math.abs(s.x) < 0.05 && Math.abs(s.vx) < 0.5;
    if (still) { s.y = s.vy = s.x = s.vx = 0; paint(); s.raf = 0; s.last = 0; return; }
    s.raf = requestAnimationFrame(loop);
  }, [paint]);

  const wake = useCallback(() => { if (!state.current.raf) state.current.raf = requestAnimationFrame(loop); }, [loop]);
  useEffect(() => { paint(); return () => cancelAnimationFrame(state.current.raf); }, [paint]);
  const autoPull = useCallback(() => {
    const s = state.current;
    if (s.auto) return;
    s.auto = { t: 0, from: Math.max(0, s.y) };
    s.vx = 22;
    wake();
  }, [wake]);

  const down = event => {
    const s = state.current;
    if (s.auto) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    s.moved = false; s.downX = event.clientX; s.downY = event.clientY;
    s.dragging = true; s.startX = event.clientX; s.startY = event.clientY - s.y; s.vy = 0;
    wake();
  };
  const move = event => {
    const s = state.current;
    if (!s.dragging) return;
    if (!s.moved && Math.hypot(event.clientX - s.downX, event.clientY - s.downY) > CLICK_SLOP) s.moved = true;
    s.y = rubber(event.clientY - s.startY);
    s.x = Math.max(-12, Math.min(12, (event.clientX - s.startX) * 0.35));
  };
  const up = () => {
    const s = state.current;
    if (!s.dragging) return;
    s.dragging = false;
    s.vy = 0;
    if (!s.moved) { autoPull(); return; } // a click, not a drag: pull the cord automatically
    if (s.y >= CORD.trigger) { s.vy = 120; toggle(); }
    wake();
  };
  const key = event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    autoPull();
  };

  return <div className="pointer-events-none absolute right-1 top-0 z-[60] h-0 w-8 max-[1279px]:right-[72px]" aria-hidden={false}>
    <svg width="32" height={CORD.rest + CORD.maxPull + 30} viewBox={`0 0 32 ${CORD.rest + CORD.maxPull + 30}`} className="absolute left-0 top-0 overflow-visible" aria-hidden="true">
      <path ref={rope} d={`M16 0 L16 ${CORD.rest - 11}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-pg-muted" />
    </svg>
    <button ref={bead} type="button" role="switch" aria-checked={dark} aria-label="Dark mode. Click or pull the cord, or press Enter, to switch theme"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
      style={{ top: CORD.rest - 11, touchAction: "none" }}
      className="pointer-events-auto absolute left-[5px] grid h-[22px] w-[22px] cursor-pointer place-items-center rounded-full bg-pg-secondary text-pg-night shadow-[0_4px_12px_rgba(59,167,242,.45)] outline-none transition-colors active:cursor-grabbing focus-visible:ring-4 focus-visible:ring-pg-secondary/40">
      {dark ? <Moon size={12} strokeWidth={2.6} /> : <Sun size={12} strokeWidth={2.6} />}
    </button>
  </div>;
}