"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Flag, Rocket, Sparkles, Target, Trophy } from "lucide-react";
import "./milestones.css";

const ICONS = [Flag, Trophy, Target, Award, Sparkles, Rocket];
// [index of the value in the admin "highlights", label]
const STATS = [[1, "Projects Delivered"], [0, "Happy Clients"], [3, "Technologies Used"], [2, "Years of Experience"]];

// Each digit is a 0-9 strip (twice) that rolls to its value.
function Odometer({ value }) {
  return (
    <strong aria-label={value}>
      {[...String(value)].map((c, i) => /\d/.test(c) ? (
        <span className="ms-digit" aria-hidden="true" key={i}>
          <span data-n={10 + Number(c)} style={{ "--n": 10 + Number(c) }}>{Array.from({ length: 20 }, (_, n) => <b key={n}><i>{n % 10}</i></b>)}</span>
        </span>
      ) : <span aria-hidden="true" key={i}>{c}</span>)}
    </strong>
  );
}

export default function Milestones({ highlights = {}, rows = [] }) {
  const ref = useRef(null);
  const stats = STATS.filter(([i]) => highlights[i]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = ref.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const map = q(".ms-map")[0], paths = q(".ms-route path"), ship = q(".ms-ship")[0];
    const items = q(".ms-item");
    let length = 0, progress = 0, moving = false;

    const paint = () => {
      if (!length) return;
      const at = length * progress, p = paths[1].getPointAtLength(at), n = paths[1].getPointAtLength(Math.min(length, at + 2));
      paths[1].style.strokeDashoffset = length - at;
      // the lucide rocket points at 45 degrees, so that is added to the path angle
      const angle = Math.atan2(n.y - p.y, n.x - p.x) * 180 / Math.PI + 45;
      ship.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${n.y === p.y ? 135 : angle}deg)`;
      items.forEach((el) => el.classList.toggle("is-on", !moving || p.y >= el.offsetTop + el.offsetHeight / 2 - 4));
    };
    // The route is drawn through the real positions of the station dots.
    const build = () => {
      if (!map) return;
      let x = 0, y = 0, d = "";
      items.forEach((el, i) => {
        const dot = el.querySelector(".ms-dot");
        const nx = dot.offsetLeft + dot.offsetWidth / 2, ny = el.offsetTop + el.offsetHeight / 2;
        if (!i) d = `M${nx} 0 L${nx} ${ny}`;
        else d += ` C${x} ${y + (ny - y) / 2} ${nx} ${y + (ny - y) / 2} ${nx} ${ny}`;
        x = nx; y = ny;
      });
      paths.forEach((path) => path.setAttribute("d", d));
      length = paths[1].getTotalLength();
      paths[1].style.strokeDasharray = length;
      paint();
    };

    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      moving = true;
      const once = (trigger) => ({ trigger, start: "top 85%", once: true });
      gsap.from(q(".ms-word > span"), { yPercent: 120, rotation: 8, duration: 0.9, stagger: 0.09, ease: "power4.out", scrollTrigger: once(q(".ms-head")[0]) });
      gsap.from(q(".ms-stroke path"), { strokeDashoffset: 1, duration: 1.2, delay: 0.5, scrollTrigger: once(q(".ms-head")[0]) });
      const panel = q(".ms-stats")[0];
      if (panel) {
        gsap.from(panel, { clipPath: "inset(0 50% 0 50% round 32px)", duration: 1.1, ease: "power4.inOut", clearProps: "clipPath", scrollTrigger: once(panel) });
        // Digits wait at 0 and roll only when the panel is well inside the screen.
        const roll = { trigger: panel, start: "top 70%", once: true };
        q(".ms-digit > span").forEach((strip, i) => {
          const end = Number(strip.dataset.n), delay = 0.3 + i * 0.08;
          gsap.fromTo(strip, { "--n": 0 }, { "--n": end, duration: 2.4, delay, ease: "expo.inOut", scrollTrigger: roll });
          // narrow digits such as 1 get their own width once they land, so there is no gap
          gsap.to(strip.parentNode, { width: strip.children[end].firstChild.offsetWidth, duration: 0.4, delay: delay + 2, scrollTrigger: roll });
        });
        gsap.from(q(".ms-stat"), { y: 50, autoAlpha: 0, delay: 0.4, stagger: 0.12, duration: 0.8, ease: "back.out(1.7)", scrollTrigger: once(panel) });
      }
      items.forEach((item, i) => {
        gsap.from(item.querySelector(".ms-card"), { autoAlpha: 0, x: i % 2 ? 70 : -70, skewY: i % 2 ? -4 : 4, duration: 0.9, ease: "power4.out", scrollTrigger: once(item) });
      });
      if (map) ScrollTrigger.create({ trigger: map, start: "top 60%", end: "bottom 60%", onUpdate: (self) => { progress = self.progress; paint(); }, onRefresh: (self) => { progress = self.progress; build(); } });
      return () => { moving = false; };
    });
    mm.add("(prefers-reduced-motion: reduce)", () => { progress = 1; build(); });
    build();
    let timer;
    const watch = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 200); });
    watch.observe(document.body);
    return () => { clearTimeout(timer); watch.disconnect(); mm.revert(); };
  }, [highlights, rows]);

  if (!stats.length && !rows.length) return null;
  return (
    <section className="ms" ref={ref}>
      <div className="ms-head">
        <p className="ms-eyebrow">MILESTONES &amp; IMPACT</p>
        <h2>{"Building Progress. Creating Digital Impact.".split(" ").map((w, i) => <span className="ms-word" key={i}><span>{w}</span>{" "}</span>)}</h2>
        <svg className="ms-stroke" viewBox="0 0 220 14" aria-hidden="true"><path d="M3 10C60 2 150 2 217 8" pathLength="1" /></svg>
      </div>
      {!!stats.length && (
        <div className="ms-stats">
          {stats.map(([i, label]) => (
            <div className="ms-stat" key={label}><Odometer value={highlights[i]} /><span>{label}</span></div>
          ))}
        </div>
      )}
      {!!rows.length && (
        <div className="ms-map">
          <svg className="ms-route" aria-hidden="true"><path /><path /></svg>
          <span className="ms-ship" aria-hidden="true"><Rocket size={30} /></span>
          <ol className="ms-list">
            {rows.map((r, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <li className="ms-item" key={r.id}>
                  <span className="ms-dot" aria-hidden="true"><Icon size={22} /></span>
                  <article className="ms-card"><div><h3>{r.title}</h3><p>{r.body}</p></div></article>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}