"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  Check,
  Plus,
  X,
  ScanLine,
  ShieldCheck,
  BrickWall,
  Cloud,
  Database,
  Activity,
  Landmark,
  HeartPulse,
  ShoppingBag,
  GraduationCap,
  Factory,
  Building2,
  University,
  Network,
  Globe,
  Wifi,
  Router,
  LockKeyhole,
  Monitor,
  Shield,
} from "lucide-react";
import { parts, rows, icons, networks, capabilities, phases, strengths, faq } from "./catalog";
import { logo } from "./logos";
import Lightfield from "./Lightfield";
import "./shield.css";
const num = (i) => String(i + 1).padStart(2, "0"),
  clamp = (x) => Math.max(0, Math.min(1, x));
const symbols = [
  ScanLine,
  ShieldCheck,
  BrickWall,
  Cloud,
  Database,
  Activity,
  Landmark,
  HeartPulse,
  ShoppingBag,
  GraduationCap,
  Factory,
  Building2,
  University,
];
function Badge({ r }) {
  const I = symbols[icons.indexOf(r.icon)] || Shield;
  return r.image?.url ? <img src={r.image.url} alt="" /> : <I />;
}
function Services({ items, editing, title }) {
  const root = useRef(),
    [selected, set] = useState(0),
    i = Math.min(items.length - 1, selected),
    r = items[i];
  useEffect(() => {
    const el = root.current,
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      if (!el.classList.contains("sx-pin")) return;
      const b = el.getBoundingClientRect(),
        p = clamp(-b.top / Math.max(1, b.height - el.firstElementChild.offsetHeight));
      set(Math.round(p * (items.length - 1)));
      el.style.setProperty("--progress", p);
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      el.classList.toggle(
        "sx-pin",
        !editing && !mq.matches && items.length > 1 && items.length <= 12 && innerHeight >= 540,
      );
      if (el.firstElementChild.scrollHeight > innerHeight + 3) el.classList.remove("sx-pin");
      tick();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(el.querySelector(".sx-console"));
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", tick, { passive: true });
    mq.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mq.removeEventListener("change", resize);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", tick);
    };
  }, [editing, items.length]);
  function go(n) {
    const el = root.current;
    if (!el.classList.contains("sx-pin")) return set(n);
    const top =
      scrollY +
      el.getBoundingClientRect().top +
      (n * (el.offsetHeight - el.firstElementChild.offsetHeight)) / (items.length - 1);
    if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1.08 });
    else window.scrollTo({ top, behavior: "smooth" });
  }
  return (
    <section
      ref={root}
      className="px-sec sx-services"
      data-no-motion=""
      data-active={i}
      style={{ "--length": items.length }}
    >
      <div className="sx-view">
        <Lightfield editing={editing} count={items.length} onChoose={go} />
        <div className="sx-console">
          <h2>{title}</h2>
          <article key={r.id} aria-live="polite">
            <div>
              <Badge r={r} /> {num(i)} / {num(items.length - 1)}
            </div>
            <h3>
              {r.title.split(" ").map((w, j) => (
                <span key={j} style={{ "--j": j }}>
                  {w}{" "}
                </span>
              ))}
            </h3>
            <p>{r.description}</p>
          </article>
          <div className="sx-nav">
            <button aria-label="Previous service" disabled={!i} onClick={() => go(i - 1)}>
              <ChevronLeft />
            </button>
            <div>
              {items.map((v, k) => (
                <button
                  type="button"
                  aria-label={v.title}
                  aria-pressed={i === k}
                  key={v.id}
                  onClick={() => go(k)}
                />
              ))}
            </div>
            <button aria-label="Next service" disabled={i === items.length - 1} onClick={() => go(i + 1)}>
              <ChevronRight />
            </button>
          </div>
          {!editing && items.length > 1 && items.length <= 6 && (
            <div className="pb-hint">Drag the cable or scroll to switch ports</div>
          )}
        </div>
      </div>
      {editing && (
        <div className="sx-preview">
          {items.map((v) => (
            <article key={v.id}>
              <b>{v.title}</b>
              <p>{v.description}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
const nets = [Network, Globe, Wifi, Router, LockKeyhole, Activity];
function Loom({ index }) {
  const routes = ["H110V117", "H376V100", "V185H210", "H75V356", "V292H384V338", "V390H242"];
  return (
    <svg viewBox="0 0 500 470" className="sx-building" aria-hidden="true">
      {Array.from({ length: 21 }, (_, i) => (
        <path
          key={i}
          d={"M" + (i * 22 + 30) + " 23V440M28 " + (i * 20 + 30) + "H472"}
          stroke="currentColor"
          opacity=".11"
        />
      ))}
      <g stroke="currentColor" fill="none">
        <path
          strokeWidth="7"
          d="M30 30H466V438H300M200 438H30ZM30 201H138M185 201H192V30M292 30V201H319M360 201H466M30 288H104M156 288H176V438M330 438V288H347M389 288H466"
        />
        <path d="M200 438V388Q250 388 250 438Q250 388 300 388V438M138 201V154Q185 154 185 201M319 201V160Q360 160 360 201M104 288V340Q156 340 156 288M347 288V330Q389 330 389 288" />
        {[
          [53, 62],
          [121, 62],
          [52, 148],
          [120, 148],
          [343, 374],
          [399, 374],
          [211, 324],
          [266, 324],
        ].map(([x, y], i) => (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <rect width="45" height="24" />
            <rect x="12" y="4" width="20" height="5" />
            <rect x="14" y="27" width="16" height="12" rx="4" />
          </g>
        ))}
        <rect x="338" y="60" width="78" height="110" rx="27" />
        {[68, 98, 128].map((y) => (
          <g key={y}>
            <rect x="318" y={y} width="16" height="22" rx="4" />
            <rect x="420" y={y} width="16" height="22" rx="4" />
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <rect key={i} x="91" y={351 + i * 22} width="65" height="16" />
        ))}
        <path d="M207 36V138H277M207 57H277M207 78H277M207 99H277M207 120H277" />
      </g>
      {routes.map((r, i) => (
        <path
          key={i}
          d={"M247 240" + r}
          stroke="currentColor"
          opacity=".23"
          strokeWidth="3"
          fill="none"
          strokeDasharray="4 4"
        />
      ))}
      <path
        key={index}
        className="pb-route"
        pathLength="1"
        d={"M247 240" + routes[index]}
        fill="none"
        stroke="#ff6920"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <rect x="221" y="221" width="52" height="38" rx="6" fill="#0949bd" />
      <text x="247" y="245" fontSize="13" fill="white" textAnchor="middle">
        HUB
      </text>
      {[
        [110, 117],
        [376, 100],
        [210, 185],
        [75, 356],
        [384, 338],
        [242, 390],
      ].map(([x, y], i) => (
        <g key={i}>
          {i === index && <circle cx={x} cy={y} r="22" className="pb-sonar" fill="#ff7629" />}
          <circle cx={x} cy={y} r="12" fill={i === index ? "#fc6510" : "#0956c3"} />
          <text x={x} y={y + 4} fontWeight="bold" textAnchor="middle" fill="white" fontSize="11">
            {num(i)}
          </text>
        </g>
      ))}
    </svg>
  );
}
function useDial(ref, set, query) {
  useEffect(() => {
    const el = ref.current;
    if (!el || el.closest(".sx-edit")) return;
    const rows = Array.from(el.querySelectorAll(query));
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      if (media.matches) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const progress = clamp((innerHeight * 0.42 - r.top) / Math.max(1, r.height - innerHeight * 0.19));
      el.style.setProperty("--dial", progress);
      set(Math.min(rows.length - 1, Math.floor(progress * rows.length)));
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    window.addEventListener("scroll", tick, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", tick);
    };
  }, [ref, set, query]);
}
function Networking() {
  const [pick, set] = useState(0),
    ref = useRef();
  useDial(ref, set, "article");
  return (
    <div className="sx-map" ref={ref}>
      <div className="sx-node">
        <Loom index={pick} />
        <b>
          {num(pick)} / {networks[pick][0]}
        </b>
      </div>
      <div>
        {networks.map(([t, d], i) => {
          const I = nets[i];
          return (
            <article
              key={t}
              data-lit={i === pick}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") set(i);
              }}
            >
              <button type="button" onClick={() => set(i)} onFocus={() => set(i)} aria-pressed={i === pick}>
                <I />
                {t}
                <ChevronRight />
              </button>
              <p>{d}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
function Prints() {
  const ref = useRef();
  const [id, set] = useState(0);
  useDial(ref, set, "button");
  return (
    <div className="sx-print" ref={ref} style={{ "--focus": id }}>
      <div>
        <div className="pb-printer">
          <i />
          PG / FIELD NOTES
        </div>
        <div className="pb-feed">
          <div className="pb-paper" key={id}>
            <small>SECURITY CHECKLIST &nbsp; / &nbsp; {num(id)}</small>
            <h3>{capabilities[id][0]}</h3>
            <p>{capabilities[id][1]}</p>
            <div className="pb-code" />
          </div>
        </div>
      </div>
      <div>
        {capabilities.map(([t], i) => (
          <button key={t} onClick={() => set(i)} aria-pressed={id === i}>
            <b>{num(i)}</b>
            {t}
            <Plus />
          </button>
        ))}
      </div>
    </div>
  );
}
function Tools({ items }) {
  const groups = new Map();
  for (const r of items) {
    if (!groups.has(r.category)) groups.set(r.category, []);
    groups.get(r.category).push(r);
  }
  return (
    <div className="sx-rack">
      {Array.from(groups, ([title, group]) => (
        <div key={title}>
          <b>{title}</b>
          <div>
            {group.map((v) => (
              <span key={v.id}>
                {logo(v) && <img loading="lazy" src={logo(v)} alt="" />}
                {v.title}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
function Industries({ items }) {
  const [index, set] = useState(0),
    ref = useRef();
  useDial(ref, set, "button");
  const id = Math.min(index, items.length - 1);
  return (
    <div ref={ref} className="sx-blades">
      <div className="kn-flip" aria-live="polite">
        {items.map((v, i) => (
          <article
            key={v.id}
            aria-hidden={id !== i}
            style={{
              "--depth": Math.min(3, Math.abs(i - id)),
              zIndex: items.length - i,
              visibility: i > id + 3 || i < id - 2 ? "hidden" : "visible",
            }}
            data-fold={i < id}
          >
            <b>
              {num(i)} / {num(items.length - 1)}
            </b>
            <Badge r={v} />
            <h3>{v.title}</h3>
            <p>{v.description}</p>
          </article>
        ))}
      </div>
      <div>
        {items.map((v, i) => (
          <button
            type="button"
            key={v.id}
            aria-pressed={id === i}
            onFocus={() => set(i)}
            onClick={() => set(i)}
          >
            <b>{num(i)}</b>
            {v.title}
            <ArrowUpRight />
          </button>
        ))}
      </div>
    </div>
  );
}
function Wheel({ stage }) {
  return (
    <div className="pb-meter" aria-hidden="true">
      <span>INSTALLATION LOG</span>
      <b>{num(stage)} / 07</b>
      <div>
        {phases.map(([name], i) => (
          <i key={name} data-on={i <= stage} />
        ))}
      </div>
      <p key={stage}>{phases[stage][0]}</p>
    </div>
  );
}
function Project({ r, editing }) {
  const ref = useRef();
  const details = (
    <>
      <small>{r.category}</small>
      <h3>{r.title}</h3>
      <p>{r.description}</p>
      <p>
        <b>Solution</b> · {r.solution}
      </p>
      <p>
        <b>Technologies</b> · {r.tech}
      </p>
      {r.result && (
        <p>
          <b>Verified outcome</b> · {r.result}
        </p>
      )}
    </>
  );
  const diagram = (
    <figure>
      <img src={r.image.url} alt={r.title + " network topology"} />
      <figcaption>
        <b>Before</b> {r.before}
        <br />
        <b>After</b> {r.after}
      </figcaption>
    </figure>
  );
  return (
    <article className="sx-project">
      {diagram}
      <div>
        {details}
        <button type="button" className="sx-btn" disabled={editing} onClick={() => ref.current.showModal()}>
          View Case Study <ArrowUpRight />
        </button>
      </div>
      {!editing && (
        <dialog
          ref={ref}
          aria-label={r.title}
          data-lenis-prevent=""
          onClick={(e) => {
            if (e.target === ref.current) ref.current.close();
          }}
        >
          <div>
            <button type="button" aria-label="Close" onClick={() => ref.current.close()}>
              <X />
            </button>
            {diagram}
            {details}
          </div>
        </dialog>
      )}
    </article>
  );
}
export default function ShieldPage({ part = "services", content = {}, editing = false, title, contactUrl }) {
  const [stage, setStage] = useState(0);
  const ref = useRef(),
    pos = parts.findIndex((x) => x[0] === part),
    [, heading, key] = parts[pos] || [];
  const items = rows(content, key).filter(
    (v) => !["tools", "projects"].includes(part) || v.approved === true,
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || editing) return;
    const targets = [
      ...el.querySelectorAll(
        ".sx-map article,.sx-rack>div,.sx-path li,.sx-blades,.sx-print,.sx-project,.sx-strength li,details",
      ),
    ];
    let frame = 0;
    const map = el.querySelector(".sx-map");
    function draw() {
      frame = 0;
      if (map) {
        const rect = map.getBoundingClientRect();
        map.style.setProperty(
          "--stack",
          clamp((innerHeight * 0.85 - rect.top) / Math.max(1, innerHeight * 0.68)),
        );
      }
      if (part === "process" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const list = el.querySelector(".sx-path").getBoundingClientRect();
        setStage(Math.min(6, Math.floor(7 * clamp((innerHeight * 0.52 - list.top) / list.height))));
      }
      const A = el.getBoundingClientRect();
      el.style.setProperty("--read", clamp((innerHeight * 0.72 - A.top) / (A.height * 0.85)));
      for (const t of targets) {
        const r = t.getBoundingClientRect(),
          p = clamp(
            (innerHeight - r.top) / Math.min(innerHeight * 0.55, r.height * 0.7 + innerHeight * 0.16),
          );
        t.style.setProperty("--shown", p);
        t.classList.toggle("sx-lit", p > 0.32);
      }
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        tick();
        window.addEventListener("scroll", tick, { passive: true });
      } else window.removeEventListener("scroll", tick);
    });
    io.observe(el);
    window.addEventListener("resize", tick);
    tick();
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", tick);
      window.removeEventListener("scroll", tick);
    };
  }, [editing, part, items.length]);
  if (pos < 0 || (key && !items.length && !editing)) return null;
  if (part === "services" && items.length)
    return <Services items={items} editing={editing} title={title || heading} />;
  const words = (title || heading).split(" "),
    last = words.pop(),
    url = /^https?:\/\/|^\/(?!\/)/i.test(contactUrl)
      ? contactUrl
      : content.shieldContact || "/services/contact-us";
  return (
    <section className={"px-sec sx-" + part + (editing ? " sx-edit" : "")} data-no-motion="" ref={ref}>
      <div className="sx-inner">
        <header>
          <small>
            {num(Math.min(8, pos + 1))} /{" "}
            {
              [
                "Protection",
                "Connectivity",
                "Capabilities",
                "Process",
                "Stack",
                "Industries",
                "Case studies",
                "PixelGenix",
                "FAQ",
                "Next step",
              ][pos]
            }
          </small>
          <h2>
            {words.join(" ")} <em>{last}</em>
          </h2>
          {part === "process" && <Wheel stage={stage} />}
        </header>
        {key && !items.length ? (
          <p>
            Add and publish entries in the{" "}
            {key === "shieldTools" ? "Security Tools" : key === "shieldProjects" ? "Case Studies" : part} tab.
            This section stays hidden on the public page until then.
          </p>
        ) : (
          <>
            {part === "network" && <Networking />}
            {part === "features" && <Prints />}
            {part === "process" && (
              <ol className="sx-path">
                {phases.map(([t, d], i) => (
                  <li key={t} data-stage={i === stage}>
                    <i>{num(i)}</i>
                    <div>
                      <h3>{t}</h3>
                      <p>{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {part === "tools" && (
              <>
                {content.sampleOnly && (
                  <p>Preview only · Example technologies, not a list of supported vendors.</p>
                )}
                <Tools items={items} />
              </>
            )}
            {part === "industries" && <Industries items={items} />}
            {part === "projects" && items.map((r) => <Project key={r.id} r={r} editing={editing} />)}
            {part === "why" && (
              <ul className="sx-strength">
                {strengths.map((t) => (
                  <li key={t}>
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {part === "faq" &&
              faq.map(([q, a]) => (
                <details name="shield-faq" key={q}>
                  <summary>
                    {q}
                    <Plus />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            {part === "cta" && (
              <>
                <Lightfield end editing={editing} />
                <p>Tell us about your network, your team and what needs protecting.</p>
                <a className="sx-btn" href={editing ? undefined : url}>
                  Discuss your security needs <ArrowUpRight />
                </a>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
