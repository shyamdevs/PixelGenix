import { request } from "../../../api";
import { useState, useRef, useEffect } from "react";
import {
  Send,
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
  const sending = useRef(false);
  const [status, update] = useState("idle");
  const busy = status === "sending",
    locked = editing || busy;
  const selected = items
    .filter((s) => chosen.includes(s.id))
    .map((s) => s.name)
    .join(", ");
  function reset() {
    if (busy) return;
    sending.current = false;
    say("");
    update("idle");
  }
  async function submit(event) {
    event.preventDefault();
    if (
      sending.current ||
      locked ||
      status === "sent" ||
      event.currentTarget.ownerDocument !== document
    )
      return;
    const fields = new FormData(event.currentTarget);
    const name = fields.get("name").trim(),
      email = fields.get("email").trim();
    if (!name || (!selected && !goal.trim())) {
      update("error");
      say(
        !name
          ? "Enter your name."
          : "Choose a service or describe your project goal.",
      );
      return;
    }
    sending.current = true;
    update("sending");
    say("");
    try {
      const result = await request("/messages", {
        method: "POST",
        body: JSON.stringify({
          channel: "form",
          formName: "All Service — Project brief",
          pagePath: window.location.pathname,
          name,
          email,
          answers: [
            { label: "Name", value: name, kind: "text" },
            { label: "Email", value: email, kind: "email" },
            {
              label: "Services",
              value: selected || "Please recommend a service",
            },
            { label: "Project goal", value: goal.trim() || "To discuss" },
            { label: "Target launch", value: time },
          ],
        }),
      });
      if (result?.ok !== true)
        throw new Error("Submission could not be confirmed. Please try again.");
      update("sent");
    } catch (error) {
      sending.current = false;
      update("error");
      say(
        error instanceof TypeError
          ? "Could not connect. Check your internet and try again."
          : error.message || "Could not send your brief. Please try again.",
      );
    }
  }
  const text = [
    "PixelGenix project enquiry",
    "Services: " + (selected || "Please recommend a service"),
    "Goal: " + (goal.trim() || "To discuss"),
    "Target launch: " + time,
  ].join("\n");
  return (
    <form
      className="pd-wrap ex-split"
      onSubmit={submit}
      onChange={reset}
      aria-busy={busy}
    >
      <div>
        <small>Plan your project</small>
        <h2>{title}</h2>
        <p>
          Choose a service or describe your goal. Submit your brief here and
          we’ll reply by email.
        </p>
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            placeholder="Full name"
            required
            maxLength={160}
            disabled={locked}
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
            maxLength={200}
            disabled={locked}
          />
        </label>
        <label>
          What would you like to achieve?
          <textarea
            disabled={locked}
            maxLength={700}
            placeholder="We need to connect our online orders to stock in two stores."
            value={goal}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <label>
          Target launch
          <select
            disabled={locked}
            value={time}
            onChange={(e) => when(e.target.value)}
          >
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
              disabled={locked}
              aria-pressed={chosen.includes(s.id)}
              key={s.id}
              onClick={() => {
                reset();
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
            className="pd-go"
            type="submit"
            disabled={locked || status === "sent"}
          >
            {status === "sent" ? <Check size={18} /> : <Send size={18} />}
            {busy
              ? "Sending…"
              : status === "sent"
                ? "Brief submitted"
                : "Submit brief"}
          </button>
          <button
            type="button"
            disabled={locked}
            className="ex-link"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                say("Brief copied.");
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
            disabled={locked}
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
        <p role="status">
          {status === "sent"
            ? "Thank you! Your brief was sent to PixelGenix."
            : busy
              ? "Sending your brief…"
              : ""}
        </p>
        {msg && <p role={status === "error" ? "alert" : "status"}>{msg}</p>}
        {msg.startsWith("Clipboard") && (
          <textarea aria-label="Your brief" readOnly value={text} />
        )}
      </div>
    </form>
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
