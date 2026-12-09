"use client";
import { useEffect, useState } from "react";
import { safeHref } from "../../../code-sections/safeHref";
import PillArrow from "../PillArrow";
import FounderWord from "./FounderWord";
import cutOut from "./cutOut";

const initials = (name) =>
  String(name || "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

/**
 * One founder's whole scene: background, big word, picture and text. All scenes are stacked; `status` decides what each does:
 * "active" (on screen), "entering" (being wiped in), "leaving" (drifting out with an echo trail) or "idle" (hidden).
 */
export default function FounderLayer({ f, status }) {
  const source = f.personImage?.url || "";
  const [cut, setCut] = useState({ src: "", url: "", failed: false });
  // Remove the white background of the founder picture.
  useEffect(() => {
    if (!source || !f.cutout) return undefined;
    let alive = true,
      made = "";
    cutOut(source).then((url) => {
      made = url;
      if (alive) setCut({ src: source, url, failed: !url });
      else if (url) URL.revokeObjectURL(url);
    });
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [source, f.cutout]);

  const word = String(f.backText || "").trim();
  const shade = Math.min(90, Math.max(0, Number(f.overlay) || 0)) / 100;
  const wordAlpha =
    Math.min(100, Math.max(10, Number(f.backTextOpacity) || 95)) / 100;
  // The cut-out picture when ready; if it could not be cut out (CORS), a white background is blended away instead.
  const ready = f.cutout && cut.src === source && cut.url;
  const person = ready ? cut.url : source;
  const blend = f.cutout && source && cut.src === source && cut.failed;
  const waiting = f.cutout && source && !ready && !blend; // hold the picture back so a white box never flashes
  const href = f.buttonHref ? safeHref(f.buttonHref) : "";
  const photo = `absolute bottom-0 left-1/2 z-[2] h-[88%] max-w-[94%] -translate-x-1/2 object-contain object-bottom sm:h-[93%] ${blend ? "mix-blend-multiply" : "drop-shadow-[0_30px_50px_rgba(0,0,0,.35)]"}`;
  const off = status === "idle" || status === "leaving";

  return (
    <div
      aria-hidden={status === "idle" ? "true" : undefined}
      inert={off ? true : undefined}
      className={`fd-layer fd-${status}`}
    >
      <div
        aria-hidden="true"
        className="fd-bg absolute inset-0 bg-gradient-to-br from-pg-primary via-pg-navy to-pg-night"
      />
      {f.bgImage?.url && (
        <img
          src={f.bgImage.url}
          alt=""
          draggable={false}
          className="fd-bg absolute inset-0 size-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-pg-night"
        style={{ opacity: shade }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-pg-night/85 via-pg-night/35 to-transparent"
      />

      {word && (
        <FounderWord text={word} color={f.backTextColor} alpha={wordAlpha} />
      )}

      {status === "leaving" &&
        source &&
        [1, 2, 3].map((i) => (
          <img
            key={i}
            src={person}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`fd-ghost ${photo}`}
            style={{ "--i": i }}
          />
        ))}
      {source ? (
        <img
          src={person}
          alt={f.name}
          draggable={false}
          className={`fd-person ${photo}`}
          style={waiting ? { visibility: "hidden" } : undefined}
        />
      ) : (
        <span
          aria-hidden="true"
          className="fd-person absolute bottom-0 left-1/2 z-[2] grid h-[70%] aspect-[3/4] -translate-x-1/2 place-items-center rounded-t-[999px] bg-white/10 font-display text-7xl font-extrabold text-white/60 backdrop-blur-sm"
        >
          {initials(f.name)}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 z-[3] flex flex-col items-start px-5 pb-9 [text-shadow:0_1px_14px_rgba(0,0,0,.45)] sm:px-8 sm:pb-12 lg:px-[8vw] xl:px-[10vw]">
        {(f.label || f.role) && (
          <p
            className="fd-up font-mono text-[11px] font-bold tracking-[2px] text-white/70"
            style={{ "--i": 0 }}
          >
            {f.label}
            {f.label && f.role ? (
              <span className="text-pg-accent-soft"> — {f.role}</span>
            ) : (
              f.role
            )}
          </p>
        )}
        <h3
          className="fd-up mt-2 max-w-xl font-display text-[clamp(30px,4.6vw,58px)] font-extrabold leading-[1.02] tracking-[-1.2px]"
          style={{ "--i": 1 }}
        >
          {f.name}
        </h3>
        {f.bio && (
          <p
            className="fd-up mt-3 max-w-[min(26rem,38vw)] text-[14px] leading-[1.65] text-white/85 max-sm:max-w-full sm:text-[15px]"
            style={{ "--i": 2 }}
          >
            {f.bio}
          </p>
        )}
        {f.buttonLabel && href && (
          <div className="fd-up mt-5" style={{ "--i": 3 }}>
            <PillArrow href={href} tone="light">
              {f.buttonLabel}
            </PillArrow>
          </div>
        )}
      </div>
    </div>
  );
}
