"use client";
import { useState, useRef } from "react";
import {
  ArrowUpRight,
  X,
  Fingerprint,
  Bell,
  CreditCard,
  MapPin,
  MessagesSquare,
  PanelsTopLeft,
  Plug,
  ChartColumn,
  Blocks,
  MousePointer2,
  Gauge,
  ShieldCheck,
  Layers3,
  Headphones,
  Mountain,
  Activity,
  AudioLines,
} from "lucide-react";
const reasons = [
  [
    Blocks,
    "Custom-built solutions",
    "We start with how your team works, then build screens around the tasks your customers actually need.",
  ],
  [
    MousePointer2,
    "Modern, intuitive UI/UX",
    "Clear labels, familiar gestures and accessible controls help people find their way on the first visit.",
  ],
  [
    Gauge,
    "Performance and speed",
    "We measure launch time and scrolling on real devices, then trim heavy assets and unnecessary requests.",
  ],
  [
    ShieldCheck,
    "Secure development",
    "We plan access by role, protect sensitive data and check permissions on the server.",
  ],
  [
    Layers3,
    "Scalable architecture",
    "Separate modules let us add features or expand a busy service without rebuilding the whole app.",
  ],
  [
    Headphones,
    "Ongoing support",
    "After launch, we can monitor crashes, fix issues and adapt the app to new OS releases.",
  ],
];
const features = [
  [
    Fingerprint,
    "Secure Login & Authentication",
    "Sign in with a passkey",
    "Use your device to confirm your identity.",
    "Signed in securely",
  ],
  [
    Bell,
    "Push Notifications",
    "Stay in the loop",
    "Choose which order updates reach your phone.",
    "Delivery alerts enabled",
  ],
  [CreditCard, "Payment Gateway Integration", "Review your order", "2 tickets · ₹850", "Demo payment approved"],
  [MapPin, "GPS & Location Tracking", "Find your ride", "Pick a nearby meeting point.", "Hawa Mahal · 4 min away"],
  [
    MessagesSquare,
    "Real-time Chat",
    "Message your guide",
    "Can we meet at the east gate?",
    "Guide replied · See you there!",
  ],
  [PanelsTopLeft, "Admin Dashboard", "Manage bookings", "3 requests need your approval.", "3 bookings confirmed"],
  [
    Plug,
    "API Integration",
    "Sync your calendar",
    "Add this tour to your connected calendar.",
    "Saturday · 9:30 AM added",
  ],
  [
    ChartColumn,
    "Analytics & Reporting",
    "Weekly report",
    "Compare bookings by day and city.",
    "Sample report ready",
  ],
];
export function Reasons() {
  return (
    <>
      <small>08 / Our approach</small>
      <h2>
        Why Choose <em>Pixelgenix?</em>
      </h2>
      <div className="mp-reasons">
        {reasons.map(([Icon, name, d], i) => (
          <article key={name} style={{ "--n": i }}>
            <Icon />
            <h3>{name}</h3>
            <p>{d}</p>
          </article>
        ))}
      </div>
    </>
  );
}
export function Features() {
  const [index, set] = useState(0),
    [ok, finish] = useState(false);
  const [Icon, , title, text, result] = features[index];
  return (
    <>
      <small>09 / Interactive demo</small>
      <h2>
        App Features <em>&amp; Capabilities</em>
      </h2>
      <div className="mp-features">
        <div>
          {features.map(([I, name], i) => (
            <button
              key={name}
              aria-pressed={i === index}
              onClick={() => {
                set(i);
                finish(false);
              }}
            >
              <I />
              {name}
            </button>
          ))}
        </div>
        <div className="mp-device">
          <div className="mp-panel" key={index}>
            <small>Preview · 0{index + 1}</small>
            <Icon />
            <h3>{title}</h3>
            <p aria-live="polite">{ok ? result : text}</p>
            <button onClick={() => finish(!ok)}>
              {ok ? "Reset demo" : "Try demo"} <ArrowUpRight />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
function Art({ row: r }) {
  if (r.image?.url)
    return (
      <div className="mp-art">
        <img loading="lazy" alt={r.title + " app screenshot"} src={r.image.url} />
      </div>
    );
  const [Icon, label, value, note] = {
    hike: [Mountain, "Weekend trail", "Aravalli", "4.2 km · Easy"],
    pace: [Activity, "Today's run", "5.28 km", "26:14 · Morning"],
    beat: [AudioLines, "Now playing", "Afterglow", "01:38   /   03:12"],
  }[r.concept] || [Blocks, r.category, r.title, ""];
  return (
    <div className={"mp-art mp-" + r.concept} aria-hidden="true">
      <div className="mp-glass">
        <span>{label}</span>
        <b>{value}</b>
        <div className="mp-print">
          {r.concept === "hike" ? (
            <svg viewBox="0 0 200 160">
              <circle cx="131" cy="51" r="38" fill="#ffdc82" />
              <path fill="#53bcab" d="M0 93L57 34L92 77L125 55L200 120V160H0Z" />
              <path fill="#007d78" d="M0 65L78 124L165 66L200 99V160H0Z" />
              <path fill="#06474d" d="M0 117L88 142L200 108V160H0Z" />
            </svg>
          ) : r.concept === "pace" ? (
            <div className="mp-dial">
              <Activity />
            </div>
          ) : (
            Array.from({ length: 23 }, (_, i) => (
              <i key={i} style={{ height: 18 + Math.abs(Math.cos(i * 0.42) * Math.sin(i * 2.6)) * 80 + "%" }} />
            ))
          )}
        </div>
        <strong>
          <Icon />
          {note}
        </strong>
      </div>
    </div>
  );
}
function Card({ row, preview }) {
  const modal = useRef(null);
  return (
    <article className="mp-card">
      <Art row={row} />
      <div>
        <small>
          {row.concept ? "Concept · " : ""}
          {row.category}
        </small>
        <h3>{row.title}</h3>
        <p>{row.description}</p>
        <div className="mp-tags">
          {row.tech.split(",").map((t, i) => t.trim() && <span key={i}>{t.trim()}</span>)}
        </div>
        <button disabled={preview} onClick={() => modal.current.showModal()}>
          View Case Study <ArrowUpRight />
        </button>
      </div>
      {!preview && (
        <dialog
          ref={modal}
          aria-label={row.title + " case study"}
          data-lenis-prevent=""
          onClick={(e) => {
            if (e.target === modal.current) modal.current.close();
          }}
        >
          <div>
            <button aria-label="Close case study" onClick={() => modal.current.close()}>
              <X />
            </button>
            <small>
              {row.concept ? "Concept study" : "Case study"} / {row.category}
            </small>
            <h3>{row.title}</h3>
            <Art row={row} />
            <p>{row.study}</p>
            <strong>{row.concept ? "Proposed stack" : "Technologies"}</strong>
            <p>{row.tech}</p>
          </div>
        </dialog>
      )}
    </article>
  );
}
export function Projects({ rows, preview }) {
  return (
    <>
      <small>07 / Selected work</small>
      <h2>
        Featured Mobile <em>App Projects</em>
      </h2>
      <div className="mp-projects">
        {rows.map((row) => (
          <Card row={row} key={row.id} preview={preview} />
        ))}
      </div>
    </>
  );
}
