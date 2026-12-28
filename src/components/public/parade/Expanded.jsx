import { useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  ShoppingBag,
  Stethoscope,
  GraduationCap,
  Building2,
  Factory,
  Plane,
  Check,
  Download,
  Copy,
  Compass,
  PenTool,
  CodeXml,
  Rocket,
  LifeBuoy,
} from "lucide-react";
import { parts } from "./catalog";
import Scene from "./Scene";
import { records, symbols } from "./content";
const matcher = (words) => ({
  test: (text) =>
    String(words || "")
      .split(",")
      .some(
        (w) => w.trim() && text.toLowerCase().includes(w.trim().toLowerCase()),
      ),
});
function Links({ items, re, editing }) {
  const matches = items
    .filter((s) => re.test(s.name + " " + s.href))
    .slice(0, 4);
  return (
    <div className="ex-links">
      {matches.map((s) => (
        <a key={s.id} href={editing ? undefined : s.href}>
          {s.name}
          <ArrowUpRight size={17} />
        </a>
      ))}
    </div>
  );
}
function Picker({ industry, title, ...props }) {
  const [n, pick] = useState(0),
    list = props.rows.map((r) =>
      industry
        ? [
            r.title,
            symbols[r.icon] || Building2,
            r.heading,
            r.body,
            r.line,
            matcher(r.tags),
          ]
        : [r.title, r.body, matcher(r.tags)],
    ),
    [, Icon, h, body, line, re] = list[n] || list[0];
  return (
    <div className={"pd-wrap ex-picker " + (industry ? "ex-sectors" : "")}>
      <div>
        <small>
          {industry ? "Industry solutions" : "Find your starting point"}
        </small>
        <h2>{title}</h2>
        <div className="ex-picks">
          {list.map(([label, I], i) => (
            <button
              key={props.rows[i].id}
              type="button"
              aria-pressed={i === n}
              onClick={() => pick(i)}
            >
              {industry && <I size={19} />}
              {label}
              {!industry && <ArrowRight size={20} />}
            </button>
          ))}
        </div>
      </div>
      <div key={n} className="ex-result">
        {industry ? (
          <>
            <Icon size={64} strokeWidth={1.3} />
            <h3>{h}</h3>
            <p>{body}</p>
            <strong>{line}</strong>
          </>
        ) : (
          <>
            <small>Suggested plan　 /　 0{n + 1}</small>
            <h3>{list[n][0]}</h3>
            <p>{list[n][1]}</p>
          </>
        )}
        <Links {...props} re={industry ? re : h} />
      </div>
    </div>
  );
}
function Process({ title, editing, rows }) {
  const ref = useRef();
  useEffect(() => {
    if (editing) return;
    const nodes = [...ref.current.children];
    let frame;
    function draw() {
      frame = 0;
      for (const el of nodes) {
        const r = el.getBoundingClientRect();
        el.style.setProperty(
          "--advance",
          Math.max(0, Math.min(1, (innerHeight * 0.62 - r.top) / r.height)),
        );
      }
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
    };
  }, [editing]);
  return (
    <div className="pd-wrap ex-split">
      <div>
        <small>From brief to launch</small>
        <h2>{title}</h2>
      </div>
      <div ref={ref}>
        {rows
          .map((r) => [symbols[r.icon] || Compass, r.title, r.body])
          .map(([I, name, body], i) => (
            <div key={rows[i].id} className="ex-step">
              <i />
              <span>
                <I />
              </span>
              <small>Phase 0{i + 1}</small>
              <h3>{name}</h3>
              <p>{body}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
function Brief({ items, title, editing }) {
  const [chosen, choose] = useState([]),
    [goal, set] = useState(""),
    [msg, say] = useState(""),
    [time, when] = useState("Flexible");
  const text = [
    "PixelGenix project enquiry",
    "Services: " +
      (items
        .filter((s) => chosen.includes(s.id))
        .map((s) => s.name)
        .join(", ") || "Please recommend a service"),
    "Goal: " + (goal.trim() || "To discuss"),
    "Target launch: " + time,
  ].join("\n");
  return (
    <div className="pd-wrap ex-split" onChange={() => say("")}>
      <div>
        <small>Plan your project</small>
        <h2>{title}</h2>
        <p>
          Pick the services you’re considering. Copy your brief into the contact
          form or download it for your team.
        </p>
        <label>
          What would you like to achieve?
          <textarea
            maxLength={700}
            placeholder="We need to connect our online orders to stock in two stores."
            value={goal}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <label>
          Target launch
          <select value={time} onChange={(e) => when(e.target.value)}>
            {[
              "Flexible",
              "Within a month",
              "In 1–3 months",
              "In 3–6 months",
              "Later this year",
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="ex-sheet">
        <strong>Choose services</strong>
        <div className="ex-picks">
          {items.map((s) => (
            <button
              type="button"
              aria-pressed={chosen.includes(s.id)}
              key={s.id}
              onClick={() => {
                say("");
                choose(
                  chosen.includes(s.id)
                    ? chosen.filter((x) => x !== s.id)
                    : [...chosen, s.id],
                );
              }}
            >
              {chosen.includes(s.id) ? <Check size={15} /> : <Plus size={15} />}
              {s.name}
            </button>
          ))}
        </div>
        <div className="ex-actions">
          <button
            type="button"
            disabled={editing}
            className="pd-go"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                say(
                  "Copied. Choose Let’s talk below and paste your brief into the form.",
                );
              } catch {
                say(
                  "Clipboard unavailable. Download the brief or copy the text below.",
                );
              }
            }}
          >
            <Copy size={18} /> Copy brief
          </button>
          <button
            type="button"
            disabled={editing}
            className="ex-link"
            onClick={() => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([text], { type: "text/plain" }),
              );
              a.download = "PixelGenix-brief.txt";
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 2000);
              say("Brief downloaded.");
            }}
          >
            <Download size={18} /> Download
          </button>
        </div>
        <p role="status">{msg}</p>
        {msg.startsWith("Clipboard") && (
          <textarea aria-label="Your brief" readOnly value={text} />
        )}
        <p>Nothing is sent until you submit the contact form.</p>
      </div>
    </div>
  );
}
export default function Expanded(props) {
  const { part, editing } = props,
    title = props.title || parts.find(([k]) => k === part)?.[1],
    rows = records(part, props.data).filter((r) => r.enabled !== false),
    all = { ...props, title, rows };
  if (!rows.length && !["brief", "story"].includes(part))
    return editing ? (
      <p>No visible entries. Update this section in the admin tabs.</p>
    ) : null;
  const why = part === "why";
  return (
    <section
      className={"pg-pd ex ex-" + part + (editing ? " pd-edit" : "")}
      data-no-motion=""
    >
      {part === "story" ? (
        <Scene {...all} />
      ) : part === "industries" || part === "goals" ? (
        <Picker {...all} industry={part === "industries"} />
      ) : part === "brief" ? (
        <Brief {...all} />
      ) : part === "process" ? (
        <Process {...all} />
      ) : part === "faq" ? (
        <div className="pd-wrap ex-split">
          <div>
            <small>Before you start</small>
            <h2>{title}</h2>
          </div>
          <div>
            {rows
              .map((r) => [r.title, r.body])
              .map(([q, a], i) => (
                <details key={rows[i].id}>
                  <summary>
                    {q}
                    <Plus />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
          </div>
        </div>
      ) : (
        <div className="pd-wrap">
          <small>
            {why ? "The PixelGenix approach" : "Engagement options"}
          </small>
          <h2>{title}</h2>
          <div className="ex-grid">
            {rows
              .map((r) => [r.title, r.body])
              .map(([h, b], i) => (
                <article key={rows[i].id}>
                  <small>
                    0{i + 1} / {rows.length}
                  </small>
                  <h3>{h}</h3>
                  <p>{b}</p>
                </article>
              ))}
          </div>
        </div>
      )}
    </section>
  );
}
