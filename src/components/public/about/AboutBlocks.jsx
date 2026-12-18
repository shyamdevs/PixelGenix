"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft } from "lucide-react";
import { FOOTER } from "../../footerConfig";
import { safeHref } from "../../code-sections/safeHref";
import { MISSION, PROCESS, SERVICES, VALUES, VISION, parseRows, toLines } from "./aboutConfig";
import PillArrow from "./PillArrow";

const eyebrow = "font-mono text-[11px] font-bold tracking-[2px] text-pg-secondary-ink";
const heading = "mt-3 font-display text-[clamp(26px,4vw,44px)] font-extrabold tracking-[-1px] text-pg-primary";
const Band = ({ children }) => <div className="bg-pg-bg-soft"><section className="mx-auto max-w-6xl px-4 py-20 sm:px-8">{children}</section></div>;

const SERVICE_KEYS = ["title", "text", "href", "tags", "image"];
export const SERVICES_DEFAULT = toLines(SERVICES, SERVICE_KEYS);
export const PROCESS_DEFAULT = toLines(PROCESS, ["title", "text"]);
export const VALUES_DEFAULT = VALUES.join("\n");

/**
 * Service card video. The card box is almost square (like the reference design) and always fully filled:
 * a square/portrait-ish video simply covers it; a wide video (16:9) is shown whole (never cropped) over a blurred copy of itself.
 */
function ServiceVideo({ src }) {
  const [wide, setWide] = useState(true);
  const onMeta = event => {
    const { videoWidth, videoHeight } = event.currentTarget;
    if (videoWidth && videoHeight) { const ratio = videoWidth / videoHeight; setWide(!(ratio > 0.8 && ratio < 1.3)); }
  };
  return <>
    {wide && <video src={src} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} className="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-70 blur-2xl" />}
    <video src={src} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" onLoadedMetadata={onMeta} className={`relative size-full ${wide ? "object-contain" : "object-cover"}`} />
  </>;
}

const imageUrl = value => { const url = safeHref(value); return url === "#" ? "" : url; };

/**
 * WHAT WE DO: a big heading, then one large card per service. On the live page the cards stack: each new card slides up over the
 * previous one (position: sticky) while the old one shrinks and fades behind it. In Design Studio (editing) they are a plain list.
 * Each line of the "services" field is: title | text | link | tags (comma separated) | image URL. Link, tags and image are optional.
 */
export function AboutServices({ title = "WHAT WE DO", subtitle = "Everything your brand needs online", buttonLabel = "Find out more", services = SERVICES_DEFAULT, pageContent, content, editing = false }) {
  // The "What we do" tab of the admin page wins; the text field is only the fallback while that list is empty.
  const saved = ((pageContent || content)?.whatWeDo || []).filter(entry => entry?.title);
  const items = saved.length
    ? saved.map(entry => ({ title: entry.title, text: entry.text, tags: entry.tags, image: entry.image?.url, kind: entry.image?.kind, href: entry.buttonHref, label: entry.buttonLabel }))
    : parseRows(services, SERVICE_KEYS, SERVICES);
  const wraps = useRef([]);
  useEffect(() => {
    if (editing || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const list = wraps.current.filter(Boolean);
      list.forEach((wrap, i) => {
        const card = wrap.firstElementChild, next = list[i + 1];
        if (!card) return;
        if (!next) { card.style.transform = ""; card.style.opacity = ""; return; }
        const top = parseFloat(getComputedStyle(wrap).top) || 0;
        const covered = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - top) / Math.max(1, card.offsetHeight)));
        card.style.transform = covered ? `scale(${(1 - 0.06 * covered).toFixed(4)})` : "";
        card.style.opacity = covered ? String((1 - 0.55 * covered).toFixed(3)) : "";
      });
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, [editing, items.length]);

  const words = String(title || "").trim().split(/\s+/).filter(Boolean);
  const cut = words.length > 1 ? Math.max(1, Math.floor(words.length / 2)) : 1;
  const lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")].filter(Boolean);
  return <section data-no-motion aria-label={title} className="relative isolate overflow-clip bg-[#f2f4f9]">
    <style>{`@keyframes svcDrift{0%{transform:translate3d(-4%,-3%,0) scale(1)}100%{transform:translate3d(5%,4%,0) scale(1.12)}}.svc-blob{animation:svcDrift 16s ease-in-out infinite alternate}@media (prefers-reduced-motion:reduce){.svc-blob{animation:none}}`}</style>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="svc-blob absolute -left-[12%] top-[8%] size-[58vw] max-w-[760px] rounded-full bg-pg-sky/60 blur-[90px]" />
      <div className="svc-blob absolute -right-[10%] top-[34%] size-[52vw] max-w-[700px] rounded-full bg-pg-accent-soft/45 blur-[100px] [animation-delay:-6s]" />
      <div className="svc-blob absolute bottom-[-6%] left-[24%] size-[46vw] max-w-[620px] rounded-full bg-pg-secondary/35 blur-[100px] [animation-delay:-11s]" />
    </div>
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-8 sm:pb-12 sm:pt-24">
      <div className="flex items-end justify-between gap-6">
        <h2 className="font-display text-[clamp(52px,12vw,160px)] font-normal uppercase leading-[.92] tracking-[-.045em] text-pg-ink">
          {lines.map((line, i) => <span key={i} className="block" style={{ paddingLeft: i ? "0.55em" : 0 }}>{line}</span>)}
        </h2>
        <ArrowDownLeft aria-hidden="true" strokeWidth={1} className="mb-2 hidden size-[clamp(48px,9vw,120px)] shrink-0 text-pg-ink min-[420px]:block" />
      </div>
      {subtitle && <p className="mt-5 max-w-xl text-base text-pg-muted sm:mt-7 sm:text-lg">{subtitle}</p>}
    </div>
    <div className="mx-auto max-w-6xl px-3 pb-16 sm:px-8 sm:pb-24">
      {items.map((service, i) => {
        const tags = (Array.isArray(service.tags) ? service.tags : String(service.tags || "").split(",")).map(tag => String(tag).trim()).filter(Boolean);
        const image = imageUrl(service.image);
        return <div key={service.title + i} ref={node => { wraps.current[i] = node; }} className={editing ? "pb-5" : "sticky top-[88px] pb-5 min-[1280px]:top-[108px] sm:pb-[11vh]"}>
          <article className="grid origin-top gap-6 rounded-[28px] bg-white p-5 shadow-[0_24px_70px_rgba(11,61,145,.10)] will-change-transform sm:gap-10 sm:rounded-[44px] sm:p-9 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:p-12">
            <div className="flex flex-col items-start">
              <h3 className="font-display text-[clamp(34px,5.6vw,76px)] font-normal leading-[.98] tracking-[-.04em] text-pg-ink">{service.title}</h3>
              {tags.length > 0 && <ul className="mt-5 flex flex-wrap gap-2 sm:mt-7">{tags.map(tag => <li key={tag} className="rounded-full border border-pg-ink/20 px-3.5 py-1.5 text-[13px] text-pg-ink">{tag}</li>)}</ul>}
              <p className="mt-5 max-w-[36ch] text-[16px] leading-[1.45] text-pg-ink sm:mt-7 sm:text-[19px]">{service.text}</p>
              {service.href && <PillArrow href={safeHref(service.href)} className="mt-6 sm:mt-9">{service.label || buttonLabel || "Find out more"}</PillArrow>}
            </div>
            <div className={`relative overflow-hidden rounded-[20px] rounded-tr-[84px] bg-pg-night sm:rounded-tr-[150px] ${image && service.kind === "video" ? "aspect-[4/3] sm:aspect-square" : "aspect-[4/3] sm:aspect-[5/4]"}`}>
              {image
                ? (service.kind === "video"
                  ? <ServiceVideo src={image} />
                  : <img src={image} alt="" loading="lazy" draggable={false} className="size-full object-cover" />)
                : <div className="grid size-full place-items-center bg-gradient-to-br from-pg-night via-pg-primary to-pg-secondary"><span className="font-display text-[clamp(90px,16vw,200px)] font-extrabold leading-none tracking-tighter text-white/20">{String(i + 1).padStart(2, "0")}</span></div>}
            </div>
          </article>
        </div>;
      })}
    </div>
  </section>;
}

export function AboutValues({ mission = MISSION, vision = VISION, values = VALUES_DEFAULT }) {
  const list = String(values || "").split("\n").map(line => line.trim()).filter(Boolean);
  return <section className="bg-pg-night py-20 text-white">
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <div className="grid gap-5 lg:grid-cols-2">
        {[["MISSION", mission], ["VISION", vision]].map(([label, text]) => <div key={label} data-motion-card className="rounded-3xl bg-white/[.07] p-8 sm:p-10">
          <p className="font-mono text-[11px] font-bold tracking-[2px] text-pg-sky">{label}</p>
          <p className="mt-4 font-display text-xl font-bold leading-snug sm:text-2xl">{text}</p>
        </div>)}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {list.map((value, i) => <p key={value} className={`rounded-2xl px-6 py-5 text-sm font-semibold ${i === 0 ? "grow-[2] bg-pg-secondary text-pg-night" : "grow bg-white/10"}`}>{value}</p>)}
      </div>
    </div>
  </section>;
}

export function AboutProcess({ eyebrow: label = "HOW WE WORK", title = "Four steps from idea to launch", steps = PROCESS_DEFAULT }) {
  const items = parseRows(steps, ["title", "text"], PROCESS);
  return <Band>
    <p className={eyebrow}>{label}</p>
    <h2 className={heading}>{title}</h2>
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((step, i) => <div key={step.title} data-motion-card className="rounded-3xl border border-pg-primary/10 border-t-4 border-t-pg-secondary bg-white p-7">
        <p className="font-display text-4xl font-extrabold text-pg-secondary-ink">{String(i + 1).padStart(2, "0")}</p>
        <h3 className="mt-2 text-lg font-extrabold text-pg-primary">{step.title}</h3>
        <p className="mt-2 text-sm leading-6 text-pg-muted">{step.text}</p>
      </div>)}
    </div>
  </Band>;
}

export function AboutCta({ title = "Ready to grow with us?", text = FOOTER.cta.text, buttonLabel = FOOTER.cta.label, buttonHref = `mailto:${FOOTER.contact.email}` }) {
  return <div className="bg-pg-bg-soft"><section className="mx-auto max-w-6xl px-4 pb-24 pt-4 sm:px-8">
    <div className="rounded-[2rem] bg-gradient-to-br from-pg-primary to-pg-secondary px-6 py-16 text-center text-white">
      <h2 className="font-display text-[clamp(28px,4.5vw,48px)] font-extrabold tracking-[-1px]">{title}</h2>
      <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-white/85">{text}</p>
      <a href={safeHref(buttonHref)} className="mt-8 inline-flex rounded-full bg-white px-8 py-4 text-sm font-extrabold text-pg-night transition hover:brightness-95">{buttonLabel}</a>
    </div>
  </section></div>;
}
