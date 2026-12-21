"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Briefcase,
  CalendarCheck,
  Check,
  Database,
  GraduationCap,
  Headphones,
  HeartPulse,
  House,
  Mail,
  MessageCircle,
  Plane,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Target,
  Workflow,
} from "lucide-react";
import { benefits, faqs, itemsFor, process as phases, sections, steps } from "./automationData";
import { Story, Network, useChoreography } from "./MotionScenes";
import "./automation.css";

const icons = {
  bot: Bot,
  chat: MessageCircle,
  lead: Target,
  crm: Database,
  mail: Mail,
  calendar: CalendarCheck,
  workflow: Workflow,
  support: Headphones,
  store: ShoppingBag,
  clinic: HeartPulse,
  house: House,
  school: GraduationCap,
  plane: Plane,
  case: Briefcase,
};
const nodes = [MessageCircle, Sparkles, Send, Database, CalendarCheck];
const num = (i) => String(i).padStart(2, "0");

function Cards({ items, type }) {
  return (
    <div className={"aa-grid aa-" + type + (type === "services" ? " pg-track" : "")}>
      {items.map((item, i) => {
        const Icon = icons[item.id] || Workflow;
        const src = item.image?.url;
        return (
          <article key={item.id} style={{ "--delay": (i % 4) * 65 + "ms" }}>
            <div className="aa-icon">
              {src ? <img loading="lazy" alt="" width="42" height="42" src={src} /> : <Icon />}
            </div>
            {type === "services" && (
              <>
                <small>{num(i + 1)}</small>
                <svg className="pg-wire" viewBox="0 0 240 44" aria-hidden="true">
                  <path d="M0 22H68Q80 22 90 12T111 2H144Q156 2 166 12T188 22H240" />
                  <path d="M0 22H68Q80 22 90 32T111 42H144Q156 42 166 32T188 22H240" />
                  <path className="pg-trace" d="M0 22H68Q80 22 90 12T111 2H144Q156 2 166 12T188 22H240" />
                </svg>
              </>
            )}
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        );
      })}
    </div>
  );
}

function Flow({ preview }) {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (preview) return;
    const el = root.current;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const rows = el.querySelectorAll("li");
      const first = rows[0].getBoundingClientRect(),
        last = rows[rows.length - 1].getBoundingClientRect();
      const start = first.top + first.height / 2,
        end = last.top + last.height / 2;
      const p = Math.max(0, Math.min(1, (innerHeight * 0.54 - start) / Math.max(1, end - start)));
      el.style.setProperty("--progress", p);
      setActive(Math.round(p * (rows.length - 1)));
    };
    const update = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const lenis = window.lenis;
    lenis?.on("scroll", update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    measure();
    return () => {
      ro.disconnect();
      lenis?.off("scroll", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf);
    };
  }, [preview]);
  const Icon = nodes[active];
  return (
    <div className="aa-flow" ref={root}>
      <ol>
        {steps.map(([title, text, label], i) => {
          const Node = nodes[i];
          return (
            <li
              key={title}
              className={i <= active ? "passed" : ""}
              aria-current={active === i ? "step" : undefined}
            >
              <span>
                <Node size={22} />
              </span>
              <div>
                <small>
                  {num(i + 1)} / {label}
                </small>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="aa-screen" aria-hidden="true">
        <div className="aa-screenTop">
          <span>DEMO BOOKING</span>
          <span>{num(active + 1)} / 05</span>
        </div>
        <div key={active} className="aa-message">
          <Icon size={36} />
          <small>{steps[active][2]}</small>
          <p>{steps[active][1]}</p>
        </div>
        <div className="aa-meter">
          {steps.map(([name], i) => (
            <i key={name} className={i <= active ? "passed" : ""} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Wave({ preview }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0,
      visible = false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const paint = (now) => {
      const w = canvas.width,
        h = canvas.height,
        t = now * 0.00072;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 32; i++) {
        const depth = i / 32;
        ctx.fillStyle = i % 10 === 0 ? "#ffad75" : "#88e5ff";
        ctx.globalAlpha = 0.3 + depth * 0.64;
        for (let j = 0; j < 136; j++) {
          const x = j / 135;
          const wave = Math.sin(x * 7 + depth * 3 + t) + 0.52 * Math.cos(12 * x - 2 * t + depth);
          const y = 0.76 + depth * 0.23 + (0.12 + Math.abs(x - 0.5) * 0.25) * wave;
          const r = 1.1 + depth * 2;
          ctx.beginPath();
          ctx.arc(x * w, y * h, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    let last = 0;
    const tick = (now) => {
      if (now - last > 40) {
        paint(now);
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (visible && !preview && !motion.matches) raf = requestAnimationFrame(tick);
    };
    paint(0);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    motion.addEventListener("change", sync);
    return () => {
      io.disconnect();
      motion.removeEventListener("change", sync);
      cancelAnimationFrame(raf);
    };
  }, [preview]);
  return <canvas aria-hidden="true" ref={ref} width="1800" height="800" />;
}

export default function Automation({ content = {}, preview = false, href = "/services/contact-us" }) {
  const root = useRef(null);
  useEffect(() => {
    if (preview || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("aa-in");
            io.unobserve(entry.target);
          }
        }),
      { rootMargin: "0px 0px -4% 0px" },
    );
    el.querySelectorAll("[data-rise]").forEach((node) => io.observe(node));
    el.classList.add("aa-motion");
    return () => {
      io.disconnect();
      el.classList.remove("aa-motion");
    };
  }, [preview, content]);
  useChoreography(root, preview, content);
  const blocks = [
    <Story />,
    <Cards items={itemsFor(content, "aiServices")} type="services" />,
    <Flow preview={preview} />,
    <Network items={itemsFor(content, "aiTools")} />,
    <Cards items={itemsFor(content, "aiIndustries")} type="industries" />,
    <div className="aa-checks">
      {benefits.map(([title, text]) => (
        <article data-rise="" key={title}>
          <Check />
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </article>
      ))}
    </div>,
    <ol className="aa-process">
      {phases.map(([title, text], i) => (
        <li data-rise="" key={title}>
          <small>{num(i + 1)}</small>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>,
    <div className="aa-faq">
      {faqs.map(([q, a]) => (
        <details key={q} data-rise="">
          <summary>
            {q}
            <Plus />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>,
    <>
      <Wave preview={preview} />
      <div className="aa-end" data-rise="">
        <h2>Ready to Make Your Business Smarter?</h2>
        <p>
          Let's build intelligent automation solutions that simplify your workflows and help your business move
          forward.
        </p>
        <a href={preview ? undefined : href}>
          Let's Automate Your Business <ArrowUpRight size={19} />
        </a>
      </div>
    </>,
  ];
  return (
    <div ref={root} data-no-motion="" className={"aa" + (preview ? " aa-preview" : "")}>
      {sections.map(([id, label], i) => (
        <section key={id} data-managed={preview ? id : undefined} className={"aa-section aa-s-" + id}>
          <div className="aa-wrap">
            {i > 0 && i < 8 && (
              <header data-rise="">
                <small>
                  <i />
                  {num(i + 2)} &nbsp; / &nbsp;{" "}
                  {
                    [
                      "Problems we solve",
                      "Services",
                      "Enquiry to follow-up",
                      "Integrations",
                      "Industries",
                      "Benefits",
                      "Process",
                      "FAQ",
                    ][i]
                  }
                </small>
                <h2>{label}</h2>
              </header>
            )}
            {blocks[i]}
          </div>
        </section>
      ))}
    </div>
  );
}
