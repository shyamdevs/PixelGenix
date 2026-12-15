"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import ServiceCard from "./ServiceCard";

// Services hung on a clothesline. The rope uses the same spring as ElasticDivider (a quadratic curve that a pointer flick
// pulls away and an elastic ease rings back), and every card hangs from it on a clothespin and a V-shaped hanger: the card
// rides the curve, tilts with its slope and swings on the pin a moment after the rope moves.
// On phones there is ONE rope with ONE card in the middle and the neighbours peeking in from both sides, like "Our team":
// it moves on by itself, with a swipe/drag, the arrows, the dots or a tap on a side card.
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const ROPE_Y = 26;      // rope height inside its SVG
const ROPE_H = 64;      // SVG height: room for the rope to bend up and down
const SAG = 9;          // resting droop of the rope in the middle
const MAX_AMP = 28;     // furthest a flick can pull the rope (px)
const HANG = 44;        // length of the hanger between the clothespin (rope) and the top of the card (px)
const GAP = 10;         // phone carousel: space between two cards (px)
const AUTO_MS = 3600;   // phone carousel: time between two automatic moves
const DRAG_MIN = 8;     // px a finger/pointer must move before it counts as a drag

// Where a card at x sits on the curve M0,y Q bx,y+2by W,y: t from x(t), then the offset and slope at t
function onRope(x, W, bx, by) {
  const A = W - 2 * bx; const B = 2 * bx; const px = clamp(x, 0, W);
  const t = clamp((2 * px) / (B + Math.sqrt(B * B + 4 * A * px)), 0, 1);
  const dy = 4 * (1 - 2 * t) * by; const dx = 2 * A * t + B;
  return { y: 4 * t * (1 - t) * by, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

function Pin() {
  return (
    <svg aria-hidden="true" width="14" height="30" viewBox="0 0 14 30" className="pointer-events-none absolute left-1/2 top-[-17px] z-20 -translate-x-1/2 drop-shadow-[0_2px_2px_rgba(0,0,0,.35)]">
      <rect x="1" y="0" width="12" height="30" rx="4" fill="#d9a066" />
      <rect x="6.4" y="5" width="1.2" height="25" fill="#9a6431" />
      <rect x="1" y="11" width="12" height="3" fill="#8a5a2b" opacity=".75" />
      <rect x="2.5" y="1.5" width="3" height="9" rx="1.5" fill="#fff" opacity=".28" />
    </svg>
  );
}

// The hanger: two thin wires from the clothespin down to the top corners of the card
function Hanger() {
  return (
    <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute left-0 top-0 z-10 w-full text-pg-primary" height={HANG} viewBox="0 0 100 40" preserveAspectRatio="none">
      <path d="M50 3 L9 40 M50 3 L91 40" fill="none" stroke="currentColor" strokeOpacity=".6" strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function RopeRow({ items, start, cols, carousel = false }) {
  const row = useRef(null);
  const svg = useRef(null);
  const rope = useRef([]);
  const cards = useRef([]);
  const api = useRef({ goTo: () => {}, goIndex: () => {} });
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = row.current; const view = el?.ownerDocument?.defaultView;
    if (!el || !view) return undefined;
    const n = items.length;
    const reduced = view.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const bend = { x: 0, y: SAG };
    const swing = items.map(() => ({ r: 0 }));
    const car = { pos: 0 };            // phone carousel: which card is in the middle (a float while it slides)
    const timelines = []; let swingTls = []; let carTween = null;
    let W = 0; let step = 0; let cx = []; let flickTl = null; let prev = null; let entered = false;
    let target = 0; let paused = false; let drag = null; let suppressClick = false;
    const mod = v => ((v % n) + n) % n;
    const wrapD = v => mod(v + n / 2) - n / 2;   // distance from the middle card, wrapped into [-n/2, n/2)

    const draw = () => {
      const d = `M0,${ROPE_Y} Q${bend.x.toFixed(1)},${(ROPE_Y + bend.y * 2).toFixed(1)} ${W},${ROPE_Y}`;
      rope.current.forEach(p => p?.setAttribute("d", d));
      cards.current.forEach((card, i) => {
        if (!card) return;
        const dist = carousel ? wrapD(i - car.pos) : 0;
        const slide = carousel ? dist * step : 0;
        const x = carousel ? W / 2 + slide : cx[i];
        const hit = onRope(x, W, bend.x, bend.y); const base = onRope(x, W, W / 2, SAG);
        const tilt = (hit.angle - base.angle) * 1.25 + swing[i].r;
        let transform = `translate3d(${slide.toFixed(1)}px,${hit.y.toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg)`;
        if (carousel) {
          const a = Math.abs(dist);
          const opacity = a <= 1 ? 1 - 0.42 * a : clamp(0.58 - (a - 1) * 1.1, 0, 0.58);
          transform += ` scale(${(1 - 0.08 * Math.min(a, 1)).toFixed(3)})`;
          card.style.opacity = opacity.toFixed(2);
          card.style.visibility = opacity < 0.03 ? "hidden" : "visible";
          card.style.zIndex = String(10 - Math.round(Math.min(a, 5)));
        }
        card.style.transform = transform;
      });
    };
    const measure = () => {
      W = el.clientWidth;
      svg.current?.setAttribute("viewBox", `0 0 ${W} ${ROPE_H}`);
      bend.x = W / 2; bend.y = SAG;
      if (carousel) step = (cards.current[0]?.offsetWidth || 0) + GAP;
      else cx = cards.current.map(card => (card ? card.offsetLeft + card.offsetWidth / 2 : 0));
      draw();
    };

    // hanging things swing about their pin: nearest to `x` first, so a wave runs along the line
    const impulse = (kick, x = W / 2) => {
      if (reduced) return;
      swingTls.forEach(tl => tl.kill()); swingTls = [];
      swing.forEach((s, i) => {
        const here = carousel ? W / 2 + wrapD(i - car.pos) * step : cx[i];
        const delay = (Math.abs(here - x) / Math.max(W, 1)) * 0.35;
        swingTls.push(gsap.timeline({ delay, onUpdate: draw })
          .to(s, { r: kick, duration: 0.16, ease: "sine.out" })
          .to(s, { r: 0, duration: 2.6, ease: "elastic.out(1, 0.2)" }));
      });
    };
    // rope: away fast, then an elastic ease rings it back to its droop (same shape as ElasticDivider)
    const flick = (x, amp) => {
      flickTl?.kill();
      flickTl = gsap.timeline({ onUpdate: draw });
      flickTl.to(bend, { x: clamp(x, W * 0.14, W * 0.86), y: SAG + (reduced ? amp * 0.4 : amp), duration: 0.1, ease: "sine.out" })
        .to(bend, { y: SAG, duration: reduced ? 0.6 : 3, ease: reduced ? "expo.out" : "elastic.out(1, 0.14)" }, ">")
        .to(bend, { x: W / 2, duration: 1.6, ease: "power2.inOut" }, "<");
      impulse(-clamp(Math.abs(amp) * 0.5, 2, 13) * Math.sign(amp || 1), x);
    };

    // phone carousel: slide to card `target`
    const slideTo = (next, quick = false) => {
      target = next; setActive(mod(Math.round(next)));
      carTween?.kill();
      carTween = gsap.to(car, { pos: target, duration: reduced || quick ? 0.35 : 0.85, ease: "power3.out", onUpdate: draw });
    };
    const goTo = delta => {
      if (!carousel || n < 2) return;
      slideTo(Math.round(target) + delta);
      impulse(-Math.sign(delta) * 7);       // the clothes swing the other way, like they would on a real line
    };
    api.current = { goTo, goIndex: i => goTo(Math.round(wrapD(i - Math.round(target)))) };

    const press = event => {
      if (carousel && n > 1 && (event.pointerType !== "mouse" || event.button === 0)) {
        carTween?.kill(); suppressClick = false;
        drag = { x: event.clientX, pos: car.pos, moved: false, lastX: event.clientX, lastT: event.timeStamp, v: 0 };
      }
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left; const y = event.clientY - rect.top;
      if (Math.abs(y - (ROPE_Y + onRope(x, W, bend.x, bend.y).y)) < 22) flick(x, MAX_AMP * 0.6);   // tap near the rope
    };
    const move = event => {
      if (drag) {
        const dx = event.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) >= DRAG_MIN) { drag.moved = true; try { el.setPointerCapture?.(event.pointerId); } catch { /* ignore */ } }
        if (drag.moved) {
          const dt = Math.max(event.timeStamp - drag.lastT, 1);
          drag.v = (event.clientX - drag.lastX) / dt; drag.lastX = event.clientX; drag.lastT = event.timeStamp;
          car.pos = drag.pos - dx / Math.max(step, 1);
          draw(); prev = null;
          return;
        }
      }
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left; const y = event.clientY - rect.top; const t = event.timeStamp / 1000;
      if (prev) {
        const speed = Math.hypot(x - prev.x, y - prev.y) / Math.max(t - prev.t, 0.004);
        // did the pointer cross the rope itself (its height at this x for the current bend)?
        const here = ROPE_Y + onRope(x, W, bend.x, bend.y).y;
        const crossed = (prev.y - here) * (y - here) < 0 && Math.abs(y - here) < 40;
        if (crossed) flick(x, clamp(speed * 0.014, 4, MAX_AMP) * (y > prev.y ? 1 : -1));
      }
      prev = { x, y, t };
    };
    const release = event => {
      const state = drag; drag = null;
      if (!state?.moved) return;
      try { el.releasePointerCapture?.(event.pointerId); } catch { /* not captured */ }
      suppressClick = true;
      const next = event.type === "pointercancel" ? Math.round(state.pos) : Math.round(car.pos - clamp(state.v, -1.4, 1.4) * 0.4);
      const delta = next - Math.round(target);
      slideTo(next);
      if (delta) impulse(-Math.sign(delta) * 7);
    };
    const leave = () => { prev = null; paused = false; };
    const enter = () => { paused = true; };
    const click = event => {
      if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; return; }
      if (!carousel) return;
      const hit = cards.current.findIndex(card => card?.contains(event.target));
      if (hit < 0) return;
      const dist = Math.round(wrapD(hit - car.pos));
      if (dist !== 0) { event.preventDefault(); event.stopPropagation(); goTo(dist); }   // a tap on a side card brings it to the middle
    };

    // phone carousel: moves on by itself; waits while it is touched / hovered / dragged and while the tab is hidden
    let timer;
    if (carousel && n > 1 && !reduced) timer = view.setInterval(() => { if (!paused && !drag && !view.document.hidden) goTo(1); }, AUTO_MS);

    // cards drop onto the line once, when the row scrolls into view (fade too, except on the phone where the carousel owns opacity)
    let observer;
    if (!reduced && "IntersectionObserver" in view) {
      if (!carousel) cards.current.forEach(card => { if (card) card.style.opacity = "0"; });
      observer = new view.IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || entered) return;
        entered = true; observer.disconnect();
        swing.forEach((s, i) => {
          s.r = i % 2 ? 16 : -16;
          timelines.push(gsap.to(s, { r: 0, duration: 2.2, delay: 0.1 + i * (carousel ? 0.05 : 0.09), ease: "elastic.out(1, 0.25)", onUpdate: draw }));
          if (!carousel && cards.current[i]) timelines.push(gsap.to(cards.current[i], { opacity: 1, duration: 0.5, delay: 0.1 + i * 0.09 }));
        });
        draw();
      }, { threshold: 0.2 });
      observer.observe(el);
    }

    const resize = new view.ResizeObserver(() => { flickTl?.kill(); swingTls.forEach(tl => tl.kill()); swing.forEach(s => { if (entered || reduced) s.r = 0; }); measure(); });
    resize.observe(el); measure();
    el.addEventListener("pointerdown", press); el.addEventListener("pointermove", move); el.addEventListener("pointerup", release); el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", leave); el.addEventListener("pointerenter", enter); el.addEventListener("click", click, true);
    el.addEventListener("focusin", enter); el.addEventListener("focusout", leave);
    return () => {
      view.clearInterval(timer); carTween?.kill(); flickTl?.kill(); swingTls.forEach(tl => tl.kill()); timelines.forEach(tl => tl.kill()); observer?.disconnect(); resize.disconnect();
      cards.current.forEach(card => { if (card) { card.style.opacity = ""; card.style.transform = ""; card.style.visibility = ""; card.style.zIndex = ""; } });
      el.removeEventListener("pointerdown", press); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", release); el.removeEventListener("pointercancel", release);
      el.removeEventListener("pointerleave", leave); el.removeEventListener("pointerenter", enter); el.removeEventListener("click", click, true);
      el.removeEventListener("focusin", enter); el.removeEventListener("focusout", leave);
    };
  }, [items.length, cols, carousel]); // eslint-disable-line react-hooks/exhaustive-deps

  const fade = "linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent)";
  return (
    <div>
      <div ref={row} className="relative select-none" style={{ touchAction: "pan-y", overflowX: carousel ? "clip" : undefined }} aria-roledescription={carousel ? "carousel" : undefined} aria-label={carousel ? "Digital marketing services" : undefined}>
        {/* the rope: soft shadow, rope body, a dashed twist and a knob at each end */}
        <svg ref={svg} aria-hidden="true" focusable="false" className="pointer-events-none absolute left-0 top-0 z-0 w-full overflow-visible text-pg-primary" height={ROPE_H} viewBox={`0 0 1000 ${ROPE_H}`} preserveAspectRatio="none">
          <path ref={node => { rope.current[0] = node; }} fill="none" stroke="rgba(0,0,0,.14)" strokeWidth="5" strokeLinecap="round" transform="translate(0,7)" style={{ filter: "blur(3px)" }} />
          <path ref={node => { rope.current[1] = node; }} fill="none" stroke="currentColor" strokeOpacity=".62" strokeWidth="3" strokeLinecap="round" />
          <path ref={node => { rope.current[2] = node; }} fill="none" stroke="#fff" strokeOpacity=".38" strokeWidth="1.2" strokeDasharray="2 5" strokeLinecap="round" />
        </svg>
        <span aria-hidden="true" className={`pointer-events-none absolute z-10 h-4 w-4 rounded-full border-2 border-pg-primary/60 bg-pg-bg-soft ${carousel ? "left-0" : "-left-1"}`} style={{ top: ROPE_Y - 8 }} />
        <span aria-hidden="true" className={`pointer-events-none absolute z-10 h-4 w-4 rounded-full border-2 border-pg-primary/60 bg-pg-bg-soft ${carousel ? "right-0" : "-right-1"}`} style={{ top: ROPE_Y - 8 }} />
        <div
          className={`relative z-10 grid ${carousel ? "" : "gap-x-5 gap-y-6"}`}
          style={carousel
            ? { gridTemplateColumns: "minmax(0, 1fr)", paddingTop: ROPE_Y, paddingBottom: 40, WebkitMaskImage: fade, maskImage: fade }
            : { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, paddingTop: ROPE_Y }}>
          {items.map((service, i) => (
            <div
              key={service.id || service.title}
              ref={node => { cards.current[i] = node; }}
              className="relative h-full will-change-transform"
              style={{ transformOrigin: "50% 0", paddingTop: HANG, ...(carousel ? { gridArea: "1 / 1", justifySelf: "center", width: "min(64%, 320px)" } : {}) }}>
              <Pin />
              <Hanger />
              <ServiceCard service={service} index={start + i} />
            </div>
          ))}
        </div>
      </div>
      {carousel && items.length > 1 && (
        <div className="mt-1 flex items-center justify-center gap-3">
          <button type="button" aria-label="Previous service" onClick={() => api.current.goTo(-1)} className="grid h-9 w-9 place-items-center rounded-full border border-pg-primary/20 bg-white text-pg-primary shadow-sm transition active:scale-95"><ChevronLeft size={18} /></button>
          <div className="flex items-center gap-1.5">
            {items.map((service, i) => <button key={service.id || service.title} type="button" aria-label={`Show ${service.title}`} aria-current={i === active} onClick={() => api.current.goIndex(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-5 bg-pg-primary" : "w-1.5 bg-pg-primary/25"}`} />)}
          </div>
          <button type="button" aria-label="Next service" onClick={() => api.current.goTo(1)} className="grid h-9 w-9 place-items-center rounded-full border border-pg-primary/20 bg-white text-pg-primary shadow-sm transition active:scale-95"><ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  );
}

export default function ServicesClothesline({ items }) {
  const box = useRef(null);
  const [cols, setCols] = useState(4);

  useEffect(() => {
    const el = box.current; const view = el?.ownerDocument?.defaultView;
    if (!el || !view) return undefined;
    // 4 per rope on desktop, 2 on tablets, and on phones ONE service at a time in a carousel
    const pick = () => setCols(el.clientWidth >= 1000 ? 4 : el.clientWidth >= 560 ? 2 : 1);
    const resize = new view.ResizeObserver(pick); resize.observe(el); pick();
    return () => resize.disconnect();
  }, []);

  const carousel = cols === 1;
  const rows = [];
  if (carousel) rows.push(items);
  else for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));

  return (
    <div ref={box}>
      <p className="mb-4 text-center text-[11px] font-semibold text-pg-muted">{carousel ? "Swipe the cards or tap the line — it swings." : "Sweep your cursor across the line — it swings back."}</p>
      <div className="flex flex-col gap-14">
        {rows.map((rowItems, r) => <RopeRow key={`${cols}-${r}`} items={rowItems} start={r * cols} cols={cols} carousel={carousel} />)}
      </div>
    </div>
  );
}