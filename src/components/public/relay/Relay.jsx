"use client";
import { useState, useRef, useEffect } from "react";
import {
  Phone,
  PhoneCall,
  MessageCircle,
  AudioLines,
  ArrowUpRight,
  CheckCheck,
  Plane,
  ArrowRight,
  Plus,
  ChartNoAxesCombined,
  Check,
  RotateCcw,
} from "lucide-react";
import City from "./City";
import { parts, rows } from "./catalog";
import "./relay.css";
const data = [
  [
    "Where to",
    "next?",
    "Try the Jaipur travel desk. Pick an IVR option below, then scroll to follow your booking.",
  ],
  [
    "A ticket on",
    "WhatsApp.",
    "Send personal confirmations and timely updates to groups of customers who opted in.",
  ],
  [
    "A reminder by",
    "voice.",
    "Turn a scheduled update into a recorded reminder, with a simple way to request a callback.",
  ],
];
const channels = ["IVR", "WhatsApp", "Voice"],
  icons = { IVR: PhoneCall, WhatsApp: MessageCircle, Voice: AudioLines, Reports: ChartNoAxesCombined };
const choices = ["Airport pickup", "Hotel check-in", "City tour"],
  times = ["7:30 AM", "2:00 PM", "9:15 AM"];
const clamp = (v) => Math.max(0, Math.min(1, v));
function Wave() {
  return (
    <div className="rl-wave" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => (
        <i
          key={i}
          style={{
            height: 20 + 74 * Math.abs(Math.sin(i * 33.23) * Math.cos(i * 0.13)) + "%",
            animationDelay: -i * 0.086 + "s",
          }}
        />
      ))}
    </div>
  );
}
function Story({ editing, title, hero }) {
  const ref = useRef(),
    [n, set] = useState(0),
    [choice, pick] = useState(0),
    Heading = hero ? "h2" : "h1";
  useEffect(() => {
    const el = ref.current,
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      if (!el.classList.contains("rl-pinned")) return;
      const r = el.getBoundingClientRect(),
        p = 2 * clamp(-r.top / Math.max(1, r.height - el.firstElementChild.offsetHeight));
      el.style.setProperty("--travel", p);
      el.style.setProperty("--twist", Math.sin(p * Math.PI * 2));
      el.style.setProperty("--lift", Math.sin(p * Math.PI) ** 2);
      set(Math.round(p));
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      el.classList.toggle("rl-pinned", !editing && !mq.matches && innerHeight >= 570);
      if (el.firstElementChild.scrollHeight > innerHeight + 4) el.classList.remove("rl-pinned");
      tick();
    }
    let layout = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(layout);
      layout = requestAnimationFrame(resize);
    });
    ro.observe(el.querySelector(".rl-frame"));
    resize();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", resize);
    mq.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      cancelAnimationFrame(layout);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", resize);
      mq.removeEventListener("change", resize);
    };
  }, [editing]);
  function jump(i) {
    const el = ref.current;
    if (!el.classList.contains("rl-pinned")) return set(i);
    const top =
      scrollY +
      el.getBoundingClientRect().top +
      (i * (el.offsetHeight - el.firstElementChild.offsetHeight)) / 2;
    if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1.3 });
    else window.scrollTo({ top, behavior: "smooth" });
  }
  return (
    <section
      className={"pg-relay rl-story" + (editing ? " rl-edit" : "")}
      ref={ref}
      data-scene={n}
      data-no-motion=""
    >
      <div className="rl-stage">
        <div className="rl-frame">
          <div className="rl-copy">
            <Heading>{title}</Heading>
            <div key={n} className="rl-lines" aria-live="polite">
              <div>
                {data[n][0]} <em>{data[n][1]}</em>
              </div>
              <p>{data[n][2]}</p>
            </div>
            <div className="rl-keys" aria-label="Select a sample booking">
              {choices.map((v, i) => (
                <button type="button" key={v} aria-pressed={choice === i} onClick={() => pick(i)}>
                  <b>{i + 1}</b>
                  {v}
                </button>
              ))}
            </div>
            <div className="rl-tabs">
              {channels.map((c, i) => (
                <button type="button" key={c} aria-pressed={n === i} onClick={() => jump(i)}>
                  0{i + 1} <strong>{c}</strong>
                </button>
              ))}
            </div>
          </div>
          <City n={n} choice={choice} editing={editing}>
            <div className={["ds-call", "rl-bubbles", "rl-note"][n]} key={choice + "-" + n}>
              {n === 0 ? <PhoneCall /> : n === 1 ? <MessageCircle /> : <AudioLines />}
              <div>
                <span>
                  {["IVR · Option " + (choice + 1), "WhatsApp · Confirmed", "Voice · Transcript"][n]}
                </span>
                <b>
                  {choices[choice]}
                  {n > 0 && " · " + times[choice]}
                </b>
                {n === 2 && (
                  <>
                    <Wave />
                    <span>Press 1 to confirm.</span>
                  </>
                )}
              </div>
            </div>
          </City>
        </div>
      </div>
    </section>
  );
}
function Services({ items, editing }) {
  const ref = useRef();
  useEffect(() => {
    if (editing) return;
    const el = ref.current,
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      if (mq.matches || innerWidth < 951) return;
      const b = el.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return;
      const progress = clamp((innerHeight * 0.47 - b.top) / b.height);
      set(Math.min(items.length - 1, Math.floor(progress * items.length)));
    }
    function step() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    window.addEventListener("scroll", step, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", step);
    };
  }, [items.length, editing]);

  const [selected, set] = useState(0);
  const index = Math.min(selected, items.length - 1);
  return (
    <div className="ds-counter" ref={ref}>
      <div className="rl-list">
        {items.map((r, i) => {
          const Icon = icons[r.channel] || Phone;
          return (
            <div key={r.id} data-open={index === i}>
              <button type="button" aria-pressed={index === i} onClick={() => set(i)}>
                <Icon />
                {r.title}
                <Plus />
              </button>
            </div>
          );
        })}
      </div>
      <div className="ds-pass" key={items[index]?.id} aria-live="polite">
        <small>PIXELGENIX &nbsp;/&nbsp; {items[index]?.channel}</small>
        <div className="ds-run">
          <b>JAI</b>
          <Plane />
          <b>0{index + 1}</b>
        </div>
        <h3>{items[index]?.title}</h3>
        <p>{items[index]?.description}</p>
        <div className="ds-stub">
          <i />
          SERVICE &nbsp; {index + 1} / {items.length}
        </div>
      </div>
    </div>
  );
}
const groups = [
  ["All subscribers", "Your travel schedule is now available."],
  ["Pickup guests", "Your driver will meet you at Gate 2."],
  ["Tour guests", "The city tour starts at Hawa Mahal."],
];
function Audience({ editing }) {
  const ref = useRef();
  useEffect(() => {
    if (editing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          play((n) => n || 1);
          io.disconnect();
        }
      },
      { threshold: 0.62 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [editing]);
  const [group, set] = useState(1),
    [run, play] = useState(0);
  return (
    <div className="rl-demo">
      <div>
        <p>
          Try a WhatsApp broadcast with a sample list of 60 opted-in travellers. Choose who gets the update.
        </p>
        <div className="rl-choices">
          {groups.map(([name], i) => (
            <button
              type="button"
              key={name}
              aria-pressed={group === i}
              onClick={() => {
                set(i);
                play(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <blockquote>{groups[group][1]}</blockquote>
        <button className="rl-go" type="button" onClick={() => play(run + 1)}>
          {run ? "Replay preview" : "Preview broadcast"}
          {run ? <RotateCcw /> : <ArrowRight />}
        </button>
      </div>
      <div className="rl-cluster" ref={ref}>
        <div className="rl-people" key={run + "-" + group}>
          {Array.from({ length: 60 }, (_, i) => {
            const match = !group || i % 3 === group - 1;
            return (
              <span
                key={i}
                data-match={match}
                data-sent={!!run && match}
                style={{ "--i": Math.floor(i / 10) + (i % 10), "--row": Math.floor(i / 10), "--col": i % 10 }}
              >
                {run && match ? (
                  <>
                    <Plane />
                    <Check />
                  </>
                ) : (
                  String.fromCharCode(65 + ((i * 7) % 26))
                )}
              </span>
            );
          })}
        </div>
        <small aria-live="polite">{group ? 20 : 60} recipients selected · Simulation only</small>
      </div>
    </div>
  );
}
function Industries({ items }) {
  const [index, set] = useState(0),
    r = items[Math.min(index, items.length - 1)],
    Icon = icons[r.channel] || MessageCircle;
  return (
    <div className="rl-examples">
      <div>
        {items.map((v, i) => (
          <button type="button" key={v.id} aria-pressed={r === v} onClick={() => set(i)}>
            {v.title}
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <article key={r.id} aria-live="polite">
        <small>
          <Icon />
          {r.channel} example
        </small>
        {r.channel === "Voice" && <Wave />}
        <p>{r.description}</p>
      </article>
    </div>
  );
}
const steps = [
  ["Plan", "Choose the event, the audience and the handoff to your team."],
  ["Write", "Prepare call prompts, message templates and language options."],
  ["Connect", "Link your phone system, messaging provider and CRM."],
  ["Rehearse", "Test the menu, replies and opt-outs with your team."],
  ["Launch", "Review delivery and response logs, then refine the flow."],
];
export default function Relay({ content = {}, part = "story", editing = false, title, contactUrl }) {
  const el = useRef(),
    pos = parts.findIndex((v) => v[0] === part),
    [, heading, key] = parts[pos] || [],
    items = rows(content, key);
  useEffect(() => {
    const node = el.current;
    if (!node || editing || !["process", "cta"].includes(part)) return;
    let frame = 0;
    function draw() {
      frame = 0;
      if (part === "cta") {
        const rect = node.getBoundingClientRect();
        node.style.setProperty(
          "--flight",
          clamp((innerHeight - rect.top) / Math.min(rect.height, innerHeight)),
        );
        return;
      }
      const r = node.querySelector("ol").getBoundingClientRect();
      const p = clamp((innerHeight * 0.65 - r.top) / r.height);
      node.style.setProperty("--progress", p);
      node
        .querySelectorAll("li:not(.ds-fly)")
        .forEach((li, i) => li.classList.toggle("rl-current", i === Math.min(4, Math.floor(p * 5))));
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    tick();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      cancelAnimationFrame(frame);
    };
  }, [part, editing]);
  if (pos < 0 || (key && !items.length && !editing)) return null;
  if (!pos)
    return (
      <Story
        title={title || heading}
        editing={editing}
        hero={content.design?.sections?.some((s) => s.blocks?.some((b) => b.type === "video"))}
      />
    );
  const url = /^(https?:\/\/|\/(?!\/))/i.test(contactUrl)
    ? contactUrl
    : content.relayContact || "/services/contact-us";
  return (
    <section ref={el} className={"pg-relay rl-" + part} data-no-motion="">
      {part === "cta" && (
        <div className="ds-sky" aria-hidden="true">
          <div className="ds-final">
            <svg viewBox="0 0 180 110">
              <path fill="#ff7e2d" d="M0 7L180 28L20 108L37 61Z" />
              <path d="M0 7L180 28L37 61Z" fill="#ffcf75" />
              <path fill="#bb3614" d="M37 61L180 28L77 71L49 97Z" />
              <path fill="#ffe7ad" d="M49 97L64 68L180 28Z" />
            </svg>
          </div>
          {Array.from({ length: 13 }, (_, i) => (
            <Plane
              key={i}
              style={{ "--i": i, "--top": ((i * 31) % 100) + "%", "--size": ((i % 5) + 1) * 13 + "px" }}
            />
          ))}
        </div>
      )}
      <div className="rl-wrap">
        <small>
          0{pos + 1} &nbsp;/&nbsp;{" "}
          {["", "Solutions", "Campaign demo", "Industries", "Our process", "FAQ", "Get in touch"][pos]}
        </small>
        <h2>{title || heading}</h2>
        {key && !items.length ? (
          <p>Add entries in {heading} to show this section.</p>
        ) : (
          <>
            {part === "services" && <Services items={items} editing={editing} />}
            {part === "audience" && <Audience editing={editing} />}
            {part === "industries" && <Industries items={items} />}
            {part === "process" && (
              <ol>
                <li className="ds-fly" aria-hidden="true">
                  <Plane />
                </li>
                {steps.map(([t, d], i) => (
                  <li key={t}>
                    <b>0{i + 1}</b>
                    <div>
                      <h3>{t}</h3>
                      <p>{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {part === "faq" &&
              items.map((r) => (
                <details name="pg-relay-faq" key={r.id}>
                  <summary>
                    {r.title}
                    <Plus />
                  </summary>
                  <p>{r.description}</p>
                </details>
              ))}
            {part === "cta" && (
              <a className="rl-go" href={editing ? undefined : url}>
                Discuss your project <ArrowUpRight />
              </a>
            )}
          </>
        )}
      </div>
    </section>
  );
}
