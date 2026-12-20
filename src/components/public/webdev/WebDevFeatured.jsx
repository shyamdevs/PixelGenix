"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  featuredItems,
  featuredSettings,
  sphereAngles,
} from "./featuredConfig";
import { mountShowcase } from "./featuredFx";
import "./webdevFeatured.css";

// Shown only until real featured projects are added: small gradient "website" pictures drawn inline (no image files to go missing).
const sampleImage = (i) => {
  const hue = (i * 47 + 200) % 360;
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 278 172'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0' stop-color='hsl(" + hue + ",80%,58%)'/><stop offset='1' stop-color='hsl(" + ((hue + 50) % 360) + ",80%,38%)'/></linearGradient></defs>" +
    "<rect width='278' height='172' fill='url(#g)'/><rect x='16' y='16' width='246' height='14' rx='7' fill='white' opacity='.35'/>" +
    "<rect x='16' y='48' width='130' height='18' rx='6' fill='white' opacity='.9'/><rect x='16' y='74' width='92' height='9' rx='4' fill='white' opacity='.55'/>" +
    "<rect x='16' y='112' width='72' height='44' rx='8' fill='white' opacity='.25'/><rect x='98' y='112' width='72' height='44' rx='8' fill='white' opacity='.25'/><rect x='180' y='112' width='82' height='44' rx='8' fill='white' opacity='.25'/></svg>";
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
};
const samples = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  title: "Design sample " + (i + 1),
  image: { url: sampleImage(i) },
}));
function Line({ text }) {
  const words = text.split(/\s+/);
  const accent = words.pop();
  return (
    <span style={{ "--fit": Math.min(1, 11 / text.length) }}>
      {words.join(" ")} <em>{accent}</em>
    </span>
  );
}

export default function WebDevFeatured({
  projects = [],
  settings: saved = {},
}) {
  const settings = featuredSettings(saved);
  const items = useMemo(() => {
    const valid = featuredItems(projects);
    return valid.length ? valid : samples;
  }, [projects]);
  const root = useRef(null);
  const [active, setActive] = useState(null);
  const itemShown = items[active];
  const touch = useRef(false);
  const count = items.length;
  const angles = useMemo(() => sphereAngles(Math.max(32, count)), [count]);
  useEffect(() => {
    if (root.current) return mountShowcase(root.current, () => setActive(null));
  }, [count, settings.enabled]);
  if (!settings.enabled) return null;
  const stop = settings.nightText.indexOf(".") + 1;
  return (
    <section
      className="wdf"
      ref={root}
      data-count={count}
      aria-label={settings.gridLabel}
    >
      <div className="wdf-stage" data-stage="">
        <div className="wdf-sky" />
        <div className="wdf-ambient" aria-hidden="true">
          <i className="wdf-blob b1" />
          <i className="wdf-blob b2" />
          <i className="wdf-blob b3" />
          <span className="wdf-grid" />
          {Array.from({ length: 14 }, (_, i) => (
            <b key={i} className="wdf-spark" style={{ "--i": i }} />
          ))}
        </div>
        <div className="wdf-inter" aria-hidden="true">
          <span className="wdf-chip">
            <i /> Our portfolio
          </span>
          <h3>
            <Line text={settings.gridLabel} />
          </h3>
          <p>
            <b>{count}</b> handpicked builds, fast, sharp and made to convert.
          </p>
          <div className="wdf-rails">
            {[0, 1].map((row) => (
              <div key={row} className="wdf-rail" data-dir={row ? "rev" : "fwd"}>
                <div className="wdf-track">
                  {Array.from({ length: 16 }, (_, k) => {
                    const it = items[(k + row * 3) % count];
                    return (
                      <span key={k} className="wdf-thumb">
                        <img src={it.image.url} alt="" loading="lazy" draggable={false} />
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <span className="wdf-cue">
            <i /> Keep scrolling
          </span>
        </div>
        <div className="wdf-head">
          <h2>
            <Line text={settings.line1} />
            <Line text={settings.line2} />
          </h2>
          <p>{settings.intro}</p>
        </div>
        {Array.from({ length: Math.max(12, count) }, (_, i) => {
          const item = items[i % count];
          return (
            <a
              key={i}
              data-panel=""
              tabIndex={0}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(i);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setActive(null);
              }}
              onPointerDown={(e) => {
                touch.current = e.pointerType !== "mouse";
              }}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible")) setActive(i);
              }}
              onBlur={() => setActive(null)}
              onClick={(e) => {
                if (touch.current && e.detail && active !== i) {
                  e.preventDefault();
                  setActive(i);
                }
                touch.current = false;
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setActive(null);
              }}
              className="wdf-card"
              href={item.liveUrl || undefined}
              target="_blank"
              rel="noreferrer"
              aria-label={item.title}
            >
              <img
                src={item.image.url}
                alt={item.title}
                draggable={false}
                loading="lazy"
              />
              {active === i && item.video?.url && (
                <video
                  key={item.video.url}
                  src={item.video.url}
                  poster={item.image.url}
                  muted
                  autoPlay
                  loop
                  playsInline
                  onError={(e) => {
                    e.currentTarget.hidden = true;
                  }}
                />
              )}
            </a>
          );
        })}
        <div className="wdf-bar" data-label="">
          <span>
            <small>[{count}]</small> {itemShown?.title || settings.gridLabel}
          </span>
          <div className="wdf-summary" aria-live="polite">
            {itemShown?.summary || itemShown?.category || ""}
          </div>
          {settings.ctaLink && (
            <a href={settings.ctaLink}>→ {settings.ctaText}</a>
          )}
        </div>
        <div className="wdf-night">
          <div className="wdf-steer">
            <div className="wdf-orb" aria-hidden="true">
              {angles.map(({ rx, ry }, i) => (
                <img
                  key={i}
                  src={items[i % count].image.url}
                  alt=""
                  loading="lazy"
                  style={{
                    transform:
                      "translate(-50%,-50%) rotateY(" +
                      ry +
                      "deg) rotateX(" +
                      rx +
                      "deg) translateZ(var(--radius))",
                  }}
                />
              ))}
            </div>
          </div>
          <p>
            <em>{settings.nightText.slice(0, stop)}</em>
            {settings.nightText.slice(stop)}
          </p>
          <span>↓ {settings.nightNote}</span>
        </div>
      </div>
    </section>
  );
}
