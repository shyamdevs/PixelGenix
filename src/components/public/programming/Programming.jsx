"use client";
import { useEffect, useRef, useState } from "react";
import {
  Braces,
  PanelsTopLeft,
  Monitor,
  Server,
  Database,
  Workflow,
  Users,
  ShoppingCart,
  CalendarDays,
  Receipt,
  Factory,
  Hotel,
  HeartPulse,
  Landmark,
  GraduationCap,
  Building2,
  Truck,
  Package,
  BriefcaseBusiness,
  LayoutDashboard,
  ArrowUpRight,
  X,
  Plus,
  Check,
  ChevronRight,
  Folder,
  FileCode2,
} from "lucide-react";
import { parts, icons, rows, faq } from "./catalog";
import { logo, shot } from "./logos";
import { Workshop } from "./Workshop";
import { Scene } from "./Motion";
import ServiceStory from "./ServiceStory";
import Ribbon from "./Ribbon";
import "./programming.css";
const symbols = [
  Braces,
  PanelsTopLeft,
  Monitor,
  Server,
  Database,
  Workflow,
  Users,
  ShoppingCart,
  CalendarDays,
  Receipt,
  Factory,
  Hotel,
  HeartPulse,
  Landmark,
  GraduationCap,
  Building2,
  Truck,
  Package,
  BriefcaseBusiness,
  LayoutDashboard,
];
const symbol = (r) => symbols[icons.indexOf(r.icon)] || Braces;
const num = (i) => String(i + 1).padStart(2, "0");
function Badge({ row }) {
  const Icon = symbol(row);
  return row.image?.url ? <img src={row.image.url} alt="" loading="lazy" /> : <Icon />;
}
function Solutions({ items }) {
  const [choice, pick] = useState(0),
    r = items[choice] || items[0];
  return (
    <div className="sp-explorer">
      <div className="sp-tree">
        <div>
          <Folder size={17} /> application / modules
        </div>
        {items.map((item, i) => (
          <button key={item.id} aria-pressed={r.id === item.id} onClick={() => pick(i)}>
            <FileCode2 />
            {item.title}
            <ChevronRight />
          </button>
        ))}
      </div>
      <div className="sm-dock">
        <div className="sm-wheel" aria-hidden="true">
          {items.map((item, i) => {
            const n = items.length,
              d = ((i - choice + n * 2 + Math.floor(n / 2)) % n) - Math.floor(n / 2);
            return (
              <div
                key={item.id}
                style={{
                  transform:
                    "translateX(" +
                    d * 96 +
                    "%) rotateY(" +
                    d * -38 +
                    "deg) translateZ(" +
                    -Math.abs(d) * 52 +
                    "px)",
                  opacity: Math.abs(d) > 2 ? 0 : 1,
                  zIndex: 10 - Math.abs(d),
                }}
                data-selected={!d}
              >
                <Badge row={item} />
              </div>
            );
          })}
        </div>
        <div className="sp-module" key={r.id} aria-live="polite">
          <h3>{r.title}</h3>
          <p>{r.description}</p>
          <ol>
            {(r.steps || "")
              .split(",")
              .filter((x) => x.trim())
              .map((s, i) => (
                <li style={{ "--i": i }} key={i}>
                  <Check />
                  {s.trim()}
                </li>
              ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
function Keyboard({ items }) {
  const groups = new Map(),
    [selected, choose] = useState("");
  for (const r of items) {
    if (!groups.has(r.category)) groups.set(r.category, []);
    groups.get(r.category).push(r);
  }
  const current = items.find((t) => t.id === selected) || items[0];
  return (
    <div className="sp-keyboard">
      <div className="sp-output">
        <span>&gt; stack.use(</span>
        <strong aria-live="polite">"{current.title}"</strong>
        <span>)</span>
        <i />
      </div>
      {Array.from(groups, ([name, list]) => (
        <div className="sp-row" key={name}>
          <b>{name}</b>
          <div>
            {list.map((r, i) => (
              <button
                key={r.id}
                style={{ "--i": i % 6, "--zig": i % 2 ? 1 : -1 }}
                aria-pressed={r.id === current.id}
                onClick={() => choose(r.id)}
              >
                <img alt="" src={logo(r)} loading="lazy" />
                {r.title}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
function Sectors({ items, editing }) {
  const [index, set] = useState(0),
    active = items[index] || items[0];
  return (
    <div className="sp-sectors">
      <div>
        {items.map((r, i) => (
          <button
            key={r.id}
            aria-pressed={r === active}
            onClick={() => set(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") set(i);
            }}
          >
            <Badge row={r} />
            {r.title}
          </button>
        ))}
      </div>
      <article aria-live="polite">
        <Scene kind="city" index={index} editing={editing} />
        <div key={active.id} className="sm-district">
          <span>
            {num(index)} / {num(items.length - 1)}
          </span>

          <h3>{active.title}</h3>
          <p>{active.description}</p>
        </div>
      </article>
    </div>
  );
}
function Project({ r, editing }) {
  const dialog = useRef(null);
  const screen = <img src={shot(r)} alt={r.title + " software interface"} loading="lazy" />;
  const info = (
    <>
      <small>{r.category}</small>
      <h3>{r.title}</h3>
      <p>{r.description}</p>
      <strong>{r.tech}</strong>
      <ul>
        {r.features
          .split(",")
          .filter((x) => x.trim())
          .map((s, i) => (
            <li key={i}>
              <Check />
              {s.trim()}
            </li>
          ))}
      </ul>
      {r.result && (
        <p>
          <b>Result</b> · {r.result}
        </p>
      )}
    </>
  );
  return (
    <article className="sp-project">
      <div className="sp-browser">
        <div className="sp-win">
          <i />
          <i />
          <i />
          <span>{r.title}</span>
        </div>
        <div className="sm-reel">
          {screen}
          {Array.from({ length: 10 }, (_, i) => (
            <div
              aria-hidden="true"
              key={i}
              style={{
                clipPath: "inset(0 " + (90 - i * 10) + "% 0 " + i * 10 + "%)",
                "--i": i,
                "--sign": i % 2 ? 1 : -1,
              }}
            >
              {screen}
            </div>
          ))}
        </div>
      </div>
      <div>
        {info}
        <button disabled={editing} className="sp-btn" onClick={() => dialog.current.showModal()}>
          View Project
          <ArrowUpRight />
        </button>
      </div>
      {!editing && (
        <dialog
          ref={dialog}
          data-lenis-prevent=""
          aria-label={r.title}
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          <div>
            <button className="sp-close" aria-label="Close project" onClick={() => dialog.current.close()}>
              <X />
            </button>
            {screen}
            {info}
          </div>
        </dialog>
      )}
    </article>
  );
}
export default function Programming({ part = "services", editing = false, content = {}, title, contactUrl }) {
  const pos = parts.findIndex(([id]) => id === part),
    [, defaultTitle, key] = parts[pos] || [],
    items = key ? rows(content, key) : [],
    root = useRef(null);
  useEffect(() => {
    const node = root.current;
    if (!node || editing) return;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("sp-in", e.isIntersecting)),
      { rootMargin: "-4% 0px" },
    );
    node
      .querySelectorAll(".sp-service,.sp-heading,.sp-row,.sp-explorer,.sp-project,details,.sp-sectors")
      .forEach((el) => io.observe(el));
    const targets = [...node.querySelectorAll(".sp-browser,.sp-row,.sp-explorer,.sp-questions details")];
    if (!targets.length) return () => io.disconnect();
    let raf = 0;
    function update() {
      raf = 0;
      const h = innerHeight;
      targets.forEach((el, i) => {
        const b = el.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (h - b.top) / Math.min(h * 0.56, b.height * 0.6 + h * 0.26)));
        el.style.setProperty("--fly", reduced.matches ? 0 : Math.pow(1 - progress, 2));
        el.style.setProperty("--side", i % 2 ? 1 : -1);
      });
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    reduced.addEventListener("change", tick);
    tick();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      reduced.removeEventListener("change", tick);
    };
  }, [part, editing, items.length]);
  if (pos < 0 || (key && !items.length)) return null;
  const name = title || defaultTitle,
    words = name.split(" "),
    last = words.splice(-1)[0];
  const href = /^https?:\/\/|^\/(?!\/)/i.test(contactUrl)
    ? contactUrl
    : content.swContact || "/services/contact-us";
  return (
    <div ref={root} className={"spg sp-" + part + (editing ? " sp-edit" : "")} data-no-motion="">
      {part === "workflow" ? (
        <Workshop title={name} editing={editing} />
      ) : part === "cta" ? (
        <div className="sp-width">
          <div>
            <small>08 / Next steps</small>
            <h2>{name}</h2>
            <p>
              From writing your first line of code to delivering a complete software solution, we help transform
              your ideas into reliable digital products.
            </p>
            <a href={editing ? undefined : href} className="sp-btn">
              Get a Free Consultation
              <ArrowUpRight />
            </a>
          </div>
          <div className="sp-emblem">
            <Scene kind="gate" editing={editing} />
            <Ribbon editing={editing} />
          </div>
        </div>
      ) : (
        <div className="sp-width">
          <header className="sp-heading">
            <small>
              {num(pos + 1)} /{" "}
              {["Services", "Applications", "Technology", "Workflow", "Industries", "Selected work", "FAQ"][pos]}
            </small>
            <h2>
              {words.join(" ")} <em>{last}</em>
            </h2>
          </header>
          {part === "services" && <ServiceStory items={items} editing={editing} />}
          {part === "solutions" && <Solutions items={items} />}
          {part === "tools" && <Keyboard items={items} />}
          {part === "industries" && <Sectors editing={editing} items={items} />}
          {part === "projects" && items.map((r) => <Project key={r.id} r={r} editing={editing} />)}
          {part === "faq" && (
            <div className="sp-questions">
              {faq.map(([q, a], i) => (
                <details key={q}>
                  <summary>
                    <span>{num(i)}</span>
                    {q}
                    <Plus />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
