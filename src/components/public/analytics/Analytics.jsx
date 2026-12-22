"use client";
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  ArrowUpRight,
  X,
  Target,
  SlidersHorizontal,
  Layers,
  Lightbulb,
  LockKeyhole,
  LifeBuoy,
} from "lucide-react";
import { rows, parts, charts, goals, reasons, questions } from "./catalog";
import { Process, Finale } from "./Fields";
import { drive } from "./motion";
import { logo } from "./logos";
import "./analytics.css";
const seq = (n) => Array.from({ length: n }, (_, i) => i);
function Plot({ kind = 0 }) {
  const line = "M8 106 C42 106 42 53 79 74 S117 100 146 65 S185 40 200 51 S234 83 292 14";
  return (
    <svg className="pxd-chart" viewBox="0 0 300 130" fill="none" aria-hidden="true">
      {seq(6).map((i) => (
        <path key={i} stroke="currentColor" opacity=".14" d={"M5 " + (10 + i * 22) + "H295"} />
      ))}
      {kind === 0 && (
        <>
          <path d={line + "V120H8Z"} fill="currentColor" opacity=".15" />
          <path className="pxd-draw" pathLength="1" d={line} stroke="currentColor" strokeWidth="4" />
          <circle r="6" fill="#ff742d">
            <animateMotion path={line} dur="4s" repeatCount="indefinite" />
          </circle>
        </>
      )}
      {kind === 1 && (
        <>
          {seq(10).map((i) => {
            const h = 22 + i * 7 + 18 * Math.sin(i * 2.3);
            return (
              <rect
                key={i}
                className="pxd-grow"
                style={{ "--n": i }}
                fill={i === 6 ? "#ff793a" : "currentColor"}
                opacity={i % 2 ? 0.85 : 1}
                x={i * 29 + 9}
                y={116 - h}
                width="20"
                height={h}
                rx="6"
              />
            );
          })}
        </>
      )}
      {kind === 2 && (
        <>
          <path fill="currentColor" opacity=".15" d="M156 67L294 4V70Z" />
          <path
            d="M8 105L33 80L48 97L82 50L106 72L131 46L156 67"
            strokeWidth="4"
            stroke="currentColor"
            className="pxd-draw"
            pathLength="1"
          />
          <path
            d="M156 67L180 52L202 58L234 32L255 44L293 19"
            strokeDasharray="7 5"
            strokeWidth="4"
            stroke="#ff742d"
          />
          <circle cx="156" cy="67" r="7" fill="#ff742d" />
        </>
      )}
      {kind === 3 &&
        [50, 36, 22].map((r, i) => (
          <g key={r}>
            <circle cx="150" cy="65" r={r} stroke="currentColor" strokeWidth="10" opacity=".12" />
            <circle
              className="pxd-grow"
              style={{ "--n": i * 2 }}
              cx="150"
              cy="65"
              r={r}
              stroke={i === 1 ? "#ff7834" : "currentColor"}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={r * (5 - i * 0.9) + " 400"}
              transform="rotate(-90 150 65)"
            />
          </g>
        ))}
      {kind === 4 &&
        seq(114).map((i) => (
          <circle
            key={i}
            cx={61 + (i % 3) * 88 + Math.sin(i * 7) * Math.sqrt(i) * 4}
            cy={45 + (i % 3 === 1 ? 41 : 3) + Math.cos(i * 7) * Math.sqrt(i) * 3.5}
            r={2 + (i % 4) * 0.56}
            className="pxd-grow"
            style={{ "--n": i % 10 }}
            fill={i % 3 === 1 ? "#ff7439" : "currentColor"}
          />
        ))}
      {kind === 5 &&
        [22, 65, 108].map((y, i) => {
          const d = "M18 " + y + " C130 " + y + " 90 65 150 65 S200 " + (130 - y) + " 280 " + (130 - y);
          return (
            <g key={y}>
              <path d={d} stroke="currentColor" strokeWidth="3" />
              <circle cx="18" cy={y} r="8" fill="currentColor" />
              <circle cx="280" cy={130 - y} r="8" fill="currentColor" />
              <circle fill="#ff7c38" r="6">
                <animateMotion path={d} dur="3s" begin={-i + "s"} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}
    </svg>
  );
}
function Outcomes() {
  const [i, set] = useState(0);
  return (
    <div className="pxd-split">
      <div>
        {goals.map(([title], j) => (
          <button key={title} className="pxd-goal" aria-pressed={j === i} onClick={() => set(j)}>
            {title}
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <article key={i} className="pxd-report" aria-live="polite">
        <small>Illustrative view</small>
        <h3>{goals[i][2]}</h3>
        <Plot kind={[1, 5, 0, 2, 4, 3][i]} />
        <p>{goals[i][1]}</p>
      </article>
    </div>
  );
}
function Study({ r, editing }) {
  const ref = useRef(null),
    sample = !r.image?.url;
  const art = sample ? (
    <div className="pxd-dash">
      <small>Sample dashboard</small>
      <b>{r.title}</b>
      <Plot kind={[2, 1, 0][Number(r.example)] || 0} />
      <div>
        <Plot kind={3} />
        <Plot kind={4} />
      </div>
    </div>
  ) : (
    <img src={r.image.url} loading="lazy" alt={r.title + " dashboard"} />
  );
  return (
    <article className="pxd-study">
      <div className="pxd-screen">{art}</div>
      <div>
        <small>
          {sample ? "Illustrative · " : ""}
          {r.category}
        </small>
        <h3>{r.title}</h3>
        <p>{r.description}</p>
        <p>{r.solution}</p>
        <strong>{r.tech}</strong>
        {r.result && !sample && <p>{r.result}</p>}
        <button disabled={editing} onClick={() => ref.current.showModal()}>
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
            <button aria-label="Close case study" onClick={() => ref.current.close()}>
              <X />
            </button>
            <small>
              {sample ? "Illustrative · " : ""}
              {r.category}
            </small>
            <h3>{r.title}</h3>
            {art}
            {[
              ["Business problem", r.description],
              ["Solution", r.solution],
              ["Technologies", r.tech],
              ["Results", !sample && r.result],
            ].map(
              ([k, v]) =>
                v && (
                  <div key={k}>
                    <strong>{k}</strong>
                    <p>{v}</p>
                  </div>
                ),
            )}
          </div>
        </dialog>
      )}
    </article>
  );
}
function Tools({ items }) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  return (
    <div className="pxd-toolbox">
      {Array.from(groups, ([name, list]) => (
        <article key={name}>
          <h3>{name}</h3>
          <div>
            {list.map((r) => (
              <span key={r.id}>
                <img alt="" width="34" height="34" src={logo(r)} />
                {r.title}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
export default function Analytics({ part = "services", title, editing = false, content = {}, contactUrl }) {
  const ref = useRef(null),
    n = parts.findIndex((p) => p[0] === part),
    [, label, key] = parts[n] || [],
    items = key ? rows(content, key) : [];
  const hidden = n < 0 || (key && !items.length);
  useEffect(() => {
    const node = ref.current;
    if (!node || editing) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle("pxd-in", e.isIntersecting)),
      { rootMargin: "20px" },
    );
    node.querySelectorAll("article,details,.pxd-title").forEach((el) => io.observe(el));
    const stop = part === "process" || part === "cta" ? null : drive(node, part);
    return () => {
      io.disconnect();
      stop?.();
    };
  }, [part, editing, items.length, hidden]);
  if (hidden) return null;
  const words = (title || label).split(" "),
    end = words.splice(-Math.max(1, Math.floor(words.length * 0.4))).join(" ");
  const heading = (
    <header className="pxd-title">
      <small>
        0{Math.min(n + 2, 9)} /{" "}
        {
          [
            "Services",
            "Business outcomes",
            "Process",
            "Technology",
            "Industries",
            "Our work",
            "Our approach",
            "FAQ",
          ][n]
        }
      </small>
      <h2>
        {words.join(" ")} <em>{end}</em>
      </h2>
    </header>
  );
  return (
    <div className={"pxd pxd-" + part + (editing ? " pxd-edit" : "")} ref={ref} data-no-motion="">
      {part === "process" ? (
        <Process editing={editing} heading={heading} />
      ) : part === "cta" ? (
        <Finale
          editing={editing}
          title={title || label}
          href={
            /^https?:\/\/|^\/(?!\/)/i.test(contactUrl) ? contactUrl : content.dsContact || "/services/contact-us"
          }
        />
      ) : (
        <div className="pxd-wrap">
          {heading}
          {part === "services" && (
            <>
              <div className="pxd-grid">
                {items.map((r, i) => (
                  <article key={r.id} style={{ "--ix": i % 3 }}>
                    <div className="pxd-id">
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <i />
                    </div>
                    <div className="pxd-art">
                      {r.image?.url ? (
                        <img src={r.image.url} alt="" loading="lazy" />
                      ) : (
                        <Plot kind={Math.max(0, charts.indexOf(r.chart))} />
                      )}
                    </div>
                    <h3>{r.title}</h3>
                    <p>{r.description}</p>
                  </article>
                ))}
              </div>
              <div className="pxd-nav">
                <button data-by="-1" aria-label="Previous service">
                  ←
                </button>
                <div>
                  <i />
                </div>
                <output>01</output>
                <button data-by="1" aria-label="Next service">
                  →
                </button>
              </div>
            </>
          )}
          {part === "outcomes" && <Outcomes />}
          {part === "tools" && <Tools items={items} />}
          {part === "industries" && (
            <div className="pxd-sector">
              <div aria-hidden="true" className="pxd-radar">
                {seq(8).map((i) => (
                  <span key={i} style={{ "--i": i }}>
                    <i />
                  </span>
                ))}
                <b />
              </div>
              <div className="pxd-fold">
                {items.map((r, i) => (
                  <details key={r.id} open={editing || i === 0}>
                    <summary>
                      <span>0{i + 1}</span>
                      {r.title}
                      <Plus />
                    </summary>
                    <div>
                      {r.image?.url && <img src={r.image.url} alt="" loading="lazy" />}
                      <b>{r.heading}</b>
                      <p>{r.description}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}
          {part === "cases" && items.map((r) => <Study key={r.id} r={r} editing={editing} />)}
          {part === "why" && (
            <div className="pxd-grid">
              {reasons.map(([t, d], i) => {
                const Icon = [Target, SlidersHorizontal, Layers, Lightbulb, LockKeyhole, LifeBuoy][i];
                return (
                  <article key={t} style={{ "--ix": i % 3 }}>
                    <Icon />
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </article>
                );
              })}
            </div>
          )}
          {part === "faq" && (
            <div className="pxd-fold">
              {questions.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <Plus />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
