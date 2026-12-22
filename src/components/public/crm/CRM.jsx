"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Check,
  Plus,
  X,
  Mail,
  CheckCircle2,
  Columns3,
  Settings2,
  SlidersHorizontal,
  Workflow,
  UploadCloud,
  Headphones,
  UserPlus,
  Contact,
  CalendarCheck,
  MessagesSquare,
  ShieldCheck,
  ChartColumn,
  Building2,
  HeartPulse,
  ShoppingBag,
  GraduationCap,
  Landmark,
  Plane,
  BriefcaseBusiness,
} from "lucide-react";
import { parts, icons, rows, shot, reportError, flow, stages, why, faq, metrics } from "./catalog";
import "./crm.css";
const symbols = [
  Columns3,
  Settings2,
  SlidersHorizontal,
  Workflow,
  UploadCloud,
  Headphones,
  UserPlus,
  Contact,
  CalendarCheck,
  MessagesSquare,
  ShieldCheck,
  ChartColumn,
  Building2,
  HeartPulse,
  ShoppingBag,
  GraduationCap,
  Landmark,
  Plane,
  BriefcaseBusiness,
];
const num = (i) => String(i + 1).padStart(2, "0"),
  clamp = (n) => Math.max(0, Math.min(1, n));
function Icon({ r }) {
  const I = symbols[icons.indexOf(r.icon)] || Contact;
  return r.image?.url ? <img src={r.image.url} alt="" /> : <I />;
}
function Services({ items, editing }) {
  const ref = useRef(),
    [sel, set] = useState(0),
    active = Math.min(sel, items.length - 1);
  useEffect(() => {
    const el = ref.current,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    function read() {
      raf = 0;
      if (!el.classList.contains("cx-lock")) return;
      const rect = el.getBoundingClientRect(),
        p = clamp(-rect.top / (rect.height - el.firstElementChild.offsetHeight)) * (items.length - 1);
      set(Math.round(p));
      el.querySelectorAll("article").forEach((card, i) => {
        const d = Math.min(1, Math.max(-1, (i - p + 0.17) / 0.66));
        card.style.setProperty("--turn", Math.min(0, d) * 154 + "deg");
        card.style.setProperty("--shadow", Math.abs(d) * 0.2);
      });
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(read);
    }
    function size() {
      el.classList.toggle(
        "cx-lock",
        !editing && !media.matches && items.length > 1 && items.length <= 10 && innerHeight > 565,
      );
      if (el.firstElementChild.firstElementChild.offsetHeight + 115 > innerHeight) el.classList.remove("cx-lock");
      tick();
    }
    const ro = new ResizeObserver(size);
    ro.observe(el.firstElementChild.firstElementChild);
    size();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", size);
    media.addEventListener("change", size);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", size);
      media.removeEventListener("change", size);
    };
  }, [items.length, editing]);
  function go(i) {
    const el = ref.current;
    if (!el.classList.contains("cx-lock")) return set(i);
    const top =
      scrollY +
      el.getBoundingClientRect().top +
      ((el.offsetHeight - el.firstElementChild.offsetHeight) * i) / (items.length - 1);
    if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1 });
    else window.scrollTo({ top, behavior: "smooth" });
  }
  return (
    <div className="cx-files" ref={ref} style={{ "--length": items.length }}>
      <div>
        <div className="cx-layout">
          <div className="cx-index">
            {items.map((r, i) => (
              <button key={r.id} aria-pressed={i === active} onClick={() => go(i)}>
                <span>{num(i)}</span>
                {r.title}
                <ChevronRight />
              </button>
            ))}
          </div>
          <div className="cx-drum">
            <div className="cx-rails" />
            {items.map((r, i) => {
              const d = i - active;
              return (
                <article
                  key={r.id}
                  aria-hidden={!!d}
                  style={{
                    "--i": i % 3,
                    "--layer": Math.min(3, Math.max(0, d)),
                    zIndex: items.length - i,
                    visibility: d < -1 || d > 3 ? "hidden" : "visible",
                    "--gone": d < 0 ? "-160deg" : "0deg",
                  }}
                >
                  <div className="cx-tab">CRM / {num(i)}</div>
                  <div className="cx-id">
                    <Icon r={r} />
                    <div className="cx-barcode" />
                  </div>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                  <i />
                  <i />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
function Industries({ items }) {
  const [active, pick] = useState(0),
    r = items[active] || items[0];
  return (
    <div className="cx-directory">
      <div className="cx-tabs">
        {items.map((v, i) => (
          <button key={v.id} aria-pressed={v === r} onClick={() => pick(i)}>
            {v.title}
          </button>
        ))}
      </div>
      <div className="cx-ticket">
        <div className="cx-inside" key={r.id}>
          <div>
            <Icon r={r} />
            <h3>{r.title}</h3>
            <p>{r.description}</p>
          </div>
          <ol>
            {(r.example || "").split(",").map((x, i) => (
              <li key={i} style={{ "--i": i }}>
                <b>{num(i)}</b>
                {x}
              </li>
            ))}
          </ol>
          <aside>
            <div className="cx-barcode" />
            PG / {num(active)}
          </aside>
        </div>
      </div>
    </div>
  );
}
function Desk({ items }) {
  const sector = false;
  const [sel, set] = useState(0),
    r = items[sel] || items[0];
  return (
    <div className={"cr-desk " + (sector ? "cr-sector" : "")}>
      <div className="cr-options">
        {items.map((v, i) => (
          <button key={v.id} aria-pressed={r === v} onClick={() => set(i)}>
            <Icon r={v} />
            {v.title}
            <ChevronRight />
          </button>
        ))}
      </div>
      <div className="cr-sheet">
        <div className="cr-toolbar">
          <i />
          <i />
          <i />
          <span>
            {sector ? "Industry workflow" : "Example contact"} / {num(sel)}
          </span>
        </div>
        <div key={r.id} className="cr-detail">
          {sector ? (
            <div className="cr-seal">
              <Icon r={r} />
            </div>
          ) : (
            <div className="cr-contact">
              <b>AM</b>
              <div>
                <strong>Aanya Mehta</strong>
                <br />
                Studio North · Owner Mira
              </div>
            </div>
          )}
          <h3>{r.title}</h3>
          <p>{r.description}</p>
          <ol>
            {(r.example || "")
              .split(",")
              .filter(Boolean)
              .map((x, i) => (
                <li key={i} style={{ "--i": i }}>
                  <i>{num(i)}</i>
                  {x}
                </li>
              ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
function Journey({ editing }) {
  const ref = useRef(),
    [stage, set] = useState(0);
  useEffect(() => {
    const el = ref.current,
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function read() {
      frame = 0;
      if (!el.classList.contains("cr-pinned")) return;
      const b = el.getBoundingClientRect(),
        p = clamp(-b.top / Math.max(1, b.height - el.firstElementChild.offsetHeight));
      el.style.setProperty("--journey", p);
      set(Math.round(p * 3));
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(read);
    }
    function resize() {
      el.classList.toggle("cr-pinned", !editing && !mq.matches && innerHeight >= 560);
      if (el.firstElementChild.scrollHeight > innerHeight + 3) el.classList.remove("cr-pinned");
      if (!el.classList.contains("cr-pinned")) el.style.removeProperty("--journey");
      tick();
    }
    resize();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", resize);
    mq.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", resize);
      mq.removeEventListener("change", resize);
    };
  }, [editing]);
  function jump(i) {
    const el = ref.current;
    if (!el.classList.contains("cr-pinned")) {
      el.style.removeProperty("--journey");
      return set(i);
    }
    const target =
      el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - el.firstElementChild.offsetHeight) * i) / 3;
    if (window.lenis?.scrollTo) window.lenis.scrollTo(target, { duration: 1.25 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  }
  const [title, body, a, b] = flow[stage];
  return (
    <div ref={ref} className="cr-ride" style={{ "--step": stage }}>
      <div>
        <div className="cr-wrap">
          <div className="cr-stops">
            {flow.map((f, i) => (
              <button key={f[4]} aria-pressed={i === stage} onClick={() => jump(i)}>
                <span>{num(i)}</span>
                {f[4]}
              </button>
            ))}
          </div>
          <div className="cx-counter">
            <div className="cx-printer">
              <div className="cx-machine">
                <b>PixelGenix</b>
                <span>● ONLINE</span>
              </div>
              <div className="cx-paper">
                <div className="cx-slip">
                  <strong>STUDIO NORTH</strong>
                  <span>Aanya Mehta · #1048</span>
                  {flow.map((v, i) => (
                    <div key={v[4]} className="cx-line" data-complete={i <= stage}>
                      <b>
                        {num(i)} / {v[4]}
                      </b>
                      <span>
                        {v[2]} <Check />
                      </span>
                      <span>
                        {v[3]} <Check />
                      </span>
                    </div>
                  ))}
                  {stage === 3 && <div className="cx-stamp">WON</div>}
                </div>
              </div>
            </div>
            <div className="cx-message" key={stage}>
              <small>Demo / {num(stage)} of 04</small>
              <h3>{title}</h3>
              <p>{body}</p>
              <div>
                <Mail />
                {a}
              </div>
              <div>
                <CheckCircle2 />
                {b}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
function Digits({ text }) {
  return (
    <strong aria-label={text} className="cx-digits">
      {[...text].map((c, i) => (
        <span aria-hidden="true" key={i}>
          {/\d/.test(c) ? <i style={{ "--digit": Number(c), "--i": i }}>0123456789</i> : c}
        </span>
      ))}
    </strong>
  );
}
function Dashboard({ items }) {
  const [id, select] = useState(""),
    [week, choose] = useState(-1),
    [focus, set] = useState(2);
  const r = items.find((x) => x.id === id) || items[0],
    v = r.values.split(",").map(Number),
    t = r.trend.split(",").map(Number),
    max = Math.max(...t, 1),
    k = week < 0 ? t.length - 1 : Math.min(t.length - 1, week);
  const money = (n) => "₹" + n.toLocaleString("en-IN"),
    path = t
      .map((n, i) => (i ? "L" : "M") + (18 + (364 * i) / (t.length - 1)) + " " + (134 - (110 * n) / max))
      .join(" ");
  return (
    <div className="cr-console">
      <div className="cr-top">
        <strong>
          <ChartColumn />
          Sales overview
        </strong>
        <span>Sample data</span>
        <select
          aria-label="Reporting period"
          value={r.id}
          onChange={(e) => {
            select(e.target.value);
            choose(-1);
          }}
        >
          {items.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
            </option>
          ))}
        </select>
      </div>
      <div className="cr-stats">
        {metrics.map((m, i) => (
          <div key={m}>
            <span>{m}</span>
            <Digits text={i === 5 ? money(v[i]) : v[i].toLocaleString("en-IN")} />
          </div>
        ))}
      </div>
      <div className="cr-panels">
        <div>
          <b>Weekly revenue</b>
          <p>
            Week {k + 1} · {money(t[k])}
          </p>
          <svg viewBox="0 0 400 155" aria-label="Weekly revenue chart" role="img">
            {[24, 60, 97, 134].map((y) => (
              <path key={y} stroke="currentColor" opacity=".15" d={"M0 " + y + "H400"} />
            ))}
            <path d={path + "L382 134H18Z"} fill="#258cff22" />
            <path
              key={r.id}
              className="cr-plot"
              d={path}
              pathLength="1"
              stroke="#258eff"
              strokeWidth="5"
              fill="none"
              strokeLinejoin="round"
            />
            {t.map((n, i) => (
              <circle
                key={i}
                cx={18 + (364 * i) / (t.length - 1)}
                cy={134 - (110 * n) / max}
                r={k === i ? 10 : 6}
                fill={k === i ? "#ff782b" : "#258eff"}
                onPointerEnter={() => choose(i)}
              />
            ))}
          </svg>
          <div className="cr-weeks">
            {t.map((n, i) => (
              <button key={i} aria-pressed={k === i} onClick={() => choose(i)}>
                W{i + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="cr-funnel">
          <b>Lead funnel</b>
          <p>{v[0] ? Math.round((v[focus] * 1000) / v[0]) / 10 : 0}% of total leads</p>
          {[0, 2, 3].map((j, i) => (
            <button
              key={j}
              aria-pressed={focus === j}
              style={{ width: 60 + (40 * v[j]) / Math.max(1, v[0]) + "%" }}
              onClick={() => set(j)}
            >
              {["Total", "New", "Won"][i]} · {v[j]}
            </button>
          ))}
        </div>
        <div className="cr-team">
          <b>Team performance</b>
          <p>Conversions by owner</p>
          {r.team.split(",").map((s, i) => {
            const n = Number(s.trim().split(/\s+/).pop());
            return (
              <div key={i}>
                {s}
                <i style={{ width: (100 * n) / Math.max(1, v[3]) + "%" }} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
function Case({ r, editing }) {
  const dlg = useRef();
  const info = (
    <>
      <small>
        {r.demo ? "Demo · " : ""}
        {r.category}
      </small>
      <h3>{r.title}</h3>
      <p>
        <b>Challenge</b> · {r.description}
      </p>
      <p>
        <b>Solution</b> · {r.solution}
      </p>
      <p>{r.features}</p>
      <p>
        <b>Built with</b> · {r.tech}
      </p>
      {r.result && (
        <p>
          <b>Result</b> · {r.result}
        </p>
      )}
    </>
  );
  const pic = <img src={shot(r)} alt={r.title + " dashboard"} loading="lazy" />;
  return (
    <article className="cr-case">
      <div>{pic}</div>
      <div>
        {info}
        <button disabled={editing} className="cr-btn" onClick={() => dlg.current.showModal()}>
          View Case Study <ArrowUpRight />
        </button>
      </div>
      {!editing && (
        <dialog
          data-lenis-prevent=""
          ref={dlg}
          aria-label={r.title}
          onClick={(e) => {
            if (e.target === dlg.current) dlg.current.close();
          }}
        >
          <div>
            <button aria-label="Close" onClick={() => dlg.current.close()}>
              <X />
            </button>
            {pic}
            {info}
          </div>
        </dialog>
      )}
    </article>
  );
}
function Flight() {
  const [open, toggle] = useState(false);
  return (
    <div className="cx-mail">
      <button type="button" onClick={() => toggle(!open)} aria-label="Open or close envelope" aria-pressed={open}>
        <div className="cx-flap" />
        <div className="cx-letter">
          <b>Dear PixelGenix,</b>
          <span>Let’s talk about my CRM.</span>
          <svg viewBox="0 0 210 60">
            <path
              pathLength="1"
              d="M9 48Q61 -12 48 17T29 48T66 24Q39 65 77 30Q69 56 96 26T99 40Q116 23 142 32L39 53L199 41"
              fill="none"
              stroke="#1563d7"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="cx-pocket" />
        <span className="cx-seal">PG</span>
      </button>
    </div>
  );
}
export default function CRM({ part = "services", content = {}, title, contactUrl, editing = false }) {
  const ref = useRef(),
    pos = parts.findIndex((x) => x[0] === part),
    [, heading, key] = parts[pos] || [],
    items = part === "dashboard" ? rows(content, key).filter((r) => !reportError(r)) : rows(content, key);
  useEffect(() => {
    const el = ref.current;
    if (!el || editing) return;
    const children = [
      ...el.querySelectorAll(
        ".cr-desk,.cr-console,.cr-stages li,.cr-case,.cr-whylist li,details,.cx-mail,.cx-ticket,.cr-options button",
      ),
    ];
    let frame = 0;
    function draw() {
      frame = 0;
      for (const node of children) {
        const b = node.getBoundingClientRect(),
          p = clamp((innerHeight - b.top) / Math.min(innerHeight * 0.62, b.height * 0.65 + innerHeight * 0.18));
        node.style.setProperty("--reveal", p);
        node.classList.toggle("cr-on", p > 0.25);
      }
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener("scroll", tick, { passive: true });
        tick();
      } else window.removeEventListener("scroll", tick);
    });
    io.observe(el);
    window.addEventListener("resize", tick);
    tick();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      cancelAnimationFrame(frame);
    };
  }, [editing, part, items.length]);
  if (pos < 0 || (key && !items.length)) return null;
  const text = title || heading,
    words = text.split(" "),
    last = words.pop(),
    url = /^https?:\/\/|^\/(?!\/)/i.test(contactUrl) ? contactUrl : content.crmContact || "/services/contact-us";
  return (
    <section ref={ref} className={"pgcrm cr-" + part + (editing ? " cr-edit" : "")} data-no-motion="">
      <div className="cr-wrap">
        <header>
          <small>
            {num(Math.min(8, pos + 1))} /{" "}
            {
              [
                "Services",
                "Workspace",
                "Automation",
                "Analytics",
                "Industries",
                "Process",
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
        </header>
        {part === "services" && <Services items={items} editing={editing} />}
        {(part === "features" || part === "industries") &&
          (part === "industries" ? <Industries items={items} /> : <Desk items={items} />)}
        {part === "dashboard" && <Dashboard items={items} />}
        {part === "process" && (
          <ol className="cr-stages">
            {stages.map(([t, d], i) => (
              <li key={t} style={{ "--i": i }}>
                <span>{num(i)}</span>
                <div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
                <div aria-hidden="true">
                  <i>
                    <Check />
                  </i>
                </div>
              </li>
            ))}
          </ol>
        )}
        {part === "projects" && items.map((r) => <Case r={r} key={r.id} editing={editing} />)}
        {part === "why" && (
          <ul className="cr-whylist">
            {why.map((x) => (
              <li key={x}>
                <Check />
                {x}
              </li>
            ))}
          </ul>
        )}
        {part === "faq" &&
          faq.map(([q, a]) => (
            <details key={q} name="crm-faq">
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        {part === "cta" && (
          <>
            <div>
              <p>
                Bring every enquiry, conversation and follow-up into one place. Show us how your team works and
                we’ll plan a CRM around it.
              </p>
              <a className="cr-btn" href={editing ? undefined : url}>
                Plan my CRM <ArrowUpRight />
              </a>
            </div>
            <Flight />
          </>
        )}
      </div>
      {part === "automation" && <Journey editing={editing} />}
    </section>
  );
}
