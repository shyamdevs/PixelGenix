"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Plus,
  ShoppingBag,
  Utensils,
  House,
  HeartPulse,
  GraduationCap,
  Code2,
  Shirt,
  Plane,
  Shapes,
} from "lucide-react";
import { getRows, graphicSections, reasons, processSteps, faqs, toolLogo, strengths } from "./data";
import { Art, Flower } from "./StudioArt";
import Portfolio from "./Portfolio";
import "./graphic.css";

const icons = {
  retail: ShoppingBag,
  food: Utensils,
  realty: House,
  health: HeartPulse,
  edu: GraduationCap,
  tech: Code2,
  style: Shirt,
  travel: Plane,
};
const clamp = (n) => Math.max(0, Math.min(1, n));
function useGraphicMotion(ref, preview, content) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (preview) return;
    const root = ref.current,
      story = root.querySelector(".g-story"),
      stage = root.querySelector(".g-stage"),
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const processArt = root.querySelector(".g-process");
    const cards = Array.from(root.querySelectorAll(".g-phases li,.g-tools article,.g-start"));
    let frame = 0;
    function draw() {
      frame = 0;
      if (motion.matches) return;
      const rect = story.getBoundingClientRect();
      // On mobile the pinned stage sits below the sticky header (its CSS "top").
      const offset = parseFloat(getComputedStyle(stage).top) || 0;
      const p = clamp((offset - rect.top) / Math.max(1, rect.height - stage.offsetHeight));
      story.style.setProperty("--p", p.toFixed(4));
      setStep(Math.round(p * 4));
      const box = processArt.getBoundingClientRect();
      processArt.style.setProperty(
        "--draw",
        clamp((innerHeight * 0.68 - box.top) / (box.height - innerHeight * 0.22)).toFixed(4),
      );
      for (const c of cards) {
        const top = c.getBoundingClientRect().top;
        c.style.setProperty("--show", clamp((innerHeight - top) / (innerHeight * 0.45)).toFixed(3));
      }
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function size() {
      root.classList.toggle("g-live", !motion.matches);
      const fit = !motion.matches && innerHeight >= (innerWidth > 760 ? 440 : 660);
      root.classList.toggle("g-pin", fit);
      if (fit && stage.scrollHeight > innerHeight + 3) root.classList.remove("g-pin");
      tick();
    }
    size();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("g-seen");
          else e.target.classList.remove("g-seen");
        }),
      { rootMargin: "0px 0px -3% 0px" },
    );
    root.querySelectorAll(".g-reveal, .g-proofbox").forEach((n) => io.observe(n));
    document.fonts?.addEventListener("loadingdone", size);
    motion.addEventListener("change", size);
    window.addEventListener("resize", size);
    window.addEventListener("scroll", tick, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", tick);
      document.fonts?.removeEventListener("loadingdone", size);
      motion.removeEventListener("change", size);
    };
  }, [preview, content]);
  return step;
}

function Print({ index }) {
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden="true" className="g-proof">
      {Array.from({ length: 24 }, (_, i) => {
        const r = 97 - i * 3.7;
        return (
          <g key={i} style={{ "--i": i }} transform={`rotate(${i * [5, 15, 3, 7, 11][index]})`}>
            {index === 1 ? (
              <ellipse rx="96" ry="35" />
            ) : index === 3 ? (
              <circle cx={94 - r} r={r} />
            ) : index === 4 ? (
              <path d="M0 -100 Q60 -52 0 0 Q-60 -52 0 -100Z" fill="currentColor" stroke="none" />
            ) : (
              <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={index === 0 ? r * 0.25 : r * 0.75} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
function Services({ items, preview }) {
  const [pick, select] = useState(0);
  const n = Math.min(pick, items.length - 1),
    active = items[n];
  const art = (item) =>
    item.image?.url ? <img src={item.image.url} alt={item.title} loading="lazy" /> : <Art id={item.id} />;
  return (
    <div className="g-catalog">
      <div className="g-index">
        {items.map((item, i) => (
          <div key={item.id}>
            <button
              type="button"
              aria-pressed={i === n}
              onClick={() => select(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && !preview && innerWidth > 960) select(i);
              }}
            >
              <small>{String(i + 1).padStart(2, "0")}</small>
              {item.title}
              <ArrowUpRight />
            </button>
            {(preview || n === i) && (
              <div className="g-inline">
                <div className="g-cover">{art(item)}</div>
                <p>{item.description}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      {!preview && (
        <div className="g-proofbox">
          <div key={active.id}>
            <div className="g-cover">{art(active)}</div>
            <p aria-live="polite">{active.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GraphicDesign({ content, preview = false, href = "/services/contact-us", menu }) {
  const root = useRef(null),
    step = useGraphicMotion(root, preview, content);
  const rows = (key) => getRows(content, key).filter((item) => item.title);
  const section = (index, title, body) => {
    const [id, label] = graphicSections[index];
    return (
      <section data-managed={preview ? id : undefined} className={"g-part g-" + id}>
        {id === "services" && (
          <div className="g-tape" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i}>Branding ✳ Print ✳ Packaging ✳ Digital ✳ </span>
            ))}
          </div>
        )}
        <div className="g-wrap">
          {title && (
            <header className="g-reveal">
              <small>
                {String(index + 2).padStart(2, "0")} / {label}
              </small>
              <h2>{title}</h2>
              {index === 3 && (
                <svg aria-hidden="true" className="g-pen" viewBox="0 0 410 180">
                  <path
                    stroke="#799ad3"
                    strokeDasharray="4 4"
                    fill="none"
                    d="M16 125L108 6M95 160L205 86L315 12M302 174L394 50"
                  />
                  {[
                    [16, 125],
                    [108, 6],
                    [95, 160],
                    [205, 86],
                    [315, 12],
                    [302, 174],
                    [394, 50],
                  ].map(([x, y]) => (
                    <circle key={x} cx={x} cy={y} r="4" fill="#9fd3ff" />
                  ))}
                  <path
                    pathLength="1"
                    className="g-stroke"
                    stroke="#ff763f"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                    d="M16 125C108 6 95 160 205 86S302 174 394 50"
                  />
                </svg>
              )}
            </header>
          )}
          {body}
        </div>
      </section>
    );
  };
  return (
    <div ref={root} className={"gd" + (preview ? " g-preview" : "")} data-no-motion="">
      {section(
        0,
        null,
        <div className="g-story">
          <div className="g-stage">
            <div className="g-headline">
              <small>02 &nbsp; / &nbsp; Why good design matters</small>
              <h2>
                Great Design Is More Than <em>Just Looks.</em>
              </h2>
            </div>
            <div className="g-fan">
              {reasons.map(([a, b], i) => (
                <article key={a} className={step === i ? "g-current" : ""}>
                  <button
                    type="button"
                    aria-pressed={step === i}
                    className="g-tab"
                    onClick={() => {
                      const story = root.current.querySelector(".g-story");
                      if (!root.current.classList.contains("g-pin")) return;
                      const y =
                        story.getBoundingClientRect().top +
                        window.scrollY -
                        (parseFloat(getComputedStyle(story.firstElementChild).top) || 0) +
                        ((story.offsetHeight - story.firstElementChild.offsetHeight) * i) / 4;
                      if (window.lenis?.scrollTo) window.lenis.scrollTo(y, { duration: 0.72 });
                      else window.scrollTo({ top: y, behavior: "smooth" });
                    }}
                  >
                    <span>0{i + 1}</span>
                    <b>{["Identity", "Impact", "Clarity", "Trust", "Distinction"][i]}</b>
                  </button>
                  <div className="g-sample">
                    <Print index={i} />
                    <div>
                      <h3>{a}</h3>
                      <p>{b}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="g-rule">
              <i />
            </div>
          </div>
        </div>,
      )}
      {rows("gdServices").length > 0 &&
        section(
          1,
          <>
            Our Graphic Design <em>Services</em>
          </>,
          <Services items={rows("gdServices")} preview={preview} />,
        )}
      {section(
        2,
        <>
          Creativity You Can See. <em>Quality You Can Trust.</em>
        </>,
        <Portfolio {...{ content, preview, menu, href }} />,
      )}
      {section(
        3,
        <>
          From Creative Idea to <em>Visual Impact.</em>
        </>,
        <ol className="g-phases">
          {processSteps.map(([a, b], i) => (
            <li key={a}>
              <b>0{i + 1}</b>
              <div>
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            </li>
          ))}
        </ol>,
      )}
      {rows("gdIndustries").length > 0 &&
        section(
          4,
          <>
            Industries We <em>Design For</em>
          </>,
          <div className="g-grid g-papers">
            {rows("gdIndustries").map((item, i) => {
              const Icon = icons[item.id] || Shapes;
              return (
                <article className="g-reveal" style={{ "--delay": (i % 4) * 60 + "ms" }} key={item.id}>
                  {item.image?.url ? <img loading="lazy" src={item.image.url} alt="" /> : <Icon />}
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>,
        )}
      {rows("gdTools").length > 0 &&
        section(
          5,
          <>
            Tools & Design <em>Technologies</em>
          </>,
          <div className="g-tools-list">
            {rows("gdTools").map((item) => {
              const src = item.image?.url || toolLogo(item.id);
              return (
                <article key={item.id}>
                  {src ? <img width="52" height="52" src={src} alt="" /> : <Shapes />}
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>,
        )}
      {section(
        6,
        <>
          Creative Thinking. Strategic Design. <em>Lasting Impressions.</em>
        </>,
        <div className="g-strengths">
          {strengths.map(([a, b]) => (
            <article key={a} className="g-reveal">
              <Check />
              <div>
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            </article>
          ))}
        </div>,
      )}
      {section(
        7,
        <>
          Frequently Asked <em>Questions</em>
        </>,
        <div>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>,
      )}
      {section(
        8,
        null,
        <>
          <Flower />
          <Flower />
          <div className="g-cta">
            <h2>
              Have an Idea? Let's Turn It Into Something <em>Remarkable.</em>
            </h2>
            <p>
              From unique brand identities to impactful marketing designs, let's create visuals that make your
              business unforgettable.
            </p>
            <a href={preview ? undefined : href}>
              Start Your Design Project <ArrowUpRight />
            </a>
          </div>
        </>,
      )}
    </div>
  );
}
