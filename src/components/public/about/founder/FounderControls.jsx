"use client";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import FounderWord from "./FounderWord";

const pad = (n) => String(n).padStart(2, "0");
const ring =
  "grid size-10 place-items-center rounded-full border border-white/45 text-white transition hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

/** The incoming founder's big word, flashed in front of the old scene while the new scene wipes over it. */
export function Flash({ f }) {
  const word = String(f.backText || "").trim();
  return word ? (
    <div aria-hidden="true" className="fd-flash">
      <FounderWord text={word} color={f.backTextColor} alpha={1} />
    </div>
  ) : null;
}

/** Counter, one swatch dot per founder (in the founder's word colour), previous / pause / next. */
export function Controls({
  people,
  active,
  seconds,
  stopped,
  onStop,
  go,
  onPick,
}) {
  const word = String(people[active].backText || "").trim();
  return (
    <div className="absolute right-5 top-5 z-[5] flex flex-col items-end gap-3 sm:bottom-12 sm:right-8 sm:top-auto">
      <p
        aria-hidden="true"
        className="flex items-baseline gap-3 font-serif italic text-white"
      >
        <span key={active} className="fd-num text-[34px] leading-none">
          {pad(active + 1)}
        </span>
        <span className="h-px w-10 self-center bg-white/70" />
        <span className="text-[17px] text-white/80">{pad(people.length)}</span>
        <span className="font-mono text-[11px] not-italic uppercase tracking-[2px] text-white/75 max-sm:hidden">
          {word}
        </span>
      </p>
      <div className="flex items-center gap-3.5">
        {people.map((f, i) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onPick(i)}
            aria-label={`Show ${f.name}`}
            aria-current={i === active}
            className="size-4 rounded-full shadow-[inset_0_-3px_5px_rgba(0,0,0,.45),inset_0_2px_3px_rgba(255,255,255,.5)] outline outline-1 outline-offset-4 outline-transparent transition aria-[current=true]:outline-white"
            style={{ background: f.backTextColor || "#ffffff" }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous founder"
          className={ring}
        >
          <ChevronLeft size={18} strokeWidth={1.6} />
        </button>
        {seconds > 0 && (
          <button
            type="button"
            onClick={onStop}
            aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
            className={ring}
          >
            {stopped ? (
              <Play size={15} strokeWidth={1.8} />
            ) : (
              <Pause size={15} strokeWidth={1.8} />
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next founder"
          className={ring}
        >
          <ChevronRight size={18} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}

/** The round "DRAG" cursor that trails the pointer over the section (mouse only). */
export function DragCursor({ boxRef }) {
  const dot = useRef(null);
  useEffect(() => {
    const box = boxRef.current,
      el = dot.current;
    if (!box || !el || window.matchMedia("(pointer: coarse)").matches)
      return undefined;
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      raf = 0;
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = Math.hypot(tx - x, ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      const r = box.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      el.style.opacity = e.target.closest("button,a") ? 0 : 1;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const leave = () => {
      el.style.opacity = 0;
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [boxRef]);
  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-[6] -ml-8 -mt-8 grid size-16 place-items-center rounded-full border border-white/80 font-mono text-[9px] font-bold tracking-[.16em] text-white opacity-0 transition-opacity duration-300 max-sm:hidden"
    >
      {/* DRAG */}
    </div>
  );
}
