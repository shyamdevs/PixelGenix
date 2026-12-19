"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  featuredItems,
  featuredSettings,
  sphereAngles,
} from "./featuredConfig";
import { mountShowcase } from "./featuredFx";
import "./webdevFeatured.css";

const samples = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  title: "Design sample " + (i + 1),
  image: { url: "/webdev-sky/" + i + ".webp" },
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
