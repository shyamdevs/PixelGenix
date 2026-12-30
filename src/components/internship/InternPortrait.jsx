"use client";
import { useEffect, useRef, useState } from "react";
import {
  X,
  CalendarDays,
  Clock3,
  GraduationCap,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";
import "./internPortrait.css";

function date(value) {
  const d = new Date(value);
  return value && Number.isFinite(d.getTime())
    ? d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";
}
function Copy({ title, Icon, text }) {
  if (!text?.trim()) return null;
  return (
    <section className="ip-copy">
      <h4>
        <Icon size={20} aria-hidden="true" />
        {title}
      </h4>
      {text
        .trim()
        .split(/\n\s*\n/)
        .map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
    </section>
  );
}
export default function InternPortrait({ p, close }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = ref.current,
      root = document.documentElement,
      old = root.style.overflow,
      trigger = document.activeElement;
    el.showModal();
    root.style.overflow = "hidden";
    return () => {
      el.close();
      root.style.overflow = old;
      trigger?.focus?.({ preventScroll: true });
    };
  }, []);
  const completed = p.status === "Completed";
  const dates = [
    [Clock3, "Duration", p.duration],
    [CalendarDays, "Joined", date(p.start)],
    [GraduationCap, "Completed", completed && date(p.end)],
  ].filter((x) => x[2]);
  return (
    <dialog
      ref={ref}
      className="ip-dialog"
      aria-label={p.name}
      data-lenis-prevent=""
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <button
        type="button"
        aria-label="Close profile"
        onClick={close}
        className="ip-close"
      >
        <X size={18} />
      </button>
      <article className="ip-shell">
        <header className="ip-side">
          <svg className="ip-lines" viewBox="0 0 400 300" aria-hidden="true">
            {Array.from({ length: 19 }, (_, i) => (
              <path
                key={i}
                d={`M -40 ${215 + i * 9} C 148 ${360 + i * 6}, 198 ${70 + i * 12}, 478 ${95 + i * 14}`}
                fill="none"
                stroke="currentColor"
              />
            ))}
          </svg>
          <div className="ip-portrait">
            {p.photo && !failed ? (
              <>
                <img
                  className="ip-fill"
                  aria-hidden="true"
                  src={p.photo}
                  alt=""
                />
                <img
                  className="ip-photo"
                  alt={p.name}
                  src={p.photo}
                  onError={() => setFailed(true)}
                />
              </>
            ) : (
              <span>
                {p.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")}
              </span>
            )}
          </div>
          <div className="ip-name">
            <div className="ip-status" data-past={completed}>
              {completed ? "Completed" : "Currently interning"}
            </div>
            <h3>{p.name}</h3>
            <p>{p.title}</p>
            {p.linkedin && (
              <a href={p.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <ArrowUpRight />
              </a>
            )}
          </div>
        </header>
        <div
          className="ip-details"
          role="region"
          aria-label="Intern details"
          tabIndex={0}
          data-lenis-prevent=""
        >
          <div className="ip-label">Internship profile</div>
          <dl>
            {dates.map(([Icon, label, value]) => (
              <div key={label}>
                <dt>
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {!!p.skills?.length && (
            <div className="ip-skills">
              <h4>Skills</h4>
              <ul>
                {p.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          )}
          <Copy
            title="Learning journey"
            Icon={GraduationCap}
            text={p.journey}
          />
          <Copy
            title="Project work"
            Icon={BriefcaseBusiness}
            text={p.project}
          />
        </div>
      </article>
    </dialog>
  );
}
