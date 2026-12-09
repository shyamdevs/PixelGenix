import { safeHref } from "./safeHref";

/**
 * EXAMPLE code section — plain React + Tailwind. Copy it as a starting point.
 *
 * - Props = the `fields` declared in registry.js (all of them arrive with a value).
 * - Use container-query classes (@md:, @3xl:, @5xl: …) instead of md:/lg: so the Design Studio
 *   Desktop / Tablet / Mobile preview responds to the preview width, exactly like the live page.
 *   (@3xl ≈ 768px+, @5xl ≈ 1024px+.)
 * - Dynamic colours cannot be Tailwind classes (they are generated at build time) — use style={{ … }}.
 * - `editing` is true inside Design Studio (links are not followed there).
 */
export default function HeroSplit({ eyebrow, title, text, buttonLabel, buttonHref, image, accent, dark, imageSide }) {
  return (
    <div className={`w-full ${dark ? "bg-pg-night text-white" : "bg-pg-bg-soft text-pg-primary"}`}>
      <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-6 py-16 @3xl:grid-cols-2 @3xl:px-10 @3xl:py-24">
        <div className={imageSide === "left" ? "@3xl:order-2" : ""}>
          {eyebrow && <span className="inline-block rounded-full px-3 py-1 font-mono text-[11px] font-bold tracking-widest" style={{ background: `${accent}22`, color: accent }}>{eyebrow}</span>}
          <h1 className="mt-4 whitespace-pre-wrap text-4xl font-extrabold leading-tight tracking-tight @3xl:text-5xl @5xl:text-6xl">{title}</h1>
          <p className={`mt-5 max-w-xl text-base leading-8 ${dark ? "text-white/75" : "text-pg-muted"}`}>{text}</p>
          {buttonLabel && <a href={safeHref(buttonHref)} className="mt-8 inline-flex items-center rounded-xl px-6 py-3 text-sm font-bold text-pg-night transition hover:-translate-y-0.5 hover:shadow-lg" style={{ background: accent }}>{buttonLabel}</a>}
        </div>
        {image?.url
          ? image.kind === "video"
            ? <video src={image.url} autoPlay muted loop playsInline className="h-full w-full rounded-3xl object-cover shadow-2xl" />
            : <img src={image.url} alt="" className="h-full w-full rounded-3xl object-cover shadow-2xl" />
          : <div className="grid aspect-[4/3] place-items-center rounded-3xl border-2 border-dashed border-current/20 text-xs opacity-50">Add a picture in Design Studio</div>}
      </div>
    </div>
  );
}
