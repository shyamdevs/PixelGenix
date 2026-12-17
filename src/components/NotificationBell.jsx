"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, BookOpen, GraduationCap } from "lucide-react";
import { request } from "../api";
import "./notificationBell.css";

// "Pull to Refresh" (DesignBookmark) in React: drag the list down, a drop stretches out of the handle, pops past the threshold and spins.
const TH = 88, HOLD = 64, REST_Y = 5, REST_S = 0.25, HOLD_MS = 1000;
const spring = (x, k, c) => ({ x, v: 0, t: x, k, c });
const step = (s, dt) => { s.v += (-s.k * (s.x - s.t) - s.c * s.v) * dt; s.x += s.v * dt; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// half speed at first so the threshold is easy to reach, then real resistance
const rubber = d => { d = Math.max(0, d); return d <= 180 ? d * 0.55 : 99 + 60 * (1 - 1 / (((d - 180) * 0.55) / 60 + 1)); };

const ago = date => {
  const s = (Date.now() - new Date(date).getTime()) / 1000;
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
  return new Date(date).toLocaleDateString("en-IN");
};
const avatarOf = id => ([...String(id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 12) + 1;

function Inbox({ list, seen, fresh, onRefresh }) {
  const body = useRef(null), scroller = useRef(null), drop = useRef(null), spin = useRef(null), status = useRef(null);
  const refresh = useRef(onRefresh);
  refresh.current = onRefresh;

  useEffect(() => {
    const bodyEl = body.current, box = scroller.current, dropEl = drop.current, spinEl = spin.current, label = status.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tune = (s, k, c) => { s.k = k; s.c = reduce ? 2 * Math.sqrt(k) : c; };
    const P = spring(0, 260, 18), D = spring(REST_Y, 380, 20), DS = spring(REST_S, 420, 18), SP = spring(0, 400, 26);
    let mode = "idle", drag = null, armed = false, alive = true, raf = 0, last = performance.now();
    const say = text => { if (label.textContent !== text) label.textContent = text; };
    say("Pull to refresh");

    const doRefresh = () => {
      mode = "loading"; tune(P, 260, 18); P.t = HOLD; say("Updating…");
      Promise.all([Promise.resolve(refresh.current()).catch(() => {}), new Promise(r => setTimeout(r, HOLD_MS))]).then(() => {
        if (!alive) return;
        mode = "settling"; P.t = 0; say("Updated just now");
        setTimeout(() => { mode = "idle"; }, 600);
      });
    };

    const begin = y => { if (mode === "idle" && box.scrollTop <= 0) drag = { y0: y, on: false }; };
    const move = (y, ev) => {
      if (!drag) return;
      const dy = y - drag.y0;
      if (!drag.on) {
        if (dy < -6) { drag = null; return; }                       // user is scrolling the list up instead
        if (dy < 6 || box.scrollTop > 0) return;
        drag.on = true; drag.y0 = y; mode = "pulling"; armed = false; tune(P, 900, 50); bodyEl.classList.add("dragging");
        return;
      }
      if (ev.cancelable) ev.preventDefault();
      P.t = rubber(y - drag.y0);
      const over = P.t >= TH;
      if (over && !armed) { armed = true; DS.v += 4; say("Release to refresh"); }
      if (!over && armed) { armed = false; say("Pull to refresh"); }
    };
    const finish = () => {
      if (!drag) return;
      const was = drag.on; drag = null; bodyEl.classList.remove("dragging");
      if (!was) return;
      if (P.t >= TH) doRefresh(); else { mode = "idle"; tune(P, 260, 18); P.t = 0; say("Pull to refresh"); }
    };

    const onTouchStart = e => begin(e.touches[0].clientY);
    const onTouchMove = e => move(e.touches[0].clientY, e);
    const onMouseDown = e => { if (e.button === 0 && e.clientX < box.getBoundingClientRect().left + box.clientWidth) begin(e.clientY); };
    const onMouseMove = e => move(e.clientY, e);
    bodyEl.addEventListener("touchstart", onTouchStart, { passive: true });
    bodyEl.addEventListener("touchmove", onTouchMove, { passive: false });
    bodyEl.addEventListener("touchend", finish); bodyEl.addEventListener("touchcancel", finish);
    bodyEl.addEventListener("mousedown", onMouseDown);
    addEventListener("mousemove", onMouseMove); addEventListener("mouseup", finish);

    const frame = now => {
      const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
      const p = clamp(P.x / TH, 0, 1);
      if (mode === "pulling") { D.t = Math.max(REST_Y, P.x * 0.5); DS.t = REST_S + (1 - REST_S) * p; SP.t = 0; }
      else if (mode === "loading") { D.t = HOLD / 2; DS.t = 1; SP.t = 1; }
      else { D.t = REST_Y; DS.t = REST_S; SP.t = 0; }
      for (let i = 0; i < 4; i++) { step(P, dt / 4); step(D, dt / 4); step(DS, dt / 4); step(SP, dt / 4); }
      box.style.transform = P.x > 0.05 || Math.abs(P.v) > 0.5 ? `translateY(${P.x}px)` : "";
      const st = 1 + clamp(Math.abs(D.v) / 1600, 0, 0.35);   // the drop stretches while it is pulled fast
      dropEl.style.transform = `translateY(${D.x - 16}px) scale(${DS.x / st},${DS.x * st})`;
      spinEl.style.transform = `translateY(${D.x - 16}px) scale(${0.6 + 0.4 * SP.x})`;
      dropEl.style.opacity = (1 - clamp(SP.x, 0, 1)).toFixed(3);
      spinEl.style.opacity = clamp(SP.x, 0, 1);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      alive = false; cancelAnimationFrame(raf);
      bodyEl.removeEventListener("touchstart", onTouchStart); bodyEl.removeEventListener("touchmove", onTouchMove);
      bodyEl.removeEventListener("touchend", finish); bodyEl.removeEventListener("touchcancel", finish);
      bodyEl.removeEventListener("mousedown", onMouseDown);
      removeEventListener("mousemove", onMouseMove); removeEventListener("mouseup", finish);
    };
  }, []);

  return <>
    <div className="nb-head"><h3>Notifications</h3><small ref={status} /></div>
    <div className="nb-body" ref={body} role="region" aria-label="Notifications, drag down to refresh">
      <div className="nb-goo"><div className="nb-handle" /><div className="nb-drop" ref={drop} /></div>
      <div className="nb-spin" ref={spin}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 4a8 8 0 0 1 8 8" /></svg></div>
      <div className="nb-scroll" ref={scroller}>
        {!list.length && <p className="nb-empty">No notifications yet.</p>}
        {list.map(n => {
          const unread = new Date(n.date).getTime() > seen, Icon = n.title === "New course" ? BookOpen : GraduationCap;
          return <div key={n.id} className={`nb-row ${fresh.has(n.id) ? "new" : ""}`}>
            <div className="nb-av" data-av={avatarOf(n.id)} aria-hidden="true"><Icon size={17} strokeWidth={2.2} /></div>
            <div className="nb-tx"><b>{n.title}</b><span title={n.body}>{n.body}</span></div>
            <time dateTime={n.date}>{ago(n.date)}</time>
            {unread && <span className="nb-dot" aria-label="Unread" />}
          </div>;
        })}
      </div>
    </div>
  </>;
}

/** Bell beside the profile icon. Checks for new classes every minute (or pull the list down to refresh); "read" is remembered per account. */
export default function NotificationBell({ student, className }) {
  const [list, setList] = useState([]);
  const [fresh, setFresh] = useState(() => new Set());
  const [seen, setSeen] = useState(0);
  const [open, setOpen] = useState(false);
  const known = useRef(null);
  const wrap = useRef(null);
  const key = `pg-seen:${student.email}`;

  const load = useCallback(() => request("/learn/notifications", { token: student.token }).then(data => {
    const old = known.current;
    setFresh(new Set(old ? data.filter(n => !old.has(n.id)).map(n => n.id) : []));
    known.current = new Set(data.map(n => n.id));
    setList(data);
  }).catch(() => {}), [student.token]);

  useEffect(() => {
    setSeen(Number(localStorage.getItem(key)) || 0);
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, [key, load]);

  useEffect(() => {
    if (!open) return undefined;
    const outside = e => { if (wrap.current && !wrap.current.contains(e.target)) close(); };
    const esc = e => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", esc); };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const unread = list.filter(n => new Date(n.date).getTime() > seen).length;
  const close = () => { const now = Date.now(); localStorage.setItem(key, now); setSeen(now); setOpen(false); };
  const toggle = () => (open ? close() : setOpen(true));

  return <div className="relative" ref={wrap}>
    <button type="button" onClick={toggle} aria-expanded={open} aria-label={`Notifications, ${unread} new`} className={className}><Bell size={20} /></button>
    {unread > 0 && <span className="pointer-events-none absolute -right-1 -top-1 min-w-[18px] rounded-full bg-red-600 px-1 text-center text-[11px] font-bold leading-[18px] text-white">{unread > 9 ? "9+" : unread}</span>}
    {open && <div className="nb-panel">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><filter id="nb-goo" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" /><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g" /><feComposite in="SourceGraphic" in2="g" operator="atop" />
      </filter></svg>
      <Inbox list={list} seen={seen} fresh={fresh} onRefresh={load} />
    </div>}
  </div>;
}
