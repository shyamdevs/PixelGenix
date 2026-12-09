"use client";
import { useEffect, useRef, useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Heart, MessageCircle, Repeat2, Send } from "lucide-react";
import { teamOf } from "./aboutConfig";
import Face from "./TeamFace";
import TeamDetail from "./TeamDetail";

const EASE = "cubic-bezier(.22,1,.36,1)";
const LOGO = "/pixelgenix-mark.png"; // the round PixelGenix logo shown as the profile picture on the card
const HEAD_H = 76; // px: header of the card (logo + name + role)
const FOOT_H = 136; // px: footer of the card (icons + description)
const SHOW_ACTIONS = true; // false = hide the heart / comment / share icon row under the photo
const DRAG_FLIP = 50; // px: swipe further than this and the photos move on
const CARD_W = "min(78vw, 420px)"; // width of the card (the photo window is a square of the same size)

const CSS = `@keyframes tmSwap{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}.tm-swap{animation:tmSwap .55s cubic-bezier(.22,1,.36,1) both}@media (prefers-reduced-motion:reduce){.tm-swap{animation:none}}`;

/** Where a photo sits for its distance `d` from the card: 0 = in the card, ±1 = small and faint beside the card, ±2 or more = hidden. */
const placeOf = d => {
  const a = Math.abs(d), sign = Math.sign(d);
  const scale = a === 0 ? 1 : a === 1 ? 0.62 : 0.45;
  const shift = a === 0 ? 0 : a === 1 ? 1 : 1.8;
  return {
    transform: `translateX(calc(${sign * shift} * (var(--w) * .8 + 16px))) scale(${scale})`,
    opacity: a === 0 ? 1 : a === 1 ? 0.55 : 0,
    zIndex: 5 - Math.min(a, 4),
  };
};

/**
 * Our team, like the reference video: ONE fixed card (PixelGenix logo, the member's name and role, the photo window, and the member's
 * description under it). The photos slide through the card's window one after another; the photo before and after wait beside the
 * card, small and faint. The name, role and description change with the photo.
 * It moves on by itself (see `autoplay`), and also with the arrows, a swipe/drag or a click on a side photo.
 * A click on the photo in the card opens that member (TeamDetail): big photo, name, role, description and the whole team as a list.
 * The people come from the "Team members" tab of the admin page.
 */
export default function TeamExpand({ eyebrow = "OUR TEAM", title = "The people behind the work", emptyText = "Add people in the “Team members” tab of this page and they will show here.", autoplay = 2, team: given, pageContent, content, editing = false }) {
  const team = teamOf(given || (pageContent || content)?.team);
  const n = team.length;
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(null);
  const [paused, setPaused] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const box = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const lastD = useRef({});
  const active = n ? index % n : 0;
  const seconds = Math.max(0, Number(autoplay) || 0);

  const go = step => setIndex(current => (((current % n) + step + n) % n));

  // Bring the opened member to the top of the screen (always on phones, so the photo is the first thing seen).
  useEffect(() => {
    if (editing || !box.current) return;
    const top = box.current.getBoundingClientRect().top;
    if (top < 0 || (open !== null && window.innerWidth < 1024)) box.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [open, editing]);

  // Automatic slider: next member every few seconds. It waits while a member is open, while the pointer or keyboard is on it, while it is dragged, and while the tab is hidden.
  useEffect(() => {
    if (editing || open !== null || n < 2 || !seconds || paused || dragging) return undefined;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => { if (!document.hidden) setIndex(current => (current + 1) % n); }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [editing, open, n, seconds, paused, dragging, index]);

  // Remember where each photo was, so a photo that wraps round from one end to the other can jump there instead of flying across.
  useEffect(() => {
    const half = Math.floor((n - 1) / 2);
    const next = {};
    for (let i = 0; i < n; i += 1) next[i] = ((i - active + half) % n + n) % n - half;
    lastD.current = next;
  }, [active, n]);

  if (!n) return editing ? <div className="bg-pg-bg-soft px-4 py-16 text-center text-sm text-pg-muted">{emptyText}</div> : null;

  const half = Math.floor((n - 1) / 2);
  const member = team[active];
  const memberId = member.id || active;
  const toggle = (setter, id) => setter(current => ({ ...current, [id]: !current[id] }));
  const closeDetail = () => { if (open !== null) setIndex(open); setOpen(null); };
  const endDrag = event => {
    const state = drag.current;
    drag.current = null;
    if (!state) return;
    try { event.currentTarget.releasePointerCapture?.(event.pointerId); } catch { /* not captured */ }
    if (!state.moved) return;
    suppressClick.current = true;
    const moved = dragX;
    setDragging(false); setDragX(0);
    if (event.type !== "pointercancel") { if (moved < -DRAG_FLIP) go(1); else if (moved > DRAG_FLIP) go(-1); }
  };

  return <div className="bg-pg-bg-soft"><section ref={box} data-no-motion aria-label="Our team" aria-roledescription="carousel" className="mx-auto max-w-6xl scroll-mt-20 overflow-hidden px-4 py-20 sm:px-8"
    onKeyDown={event => { if (open === null && n > 1 && event.key === "ArrowRight") go(1); else if (open === null && n > 1 && event.key === "ArrowLeft") go(-1); }}>
    <style>{CSS}</style>
    <p className="font-mono text-[11px] font-bold tracking-[2px] text-pg-secondary-ink">{eyebrow}</p>
    <h2 className="mt-3 font-display text-[clamp(26px,4vw,44px)] font-extrabold tracking-[-1px] text-pg-primary">{title}</h2>
    {open !== null && team[open]
      ? <div className="mt-10"><TeamDetail team={team} index={open} onSelect={setOpen} onClose={closeDetail} /></div>
      : <>
        <div
          className={`relative mt-10 select-none touch-pan-y ${n > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""}`}
          style={{ "--w": CARD_W, height: `calc(var(--w) + ${HEAD_H + FOOT_H}px)`, WebkitMaskImage: "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)", maskImage: "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)" }}
          onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
          onPointerDown={event => {
            if (n < 2 || (event.pointerType === "mouse" && event.button !== 0)) return;
            suppressClick.current = false;
            drag.current = { x: event.clientX, moved: false };
          }}
          onPointerMove={event => {
            const state = drag.current;
            if (!state) return;
            const dx = event.clientX - state.x;
            if (!state.moved) {
              if (Math.abs(dx) < 8) return;
              state.moved = true; setDragging(true);
              try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* ignore */ }
            }
            setDragX(Math.max(-160, Math.min(160, dx)));
          }}
          onPointerUp={endDrag} onPointerCancel={endDrag}
          onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>

          {/* the one card: it never moves */}
          <span aria-hidden="true" className="absolute inset-y-0 left-1/2 z-0 rounded-[28px] bg-white ring-1 ring-pg-primary/10" style={{ width: "var(--w)", marginLeft: "calc(var(--w) / -2)" }} />

          {/* header: logo stays, name and role change with the photo */}
          <div className="absolute left-1/2 top-0 z-10 flex items-center gap-3 px-5" style={{ width: "var(--w)", marginLeft: "calc(var(--w) / -2)", height: HEAD_H }}>
            <img src={LOGO} alt="PixelGenix" width="44" height="44" draggable={false} className="size-11 shrink-0 rounded-full object-cover ring-1 ring-pg-primary/10" />
            <div key={`h-${memberId}`} className="tm-swap min-w-0 text-pg-primary">
              <p className="truncate font-display text-[17px] font-extrabold leading-tight">{member.name}</p>
              {member.role && <p className="truncate text-[13px] leading-tight text-pg-muted">{member.role}</p>}
            </div>
          </div>

          {/* the photos slide through the window of the card; the ones before and after wait beside it */}
          <div className="absolute inset-x-0 z-[5]" style={{ top: HEAD_H, height: "var(--w)", transform: `translateX(${dragging ? dragX * 0.6 : 0}px)`, transition: dragging ? "none" : `transform 600ms ${EASE}` }}>
            {team.map((entry, i) => {
              const d = ((i - active + half) % n + n) % n - half;
              const before = lastD.current[i];
              const wrapped = before !== undefined && Math.abs(d - before) >= 2;
              return <div key={entry.id || i} aria-hidden="true" className="absolute left-1/2 top-0 overflow-hidden bg-pg-night" style={{
                width: "var(--w)", height: "var(--w)", marginLeft: "calc(var(--w) / -2)", willChange: "transform, opacity", borderRadius: d === 0 ? 0 : 26,
                transition: wrapped ? "opacity 500ms ease" : `transform 700ms ${EASE}, opacity 500ms ease, border-radius 500ms ease`,
                pointerEvents: Math.abs(d) === 1 ? "auto" : "none", ...placeOf(d),
              }}>
                <Face member={entry} />
                {/* a click on a side photo brings it into the card */}
                {Math.abs(d) === 1 && <button type="button" tabIndex={-1} onClick={() => go(d)} className="absolute inset-0" />}
              </div>;
            })}
          </div>

          {/* controls on the photo window: click = open the member, arrows, dots */}
          <div className="pointer-events-none absolute left-1/2 z-[8]" style={{ top: HEAD_H, width: "var(--w)", height: "var(--w)", marginLeft: "calc(var(--w) / -2)" }}>
            <button type="button" onClick={() => setOpen(active)} aria-label={`${member.name}${member.role ? `, ${member.role}` : ""}. Open`} className="pointer-events-auto absolute inset-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-pg-secondary/60" />
            {n > 1 && <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous member" className="pointer-events-auto absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55"><ChevronLeft size={18} /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next member" className="pointer-events-auto absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55"><ChevronRight size={18} /></button>
              {n <= 12 && <span aria-hidden="true" className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/30 px-2 py-1.5 backdrop-blur-sm">
                {team.map((_, dot) => <span key={dot} className="size-1.5 rounded-full bg-white transition-opacity duration-300" style={{ opacity: dot === active ? 1 : 0.4 }} />)}
              </span>}
            </>}
          </div>

          {/* footer: icons, and the member's description */}
          <div className="absolute left-1/2 z-10 px-5 pt-3 text-pg-primary" style={{ top: `calc(var(--w) + ${HEAD_H}px)`, width: "var(--w)", marginLeft: "calc(var(--w) / -2)", height: FOOT_H }}>
            {SHOW_ACTIONS && <div className="flex items-center gap-4">
              <button type="button" onClick={() => toggle(setLiked, memberId)} aria-pressed={Boolean(liked[memberId])} aria-label="Like" className="transition-transform duration-200 hover:scale-110"><Heart size={24} strokeWidth={1.6} fill={liked[memberId] ? "#ff4d5e" : "none"} color={liked[memberId] ? "#ff4d5e" : "currentColor"} /></button>
              <MessageCircle aria-hidden="true" size={24} strokeWidth={1.6} />
              <Repeat2 aria-hidden="true" size={24} strokeWidth={1.6} />
              <Send aria-hidden="true" size={22} strokeWidth={1.6} />
              <button type="button" onClick={() => toggle(setSaved, memberId)} aria-pressed={Boolean(saved[memberId])} aria-label="Save" className="ml-auto transition-transform duration-200 hover:scale-110"><Bookmark size={24} strokeWidth={1.6} fill={saved[memberId] ? "currentColor" : "none"} /></button>
            </div>}
            {member.bio && <p key={`b-${memberId}`} className={`tm-swap line-clamp-3 text-[14px] leading-[1.5] ${SHOW_ACTIONS ? "mt-2.5" : "mt-1"}`}><span className="font-extrabold">{member.name}</span> <span className="text-pg-primary/85">{member.bio}</span></p>}
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-pg-muted">Click the photo to know more</p>
      </>}
  </section></div>;
}