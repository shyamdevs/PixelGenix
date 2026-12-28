"use client";
import Expanded from "./Expanded";
import Posters from "./Posters";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Search,
  Layers,
  X,
} from "lucide-react";
import Kinetic from "./Kinetic";
import { directory } from "./content";
import { services } from "./catalog";
import "./parade.css";
import "./expanded.css";
function Intro({ items, editing, title, hero, overviewText, actionText }) {
  const ref = useRef(),
    [step, setStep] = useState(0),
    active = items[step % items.length],
    H = hero ? "h2" : "h1";
  useEffect(() => {
    if (editing) return;
    const el = ref.current,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      x = 0,
      y = 0;
    function draw() {
      frame = 0;
      const r = el.getBoundingClientRect(),
        p = media.matches ? 0 : Math.min(1, Math.max(0, -r.top / r.height));
      el.style.setProperty("--roll", p);
      el.style.setProperty("--x", media.matches ? 0 : x);
      el.style.setProperty("--y", media.matches ? 0 : y);
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function move(e) {
      const r = el.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      request();
    }
    function leave() {
      x = y = 0;
      request();
    }
    const events = [
      [el, "pointermove", move],
      [el, "pointerleave", leave],
      [window, "scroll", request],
      [window, "resize", request],
      [media, "change", request],
    ];
    events.forEach(([a, b, f]) => a.addEventListener(b, f, { passive: true }));
    draw();
    return () => {
      cancelAnimationFrame(frame);
      events.forEach(([a, b, f]) => a.removeEventListener(b, f));
    };
  }, [editing]);
  function browse() {
    const node = document.querySelector(".pd-directory");
    if (!node) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.lenis?.scrollTo)
      window.lenis.scrollTo(node, { offset: -78, immediate: still });
    else
      window.scrollTo({
        top: scrollY + node.getBoundingClientRect().top - 78,
        behavior: still ? "instant" : "smooth",
      });
    node.focus({ preventScroll: true });
  }
  return (
    <section
      ref={ref}
      className={"pg-pd pd-intro" + (editing ? " pd-edit" : "")}
      data-no-motion=""
    >
      <div className="pd-wrap">
        <div className="pd-lead">
          <small>PixelGenix　 /　 All services</small>
          <H>
            {title || (
              <>
                What can <br />
                we build
                <br />
                <em>
                  together?
                  <svg viewBox="0 0 410 33" aria-hidden="true">
                    <path d="M3 25Q180 -5 399 10Q312 9 180 29" />
                  </svg>
                </em>
              </>
            )}
          </H>
          <p>{overviewText||"Start with a website, a new brand or a faster way to run your business. Find the team for your next move."}</p>
          <button
            type="button"
            className="pd-go"
            onClick={browse}
            disabled={editing}
          >
            {actionText || (items.length
              ? "Explore " +
                items.length +
                (items.length === 1 ? " service" : " services")
              : "Explore services")}{" "}
            <ArrowDown />
          </button>
        </div>
        <div className="pd-show">
          <Kinetic
            items={items}
            step={step}
            change={setStep}
            editing={editing}
          />
          {active && (
            <div className="pd-remote">
              <button
                type="button"
                aria-label="Previous service"
                onClick={() =>
                  setStep((s) => (s + items.length - 1) % items.length)
                }
              >
                <ArrowLeft />
              </button>
              <a
                href={editing ? undefined : active.href}
                key={active.id}
                aria-live="polite"
              >
                <span>{active.n}</span>
                {active.name}
                <ArrowUpRight />
              </a>
              <button
                type="button"
                aria-label="Next service"
                onClick={() => setStep((s) => (s + 1) % items.length)}
              >
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
function Ticket({ item, editing }) {
  const { Icon } = item;
  return (
    <a
      className="pd-ticket"
      data-kind={item.type}
      href={editing ? undefined : item.href}
      key={item.id}
    >
      <div className="pd-visual" aria-hidden="true">
        <div className="pd-rings" />
        <span>{item.n}</span>
        <b>PIXELGENIX</b>
        <svg viewBox="0 0 400 226" className="pd-orbits">
          <path
            d="M-5 160Q65 35 144 114T298 115T420 46"
            strokeDasharray="5 7"
          />
          <path
            d="M68 78q0 24 24 24-24 0-24 24 0-24-24-24 24 0 24-24M326 142q0 16 16 16-16 0-16 16 0-16-16-16 16 0 16-16"
            fill="#ffab43"
          />
        </svg>
        <Posters Icon={Icon} />
      </div>
      <div className="pd-text">
        <small>
          {item.type} / {item.n}
        </small>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <span>
          View service <ArrowUpRight />
        </span>
      </div>
    </a>
  );
}
function Directory({ items, editing, title }) {
  const [query, search] = useState(""),
    [filter, pick] = useState("All"),
    [wanted, choose] = useState(null),
    ref = useRef();
  const groups = ["All", ...new Set(items.map((s) => s.type))],
    kind = groups.includes(filter) ? filter : "All";
  const visible = items.filter(
    (s) =>
      (kind === "All" || kind === s.type) &&
      [s.name, s.type, s.description]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const active = visible.find((s) => s.id === wanted) || visible[0];
  const rowIds = JSON.stringify(visible.map((s) => s.id));
  useEffect(() => {
    if (editing) return;
    const el = ref.current,
      rows = [...el.querySelectorAll(".pd-row")],
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    function sync() {
      raf = 0;
      if (!rows.length || motion.matches || innerWidth < 920) return;
      const zone = innerHeight * 0.49;
      let nearest = rows[0],
        distance = Infinity;
      for (const row of rows) {
        const r = row.getBoundingClientRect(),
          d = Math.abs(r.top + r.height / 2 - zone);
        if (d < distance) {
          nearest = row;
          distance = d;
        }
      }
      choose(JSON.parse(nearest.dataset.key));
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(sync);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    sync();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [rowIds, editing]);
  return (
    <section
      className={"pg-pd pd-directory" + (editing ? " pd-edit" : "")}
      ref={ref}
      tabIndex={-1}
      data-no-motion=""
    >
      <div className="pd-wrap">
        <small>Service directory　 /　 {items.length}</small>
        <div className="pd-title">
          <h2>{title || "Explore our services."}</h2>
          <label>
            <Search />
            <input
              type="search"
              placeholder="Search services"
              aria-label="Search services"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => search("")}
              >
                <X />
              </button>
            )}
          </label>
        </div>
        <nav className="pd-filters" aria-label="Filter services">
          {groups.map((g) => (
            <button
              type="button"
              key={g}
              aria-pressed={g === kind}
              onClick={() => pick(g)}
            >
              {g}
            </button>
          ))}
          <span aria-live="polite">
            {visible.length} of {items.length}
          </span>
        </nav>
        {!active ? (
          <div className="pd-empty">
            {items.length ? (
              <>
                <p>No services match these filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    pick("All");
                    search("");
                  }}
                >
                  Show all services
                </button>
              </>
            ) : (
              <p>
                {editing
                  ? "Add enabled submenu pages under All Service."
                  : "Our service list is being updated. Please contact our team."}
              </p>
            )}
          </div>
        ) : (
          <div className="pd-display">
            <div>
              {visible.map((s) => (
                <a
                  className="pd-row"
                  href={editing ? undefined : s.href}
                  key={s.id}
                  data-key={JSON.stringify(s.id)}
                  data-active={active === s}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") choose(s.id);
                  }}
                  onFocus={() => choose(s.id)}
                >
                  <span>{s.n}</span>
                  <aside aria-hidden="true">
                    <Posters Icon={s.Icon} />
                  </aside>
                  <div>
                    <h3>{s.name}</h3>
                    <p>{s.description}</p>
                  </div>
                  <ArrowUpRight />
                </a>
              ))}
            </div>
            <div className="pd-stack">
              <Ticket key={active.id} item={active} editing={editing} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
export default function Parade({
  content = {},
  editing = false,
  part = "intro",
  title,
  contactUrl,overviewText,actionText,
}) {
  const items = directory(content.paradeItems || [], content.paradeData).filter(
    (r) => r.enabled !== false,
  );
  if (part === "intro")
    return (
      <Intro overviewText={overviewText} actionText={actionText}
        items={items}
        editing={editing}
        title={title}
        hero={content.design?.sections?.some((s) =>
          s.blocks?.some((b) => b.type === "video"),
        )}
      />
    );
  if (part === "directory")
    return <Directory items={items} editing={editing} title={title} />;
  if (part !== "contact")
    return (
      <Expanded
        {...{
          items,
          part,
          editing,
          title,
          data: content.paradeData,
          projects: content.paradeProjects,
        }}
      />
    );
  const url = contactUrl || content.paradeContact || "/services/contact-us";
  return (
    <section className="pg-pd pd-contact" data-no-motion="">
      <div className="pd-wrap">
        <div className="pd-mail" aria-hidden="true">
          <i />
          <b />
          <div />
          <span>✳</span>
        </div>
        <div>
          <small>Talk to PixelGenix</small>
          <h2>{title || "Have a project in mind?"}</h2>
          <p>{overviewText||"Tell us what you’re working on. We’ll help you choose where to start."}</p>
          <a
            className="pd-go"
            href={
              editing
                ? undefined
                : /^(https?:\/\/|\/(?!\/)|mailto:|#)/i.test(url)
                  ? url
                  : "/services/contact-us"
            }
          >
            {actionText||"Let’s talk"} <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  );
}
