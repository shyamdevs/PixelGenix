"use client";
import { useEffect, useRef, useState, useId } from "react";
import {
  ArrowRight,
  Check,
  CalendarCheck,
  Database,
  Mail,
  MessageCircle,
  Target,
  Zap,
  Workflow,
} from "lucide-react";
import { challenges, logoFor } from "./automationData";

const clamp = (x) => Math.max(0, Math.min(1, x));
const markers = [Database, MessageCircle, Target, CalendarCheck, Workflow];
const labels = ["Record synced", "Reply sent", "Lead assigned", "Slot confirmed", "Apps connected"];

// Lenis drives native scroll positions. Sample once per paint, including on keyboard navigation.
export function useChoreography(root, preview, content) {
  useEffect(() => {
    if (preview) return;
    const el = root.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const story = el.querySelector(".pg-story"),
      rail = el.querySelector(".pg-track"),
      lane = el.querySelector(".aa-s-services"),
      deck = lane.querySelector(".aa-wrap");
    const moving = Array.from(
      el.querySelectorAll(
        ".aa-process li,.aa-industries article,.aa-checks article,.aa header h2,.aa-end,.aa-tools article",
      ),
    );
    let raf = 0,
      travel = 0;
    const size = () => {
      // Short laptop windows still have enough horizontal space for both scenes.
      const laptop = innerWidth > 760;
      const enabled = !reduce.matches && innerWidth >= 320 && innerHeight >= (laptop ? 440 : 625);
      el.classList.toggle("pg-play", enabled);
      lane.classList.toggle("pg-scroll", enabled && rail.children.length > 1);
      if (lane.classList.contains("pg-scroll")) {
        travel = Math.max(
          0,
          rail.lastElementChild.offsetLeft + rail.lastElementChild.offsetWidth - rail.clientWidth,
        );
        // Measure untransformed content. Rotated cards can extend the scroll box
        // without increasing the space needed for their titles and descriptions.
        const header = deck.querySelector("header");
        const style = getComputedStyle(deck);
        const needed = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
          + header.offsetHeight + parseFloat(getComputedStyle(header).marginBottom) + rail.offsetHeight;
        lane.classList.toggle("pg-scroll", travel > 1 && needed <= deck.clientHeight + 2);
        lane.style.setProperty("--travel", travel + "px");
      }
      update();
    };
    function paint() {
      raf = 0;
      if (reduce.matches) return;
      const h = innerHeight;
      for (const node of [story, lane]) {
        if (!node) continue;
        const r = node.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - h));
        node.style.setProperty("--p", p.toFixed(5));
        if (node === story) {
          const index = Math.round(4 * p);
          if (node.dataset.index !== String(index)) {
            node.dataset.index = String(index);
            node.dispatchEvent(new CustomEvent("pgstep", { detail: index }));
          }
        } else if (lane.classList.contains("pg-scroll") && r.top < h && r.bottom > 0) {
          const x = p * travel;
          for (const card of rail.children) {
            const offset = Math.max(
              -1,
              Math.min(1, (card.offsetLeft + card.offsetWidth / 2 - x - rail.clientWidth / 2) / rail.clientWidth),
            );
            card.style.setProperty("--turn", offset.toFixed(3));
            card.style.setProperty("--bend", (offset * offset).toFixed(3));
          }
        }
      }
      for (const node of moving) {
        const r = node.getBoundingClientRect();
        const k = clamp((h - r.top) / (h * 0.36));
        node.style.setProperty("--enter", (1 - k).toFixed(3));
      }
    }
    function update() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    // Layout changes with web fonts. Observing the rail itself would re-trigger
    // measurement each time a short screen falls back to the normal card grid.
    document.fonts?.addEventListener("loadingdone",size);
    window.addEventListener("resize", size);
    window.addEventListener("scroll", update, { passive: true });
    reduce.addEventListener("change", size);
    size();
    return () => {
      cancelAnimationFrame(raf);
      document.fonts?.removeEventListener("loadingdone",size);
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", update);
      reduce.removeEventListener("change", size);
    };
  }, [preview, content]);
}

function Assistant() {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const fill = (name) => "url(#" + id + name + ")";
  return (
    <svg viewBox="0 0 400 420" className="pg-bot" aria-hidden="true">
      <defs>
        {Object.entries({
          shell: ["#fff", "#f6fcff", "#a9d2ff", "#4681d5"],
          blue: ["#8decff", "#258bff", "#1248ba", "#081c67"],
          ink: ["#36598f", "#142f69", "#091e4d", "#071435"],
          sun: ["#ffdd92", "#ff893b", "#ff5a1f", "#c94013"],
        }).map(([name, colors]) => (
          <radialGradient id={id + name} key={name} cx=".34" cy=".18" r=".85">
            {colors.map((color, i) => (
              <stop key={color} offset={[0, 0.46, 0.85, 1][i]} stopColor={color} />
            ))}
          </radialGradient>
        ))}
      </defs>
      <ellipse cx="200" cy="380" rx="84" ry="10" fill="#0a49b6" opacity=".12" />
      <g className="pg-float">
        <g className="pg-arm">
          <rect x="75" y="238" width="47" height="89" rx="25" transform="rotate(24 99 282)" fill={fill("shell")} />
        </g>
        <g className="pg-wave">
          <rect
            x="278"
            y="232"
            width="45"
            height="92"
            rx="24"
            transform="rotate(-31 300 278)"
            fill={fill("shell")}
          />
        </g>
        <path d="M112 247Q116 214 200 216Q284 214 288 247Q275 352 200 352Q125 352 112 247" fill={fill("shell")} />
        <ellipse cx="200" cy="249" rx="76" ry="23" fill="#347aca" opacity=".22" />
        <circle cx="200" cy="296" r="25" fill={fill("blue")} />
        <path d="M203 278l-16 21h11l-2 14 17-22h-12z" fill="white" />
        <g className="pg-head">
          <path d="M200 90V40" stroke="#245ea8" strokeWidth="9" />
          <circle cx="200" cy="38" r="16" fill={fill("sun")} />
          <rect x="46" y="126" width="308" height="78" rx="30" fill={fill("blue")} />
          <rect x="67" y="65" width="266" height="195" rx="91" fill={fill("shell")} />
          <rect x="86" y="96" width="228" height="139" rx="66" fill="#7bb7ff" />
          <rect x="89" y="100" width="222" height="129" rx="61" fill={fill("ink")} />
          <path
            d="M112 145Q133 104 223 112"
            stroke="#739ee8"
            strokeWidth="6"
            fill="none"
            opacity=".4"
            strokeLinecap="round"
          />
          <g className="pg-eyes">
            {[155, 245].map((x) => (
              <rect key={x} x={x - 10} y="142" width="20" height="40" rx="10" fill="#79f6ff" />
            ))}
          </g>
          <path d="M181 188Q200 207 219 188" stroke="#79f6ff" strokeWidth="6" fill="none" strokeLinecap="round" />
          <g fill="#ff8c52">
            {[127, 273].map((x) => (
              <ellipse key={x} cx={x} cy="184" rx="11" ry="5" />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}

export function Story() {
  const el = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const node = el.current;
    const change = (e) => setActive(e.detail);
    node.addEventListener("pgstep", change);
    return () => node.removeEventListener("pgstep", change);
  }, []);
  const Icon = markers[active];
  return (
    <div ref={el} className="pg-story">
      <div className="pg-frame">
        <div className="pg-copy">
          <small>02 &nbsp; / &nbsp; Problems we solve</small>
          <h2>
            Stop Wasting <br />
            Time on <em>Repetitive Work.</em>
          </h2>
          <div className="pg-cases">
            {challenges.map(([a, b, c, d], i) => (
              <div key={a} className={active === i ? "current" : ""}>
                <h3>{a}</h3>
                <p>{b}</p>
                <h3>
                  <ArrowRight size={19} />
                  {c}
                </h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <div className="pg-dots">
            {labels.map((label, i) => (
              <i key={label} className={active === i ? "current" : ""} />
            ))}
            <small>0{active + 1} / 05</small>
          </div>
        </div>
        <div className="pg-art" aria-hidden="true">
          <div className="pg-disc" />
          <div className="pg-loop" />
          <div className="pg-loop second" />
          <Assistant />
          <div className="pg-orbit">
            {[Mail, CalendarCheck, MessageCircle, Database].map((Item, i) => (
              <span key={i}>
                <Item />
              </span>
            ))}
          </div>
          <div key={active} className="pg-toast">
            <Icon />
            <b>{labels[active]}</b>
            <Check />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Network({ items }) {
  return (
    <div className="aa-tools">
      {Array.from({ length: Math.ceil(items.length / 8) }, (_, group) => {
        const list = items.slice(group * 8, group * 8 + 8);
        return (
          <div className="pg-network" key={group}>
            <svg aria-hidden="true" viewBox="0 0 1000 500" preserveAspectRatio="none">
              {list.map((item, i) => {
                const x = i % 2 ? 790 : 210,
                  y = 62.5 + 125 * Math.floor(i / 2);
                const path = "M" + x + " " + y + " C500 " + y + " 330 250 500 250";
                return (
                  <g key={item.id}>
                    <path d={i % 2 ? path.replace("330", "670") : path} />
                    <path
                      className="pg-signal"
                      d={i % 2 ? path.replace("330", "670") : path}
                      style={{ animationDelay: -i * 0.43 + "s" }}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="pg-hub">
              <Zap fill="currentColor" />
            </div>
            {list.map((item) => {
              const src = item.image?.url || logoFor(item.id);
              return (
                <article key={item.id}>
                  {src ? <img alt="" src={src} width="40" height="40" /> : <Workflow />}
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
