"use client";
import { useRef, useState, useEffect, useId } from "react";
import { Check, CalendarDays, Terminal, ArrowRight, ChevronRight, RotateCcw } from "lucide-react";
import { stages } from "./catalog";
export function Processor({ Icon, index }) {
  const key = useId().replace(/:/g, ""),
    orange = index % 3 === 1;
  return (
    <svg viewBox="0 0 340 158" className="sp-chip" aria-hidden="true">
      <defs>
        <linearGradient id={key + "base"} x2="1" y2=".5">
          <stop stopColor="#07367c" />
          <stop offset=".5" stopColor="#086af2" />
          <stop offset="1" stopColor="#042564" />
        </linearGradient>
        <linearGradient id={key + "top"} x2=".88" y2="1">
          <stop stopColor={orange ? "#ff9743" : "#61daff"} />
          <stop offset="1" stopColor={orange ? "#f4500d" : "#0957ea"} />
        </linearGradient>
      </defs>
      <g stroke="currentColor" fill="none" strokeWidth="1.4">
        {[0, 1, 2, 3].map((side) => (
          <g
            key={side}
            transform={
              "translate(" +
              (side % 2 ? 340 : 0) +
              " " +
              (side > 1 ? 168 : 0) +
              ") scale(" +
              (side % 2 ? -1 : 1) +
              " " +
              (side > 1 ? -1 : 1) +
              ")"
            }
          >
            {[0, 1, 2].map((i) => (
              <g key={i} transform={"translate(0 " + -i * 14 + ")"}>
                <path opacity=".3" d="M0 76H46L78 95H132" />
                <path
                  className="sp-pulse"
                  style={{ animationDelay: -(side + i) * 0.61 + "s" }}
                  stroke={i === 1 ? "#ff7029" : "currentColor"}
                  d="M0 76H46L78 95H132"
                />
                <circle cx="46" cy="76" r="2" fill="currentColor" />
              </g>
            ))}
          </g>
        ))}
      </g>
      <g className="sp-lift">
        {[0, 1, 2].map((i) => (
          <g key={i} style={{ "--i": i }} className="sp-slice">
            <path
              fill={"url(#" + key + "base)"}
              d="M93 93V104Q93 108 99 112L162 147Q170 151 178 147L242 112Q247 109 247 104V93Z"
            />
            <path
              fill={i === 2 ? "url(#" + key + "top)" : i === 1 ? "#90e8ff" : "#337cf3"}
              stroke="#b7ebff"
              strokeWidth="1.5"
              d="M99 87L162 52Q170 48 178 52L242 87Q253 94 242 100L178 136Q170 140 162 136L99 100Q88 93 99 87Z"
            />
            {[0, 1, 2, 3, 4].map((n) => (
              <path
                key={n}
                d={"M" + (108 + n * 9) + " " + (109 + n * 5) + "v5"}
                stroke="#78fdff"
                strokeWidth="3"
              />
            ))}
            {i === 2 && (
              <g transform="translate(170 94) scale(1 .78) rotate(-18)">
                <Icon x="-33" y="-33" width="66" height="66" color="white" strokeWidth={1.7} />
              </g>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}
export function Workshop({ editing, title }) {
  const host = useRef(null),
    [step, select] = useState(editing ? 5 : 0),
    [time, pick] = useState("11:30"),
    [confirmed, confirm] = useState(false);
  useEffect(() => {
    if (editing) return;
    const el = host.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      visible = false;
    function draw() {
      frame = 0;
      if (!visible || !el.classList.contains("sp-pin")) return;
      const r = el.getBoundingClientRect(),
        p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - el.firstElementChild.offsetHeight)));
      select(Math.round(p * 6));
      el.style.setProperty("--built", p);
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function size() {
      el.classList.toggle("sp-pin", !reduce.matches && innerHeight >= 540);
      if (el.firstElementChild.scrollHeight > innerHeight + 2) el.classList.remove("sp-pin");
      tick();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      tick();
    });
    io.observe(el);
    size();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", size);
    reduce.addEventListener("change", size);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", size);
      reduce.removeEventListener("change", size);
    };
  }, [editing]);
  function jump(i) {
    const el = host.current;
    if (!el.classList.contains("sp-pin")) return select(i);
    const top =
      el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - el.firstElementChild.offsetHeight) * i) / 6;
    if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1.05 });
    else window.scrollTo({ top, behavior: "smooth" });
  }
  const [label, description, caption, code] = stages[step];
  return (
    <div className="sp-build" ref={host}>
      <div>
        <div className="sp-width">
          <div className="sp-flowhead">
            <div>
              <small>05 / Build a booking app</small>
              <h2>{title}</h2>
            </div>
            <div className="sp-steps">
              {stages.map(([t], i) => (
                <button
                  type="button"
                  key={t}
                  title={t}
                  aria-label={t}
                  aria-pressed={i === step}
                  className={i < step ? "passed" : ""}
                  onClick={() => jump(i)}
                >
                  {i < step ? <Check size={15} /> : "0" + (i + 1)}
                </button>
              ))}
            </div>
          </div>
          <div className="sp-workbench">
            <div className="sp-source">
              <div key={step} className="sp-step">
                <h3>{label}</h3>
                <p>{description}</p>
              </div>
              <div className="sp-terminal">
                <div>
                  <Terminal size={16} />
                  booking.jsx<span>Example</span>
                </div>
                <pre key={step}>
                  {code.split("\n").map((line, i) => (
                    <code key={i} style={{ "--line": i }}>
                      <span>{i + 1}</span>
                      {line}
                    </code>
                  ))}
                </pre>
              </div>
            </div>
            <div className="sp-stage" data-scene={step}>
              <div className="sp-preview">
                <div className="sp-win">
                  <i />
                  <i />
                  <i />
                  <span>Booking demo</span>
                </div>
                <div className="sp-sheet">
                  <div>
                    <CalendarDays />
                    <b>Consultation</b>
                    <span>30 min</span>
                  </div>
                  {step < 1 ? (
                    <div className="sp-ghost" />
                  ) : (
                    <div className="sp-slots">
                      {["10:00", "11:30", "14:00"].map((t) => (
                        <button
                          disabled={step < 3}
                          aria-pressed={time === t && step >= 3}
                          key={t}
                          onClick={() => {
                            pick(t);
                            confirm(false);
                          }}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                  {step < 2 ? (
                    <div className="sp-ghost" />
                  ) : (
                    <div className="sp-connected">
                      <Check size={15} />
                      {step >= 4 ? "Availability checked" : "Calendar connected"}
                    </div>
                  )}
                  {step < 5 ? (
                    <div className="sp-ghost" />
                  ) : (
                    <button className="sp-book" onClick={() => confirm(!confirmed)}>
                      {confirmed ? "Booked for " + time : "Book " + time}
                      {confirmed ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
                    </button>
                  )}
                </div>
              </div>
              <span key={step} className="sp-caption">
                <ChevronRight size={15} />
                {caption}
              </span>
            </div>
          </div>
          <div className="sp-line">
            <i style={{ width: ((step + 1) / 7) * 100 + "%" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
