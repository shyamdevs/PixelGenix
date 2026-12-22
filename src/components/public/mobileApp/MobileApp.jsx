"use client";
import { useEffect, useRef, useState } from "react";
import {
  PenTool,
  ArrowUpRight,
  Plus,
  Check,
  ChevronRight,
  Compass,
  CalendarDays,
  Ticket,
  Code2,
  Send,
} from "lucide-react";
import { Reasons, Features, Projects } from "./Showcase";
import { Search, Compass as Plan, ShieldCheck, RefreshCw } from "lucide-react";
import Phone from "./Phone";
import Launch from "./Launch";
import { icons, appRows, toolLogo } from "./catalog";
import "./mobile.css";

export const appSections = [
  ["journey", "Interactive app demo"],
  ["services", "Mobile app services", "appServices"],
  ["industries", "Industry use cases", "appIndustries"],
  ["stack", "Development tools", "appTools"],
  ["build", "Development process"],
  ["projects", "Featured mobile app projects", "appProjects"],
  ["why", "Why choose Pixelgenix"],
  ["capabilities", "App features and capabilities"],
  ["answers", "Mobile app FAQs", "appFaq"],
  ["launch", "Launch CTA"],
];
const journey = [
  [Compass, "Explore", "Find a city", "A clear search bar and a visual guide help travelers pick a destination."],
  [
    CalendarDays,
    "Plan",
    "Pick a time",
    "Available dates, duration and start time sit together so booking takes fewer taps.",
  ],
  [Ticket, "Book", "Keep the pass", "A confirmation screen keeps the meeting time and entry pass within reach."],
];
const phases = [
  [
    Search,
    "Discovery & Planning",
    "We define the audience, the problem and what belongs in the first release.",
    "Discover",
  ],
  [
    Plan,
    "Research & Strategy",
    "We compare competing apps and choose platforms, priorities and a technical approach.",
    "Strategy",
  ],
  [
    PenTool,
    "UI/UX Design",
    "We turn the core journey into a clickable prototype and test the flow with you.",
    "Prototype",
  ],
  [
    Code2,
    "App Development",
    "We build the screens and connect them to APIs, storage and payment services.",
    "Connect",
  ],
  [
    ShieldCheck,
    "Testing & Quality Assurance",
    "We check real devices, slow networks, accessibility and edge cases before release.",
    "Test",
  ],
  [
    Send,
    "Deployment & Launch",
    "We prepare store listings, signed builds and a rollout plan for your approval.",
    "Launch",
  ],
  [
    RefreshCw,
    "Maintenance & Updates",
    "We review crash reports and user feedback to plan fixes and future updates.",
    "Maintain",
  ],
];
const limit = (x) => Math.max(0, Math.min(1, x));
function useStory(root, preview) {
  const [step, set] = useState(0);
  useEffect(() => {
    if (preview) return;
    const el = root.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)"),
      scene = el.querySelector(".ma-journey"),
      stage = scene.firstElementChild;
    const layers = [...el.querySelectorAll(".mp-stage")],
      steps = [...el.querySelectorAll(".ma-phases li")],
      stack = el.querySelector(".ma-phases");
    let frame = 0;
    function draw() {
      frame = 0;
      if (reduce.matches) return;
      const r = scene.getBoundingClientRect();
      if (el.classList.contains("ma-pin")) {
        const p = limit(-r.top / Math.max(1, r.height - stage.offsetHeight));
        scene.style.setProperty("--p", p.toFixed(4));
        set(Math.round(p * 2));
      }
      const box = stack.getBoundingClientRect();
      const progress = limit((innerHeight * (innerWidth < 760 ? 0.79 : 0.56) - box.top) / box.height);
      const current = Math.min(steps.length - 1, Math.floor(progress * steps.length));
      layers.forEach((layer, i) => layer.toggleAttribute("data-on", i === current));
      steps.forEach((item, i) => item.toggleAttribute("data-active", i === current));
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function size() {
      el.classList.toggle("ma-live", !reduce.matches);
      el.classList.toggle("ma-pin", !reduce.matches && innerHeight >= (innerWidth < 760 ? 690 : 530));
      if (stage.offsetHeight > innerHeight + 2) el.classList.remove("ma-pin");
      tick();
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle("ma-in", e.isIntersecting)),
      { rootMargin: "50px" },
    );
    el.querySelectorAll("section,.mp-card,.ma-marks article,.ma-faq details").forEach((n) => io.observe(n));
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    ro.observe(stack);
    size();
    window.addEventListener("resize", size);
    window.addEventListener("scroll", tick, { passive: true });
    reduce.addEventListener("change", size);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", tick);
      reduce.removeEventListener("change", size);
    };
  }, [preview]);
  function jump(i) {
    const scene = root.current.querySelector(".ma-journey");
    if (!root.current.classList.contains("ma-pin")) {
      set(i);
      return;
    }
    const top =
      scene.getBoundingClientRect().top +
      scrollY +
      ((scene.offsetHeight - scene.firstElementChild.offsetHeight) * i) / 2;
    if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1.1 });
    else window.scrollTo({ top, behavior: "smooth" });
  }
  return [step, jump];
}
export function mobileLayers(content) {
  return appSections.filter(([, , field]) => !field || appRows(content, field).length);
}
export default function MobileApp({ content, preview = false, href = "/services/contact-us" }) {
  const root = useRef(null),
    [step, jump] = useStory(root, preview),
    [choice, pick] = useState(0),
    [sector, choose] = useState(0),
    [done, toggle] = useState(false);
  const svc = appRows(content, "appServices"),
    ind = appRows(content, "appIndustries"),
    tools = appRows(content, "appTools"),
    questions = appRows(content, "appFaq");
  const services = svc.map((r) => [
    icons[r.icon] || icons.Smartphone,
    r.title,
    r.heading,
    r.description,
    r.color || "#1160df",
  ]);
  const sectors = ind.map((r) => [
    icons[r.icon] || icons.Building2,
    r.title,
    r.heading,
    r.description,
    r.action,
    r.result,
  ]);
  const marks = tools.map((r) => [r.title, toolLogo(r), r.description]);
  const faq = questions.map((r) => [r.title, r.description]);
  const [Icon, title, head, desc, color] = services[choice] || services[0] || [icons.Smartphone],
    [Badge, name, status, info, action, result] = sectors[sector] || sectors[0] || [icons.Building2];
  function section(i, body) {
    const [key, , field] = appSections[i];
    if (field && !appRows(content, field).length) return null;
    return (
      <section className={"ma-" + key} data-managed={preview ? key : undefined}>
        <div className="ma-inner">{body}</div>
      </section>
    );
  }
  return (
    <div className={"ma" + (preview ? " ma-preview" : "")} ref={root} data-no-motion="">
      {section(
        0,
        <>
          <div className="ma-lead">
            <small>02 / App experience</small>
            <h2>
              From first tap
              <br /> to <em>takeoff.</em>
            </h2>
            <p>Try a Jaipur travel app concept. Follow the journey from finding a city to saving a ticket.</p>
          </div>
          <div className="ma-scene">
            <div className="ma-halo" />
            <Phone step={step} />
          </div>
          <div className="ma-steps">
            {journey.map(([Symbol, label, a, b], i) => (
              <button key={a} onClick={() => jump(i)} aria-pressed={i === step}>
                <Symbol />
                <span>
                  <small>
                    0{i + 1} / {label}
                  </small>
                  <strong>{a}</strong>
                  <span>{b}</span>
                </span>
              </button>
            ))}
            <p className="ma-mobile-note">{journey[step][3]}</p>
          </div>
        </>,
      )}
      {section(
        1,
        <>
          <small>03 / Mobile app services</small>
          <h2>
            What does your <em>app need?</em>
          </h2>
          <div className="ma-launcher">
            {services.map(([S, t, , , c], i) => (
              <button
                key={svc[i].id}
                style={{ "--icon": c, "--index": i % 8 }}
                aria-pressed={choice === i}
                onClick={() => pick(i)}
              >
                <i>
                  <S />
                </i>
                {t}
              </button>
            ))}
          </div>
          <div className="ma-toast" key={title} style={{ "--icon": color }}>
            <i>
              <Icon />
            </i>
            <div>
              <h3>{head}</h3>
              <p>{desc}</p>
            </div>
            <a href={preview ? undefined : href} aria-label={"Discuss " + title}>
              <ArrowUpRight />
            </a>
          </div>
        </>,
      )}
      {section(
        2,
        <>
          <div>
            <small>04 / Industries</small>
            <h2>
              One tap, <em>different outcomes.</em>
            </h2>
            <div className="ma-choices">
              {sectors.map(([S, t], i) => (
                <button
                  key={ind[i].id}
                  aria-pressed={i === sector}
                  onClick={() => {
                    choose(i);
                    toggle(false);
                  }}
                >
                  <S />
                  {t}
                </button>
              ))}
            </div>
            <p>{info}</p>
          </div>
          <div className="ma-demo">
            <div className="ma-notice" key={name}>
              <div>
                <Badge />
                {name}
                <span>now</span>
              </div>
              <h3>{status}</h3>
              <button aria-expanded={done} onClick={() => toggle(!done)}>
                {done ? "Close" : action}
                <ChevronRight />
              </button>
              {done && (
                <p>
                  <Check />
                  {result}
                </p>
              )}
            </div>
          </div>
        </>,
      )}
      {section(
        3,
        <>
          <small>05 / Development tools</small>
          <h2>
            Inside the <em>tech stack.</em>
          </h2>
          <div className="ma-marks">
            {marks.map(([name, src, purpose], i) => (
              <article key={tools[i].id} style={{ "--index": i % 8 }}>
                <img width="42" height="42" src={src} loading="lazy" alt="" />
                <div>
                  <h3>{name}</h3>
                  <p>{purpose}</p>
                </div>
              </article>
            ))}
          </div>
        </>,
      )}
      {section(
        4,
        <>
          <div className="ma-sticky">
            <small>06 / Our process</small>
            <h2>
              Our App <em>Development Process</em>
            </h2>
            <div className="mp-rail" aria-hidden="true">
              {phases.map(([S, , , t], i) => (
                <div key={t} className="mp-stage" style={{ "--i": i }}>
                  <S />
                  <b>{t}</b>
                  <span>0{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
          <ol className="ma-phases">
            {phases.map(([S, t, d], i) => (
              <li key={t}>
                <small>Phase 0{i + 1}</small>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </>,
      )}
      {section(5, <Projects rows={appRows(content, "appProjects")} preview={preview} />)}
      {section(6, <Reasons />)}
      {section(7, <Features />)}
      {section(
        8,
        <>
          <div>
            <small>10 / FAQ</small>
            <h2>
              Before <em>we build.</em>
            </h2>
          </div>
          <div className="ma-faq">
            {faq.map(([q, a], i) => (
              <details key={questions[i].id}>
                <summary>
                  {q}
                  <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </>,
      )}
      {section(
        9,
        <>
          <div>
            <small>11 / Start a project</small>
            <h2>
              Ready to launch <em>your app?</em>
            </h2>
            <p>Tell us who your app is for and the first thing they should be able to do.</p>
            <a href={preview ? undefined : href}>
              Let's build your app <ArrowUpRight />
            </a>
          </div>
          <Launch preview={preview} />
        </>,
      )}
    </div>
  );
}
