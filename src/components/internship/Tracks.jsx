"use client";
import { useState, useId } from "react";
import { ArrowUpRight } from "lucide-react";
import "./tracks.css";

const palettes = [
  ["#d9edff", "#1456ff", "#001778", "#7eefff"],
  ["#eee6ff", "#9451ff", "#350089", "#ffc4fc"],
  ["#d2f5f2", "#02afaa", "#00376d", "#a0fff5"],
  ["#ffebd9", "#ff722a", "#a5190a", "#ffdf7f"],
];
function Glass({ kind }) {
  const uid = "glass" + useId().replace(/[^a-z0-9]/gi, "");
  const [, mid, deep, shine] = palettes[kind];
  const layers = [13, 30, 16, 36][kind];
  return (
    <svg viewBox="0 0 240 260" aria-hidden="true">
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="1" y2=".68">
          {[
            [0, shine],
            [0.16, "white"],
            [0.22, mid],
            [0.5, deep],
            [0.74, mid],
            [0.87, shine],
            [1, mid],
          ].map(([offset, color]) => (
            <stop key={offset} offset={offset} stopColor={color} />
          ))}
        </linearGradient>
        <radialGradient id={uid + "s"}>
          <stop stopColor={deep} stopOpacity=".45" />
          <stop offset="1" stopColor={mid} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="224" rx="97" ry="17" fill={"url(#" + uid + "s)"} />
      <g transform="translate(120 125)">
        {Array.from({ length: layers }, (_, i) => {
          const t = i / (layers - 1);
          const transform = [
            "translate(0 " +
              (62 - t * 124) +
              ") scale(1 .45) rotate(" +
              (45 + t * 64) +
              ")",
            "rotate(" + i * 6 + ")",
            "translate(" +
              (-70 + t * 140) +
              " " +
              (43 - t * 71 + 22 * Math.sin(t * 6.28)) +
              ") skewY(-24)",
            "rotate(" + 10 * i + ") translate(58 0) rotate(" + i * 5 + ")",
          ][kind];
          return (
            <g key={i} transform={transform}>
              <g
                className="tr-slice"
                style={{
                  "--lag": i * 12 + "ms",
                  "--twist": t * 65 - 25 + "deg",
                  "--shift": t * 26 - 13 + "px",
                }}
                fill={"url(#" + uid + ")"}
                fillOpacity={kind === 0 ? 0.82 : 0.94}
                stroke="white"
                strokeOpacity=".72"
                strokeWidth={kind === 0 ? 1.7 : 0.75}
              >
                {kind === 0 ? (
                  <rect x="-69" y="-69" width="138" height="138" rx="22" />
                ) : kind === 1 ? (
                  <ellipse rx="93" ry="34" />
                ) : kind === 2 ? (
                  <rect x="-11" y="-59" width="22" height="118" rx="10" />
                ) : (
                  <rect x="-41" y="-34" width="82" height="68" rx="25" />
                )}
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
function kindFor(title, i) {
  return /market|social|content/i.test(title)
    ? 3
    : /design|ui\b|ux\b/i.test(title)
      ? 1
      : /data|analytic|machine/i.test(title)
        ? 2
        : /develop|program|web/i.test(title)
          ? 0
          : i % 4;
}
export default function Tracks({ roles, base, heading }) {
  const [onlyOpen, setOpen] = useState(false);
  const open = roles.filter((r) => r.open);
  return (
    <section id="roles" className="ix-pad pg-tracks">
      <div className="ix-label">Internship opportunities</div>
      <div className="tr-heading">
        <h2>
          {heading || (
            <>
              Choose your <em>track.</em>
            </>
          )}
        </h2>
        {!!roles.length && (
          <div
            className="tr-filter"
            role="group"
            aria-label="Filter opportunities"
          >
            {["All tracks", "Open now"].map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={onlyOpen === !!i}
                onClick={() => setOpen(!!i)}
              >
                {label} <span>{i ? open.length : roles.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="tr-grid" aria-live="polite">
        {(!roles.length || (onlyOpen && !open.length)) && (
          <p>
            {roles.length
              ? "No applications are open right now. Select All tracks to explore what you can learn."
              : "No opportunities listed yet."}
          </p>
        )}
        {roles.map((r, i) => {
          if (onlyOpen && !r.open) return null;
          const k = kindFor(r.title, i);
          return (
            <a
              key={r.id}
              className="tr-card"
              href={base + "/" + r.id}
              style={{ "--tint": palettes[k][0], "--order": i % 4 }}
            >
              <div className={"tr-art tr-art-" + k} aria-hidden="true">
                <span>PG / {String(i + 1).padStart(2, "0")}</span>
                {r.image?.url ? (
                  <img src={r.image.url} alt="" loading="lazy" />
                ) : (
                  <Glass kind={k} />
                )}
              </div>
              <div className="tr-body">
                <div className="tr-status" data-open={!!r.open}>
                  {r.open ? "Applications open" : "Applications closed"}
                </div>
                <h3>{r.title}</h3>
                <p>{r.summary}</p>
                <div className="tr-skills">
                  {r.skills.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <div className="tr-cta">
                  View opportunity <ArrowUpRight />
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
