"use client";
import { useState } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";

export function Briefs({ items, base, title }) {
  const [index, pick] = useState(0);
  if (!items.length) return null;
  const i = index % items.length,
    b = items[i];
  const num = (n) => String(n).padStart(2, "0");
  return (
    <section id="briefs" className="ix-pad fw">
      <div className="ix-label">Projects & practical experience</div>
      <h2>
        {title || (
          <>
            Try a <em>project brief.</em>
          </>
        )}
      </h2>
      <div className="fw-shell">
        <div className="fw-index" data-lenis-prevent="">
          {items.map((x, j) => (
            <button
              type="button"
              key={x.id}
              aria-pressed={i === j}
              onClick={() => pick(j)}
            >
              <span>{num(j + 1)}</span>
              {x.title}
              <ArrowUpRight />
            </button>
          ))}
        </div>
        <div className="fw-page">
          <div className="fw-toolbar">
            <span>
              BRIEF　{num(i + 1)} / {num(items.length)}
            </span>
            {items.length > 1 && (
              <div>
                <button
                  type="button"
                  aria-label="Previous brief"
                  onClick={() => pick((i + items.length - 1) % items.length)}
                >
                  <ArrowLeft />
                </button>
                <button
                  type="button"
                  aria-label="Next brief"
                  onClick={() => pick((i + 1) % items.length)}
                >
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
          <div aria-live="polite">
            <div key={b.id} className="fw-sheet">
              {b.image?.url && (
                <img src={b.image.url} loading="lazy" alt={b.title} />
              )}
              <h3>{b.title}</h3>
              <p>{b.summary}</p>
              {b.deliverable && (
                <>
                  <h4>What to deliver</h4>
                  <p>{b.deliverable}</p>
                </>
              )}
              {!!b.skills?.length && (
                <div className="ix-tags">
                  {b.skills.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              )}
              {b.role && (
                <a href={base + "/" + b.role}>
                  View opportunity <ArrowUpRight />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Fox() {
  return (
    <g className="fw-fox">
      <defs>
        <linearGradient id="fwCoat" x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="#ffcf6e" />
          <stop offset=".34" stopColor="#fa7719" />
          <stop offset=".8" stopColor="#c23d09" />
          <stop offset="1" stopColor="#672115" />
        </linearGradient>
        <linearGradient id="fwWhite" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#ecbd91" />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="0" rx="24" ry="3" fill="#02132e" opacity=".35" />
      <g transform="translate(-1 -1) scale(.85)">
        <g className="fw-tail">
          <path
            fill="url(#fwCoat)"
            d="M-14-23Q-23-27-34-16Q-43-6-56-14Q-51-2-43-1L-47 0Q-32 5-23-10L-24-6L-14-17Z"
          />
          <path
            fill="url(#fwWhite)"
            d="M-56-14Q-48-8-39-12L-42-9L-37-10L-40-6L-34-7L-36 0Q-41 2-47 0L-43-1Q-51-2-56-14"
          />
        </g>
        <path
          fill="#582620"
          d="M-15-17L-7-8L-9 0H-2L-5-3L-1-13ZM6-18L14-2L20-1L17-5L15-19Z"
        />
        <g className="fw-chest">
          <path
            fill="url(#fwCoat)"
            d="M-22-11Q-26-31-5-28Q11-26 17-40L24-25Q21-9 11-8L-3-13Q-15-10-22-11"
          />
          <path
            fill="url(#fwWhite)"
            d="M13-28Q9-21 11-14L12-17L14-9L19-15L18-11Q26-19 25-29Z"
          />
          <g className="fw-back-leg">
            <path
              fill="url(#fwCoat)"
              d="M-21-21Q-12-28-9-17L-17-7L-18-1H-23L-22-10Z"
            />
            <path fill="#301c23" d="M-22-10L-17-9L-19-3Q-14-2-15 0H-24Z" />
          </g>
          <g className="fw-front-leg">
            <path fill="url(#fwCoat)" d="M6-16L13-15L10-2L5-3Z" />
            <path fill="#301c23" d="M6-9L11-10L9-3Q15-2 14 0H5Z" />
          </g>
          <g className="fw-head">
            <path fill="#8e310e" d="M20-37L30-52L29-34" />
            <path
              fill="url(#fwCoat)"
              d="M8-26L11-38L10-54Q17-50 21-42Q30-42 33-33L43-29L39-25L23-21Z"
            />
            <path fill="#4e251c" d="M12-50L14-39L19-42Z" />
            <path
              fill="url(#fwWhite)"
              d="M9-31L17-30L15-33L25-30L31-32Q35-28 41-29Q38-25 32-25L20-19L11-25L15-25Z"
            />
            <path
              stroke="#402526"
              fill="none"
              strokeWidth="1"
              d="M33-26Q37-26 40-28"
            />
            <path fill="#111925" d="M39-30Q46-32 42-27L40-27Z" />
            <g className="fw-eye">
              <path fill="#301c17" d="M25-36L31-35Q30-30 25-36" />
              <circle cx="29" cy="-34.5" r=".72" fill="white" />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}
