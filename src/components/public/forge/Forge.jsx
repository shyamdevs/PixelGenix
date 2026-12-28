"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Plus,
  Boxes,
  ShoppingCart,
  Users,
  Factory,
  Wallet,
  PackageCheck,
  Truck,
  ClipboardList,
  Receipt,
} from "lucide-react";
import { parts, rows } from "./catalog";
import "./forge.css";
const steps = [
  [
    0,
    "Sales",
    "One order. Every team.",
    "Sales confirms 12 units. A single order record connects the warehouse, production and finance.",
    ClipboardList,
  ],
  [
    0.25,
    "Stock",
    "Reserve the stock.",
    "The warehouse sets aside 12 units. Available stock drops from 48 to 36.",
    Boxes,
  ],
  [
    0.61,
    "Production",
    "Pack and verify.",
    "The packing station checks the order and attaches its tracking label.",
    PackageCheck,
  ],
  [
    0.83,
    "Dispatch",
    "Ready for pickup.",
    "The loading team matches the parcel to the dispatch note before releasing the truck.",
    Truck,
  ],
  [
    1,
    "Finance",
    "Invoice issued.",
    "Finance bills 12 units at ₹750 each. The ₹9,000 balance is now awaiting payment.",
    Receipt,
  ],
];
function Floor({ title, editing, hero }) {
  const host = useRef(),
    jump = useRef(),
    [index, show] = useState(0),
    [flat, setFlat] = useState(false);
  useEffect(() => {
    const el = host.current,
      pin = el.firstElementChild,
      canvas = el.querySelector("canvas"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let engine,
      dead = false,
      inside = false,
      raf = 0,
      last = 0,
      time = 0,
      u = 0,
      v = 0,
      x = 0,
      y = 0,
      manual = 0,
      failed = false;
    const request = () => {
      if (!dead && inside && !raf) raf = requestAnimationFrame(draw);
    };
    function draw(now) {
      raf = 0;
      if (!inside || dead) return;
      const r = el.getBoundingClientRect(),
        p = el.classList.contains("fg-pin")
          ? Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - pin.offsetHeight)))
          : manual;
      const still = editing || mq.matches;
      show(p < 0.08 ? 0 : p < 0.43 ? 1 : p < 0.73 ? 2 : p < 0.89 ? 3 : 4);
      el.style.setProperty("--fg", p);
      if (!still) time += Math.min(0.05, (now - last) / 1000);
      last = now;
      u += (x - u) * 0.07;
      v += (y - v) * 0.07;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (engine && w && h) {
        engine.paint(w, h, p, time, still ? 0 : u, still ? 0 : v);
        if (!still && engine.animateIdle) request();
      }
    }
    function resize() {
      el.classList.toggle("fg-pin", !editing && !mq.matches && !failed && innerHeight >= 570);
      request();
    }
    function lost() {
      failed = true;
      engine?.dispose();
      engine = null;
      setFlat(true);
      resize();
    }
    function move(e) {
      const r = canvas.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      if (!engine?.animateIdle) {u=x;v=y;request();}
    }
    jump.current = (p) => {
      manual = p;
      if (!el.classList.contains("fg-pin")) {
        request();
        return;
      }
      const top = scrollY + el.getBoundingClientRect().top + p * (el.offsetHeight - pin.offsetHeight);
      if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1.55 });
      else window.scrollTo({ top, behavior: "smooth" });
    };
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      inside = e.isIntersecting;
      if (inside && !started) {
        started = true;
        import("./World")
          .then(({ createWorld }) => {
            if (!dead) {
              engine = createWorld(canvas);
              request();
            }
          })
          .catch(() => {
            if (!dead) lost();
          });
      }
      request();
    });
    io.observe(el);
    const ro = new ResizeObserver(request);
    ro.observe(canvas);
    const events = [
      [window, "resize", resize],
      [window, "scroll", request],
      [mq, "change", resize],
      [canvas, "pointermove", move],
      [canvas, "webglcontextlost", lost],
    ];
    events.forEach(([a, b, f]) => a.addEventListener(b, f, { passive: true }));
    resize();
    return () => {
      dead = true;
      events.forEach(([a, b, f]) => a.removeEventListener(b, f));
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      engine?.dispose();
    };
  }, [editing]);
  const H = hero ? "h2" : "h1",
    Icon = steps[index][4];
  return (
    <section className={"pg-fg fg-story" + (editing ? " fg-edit" : "")} data-no-motion="" ref={host}>
      <div className="fg-stage">
        <div className="fg-copy">
          <H>{title}</H>
          <div key={index} aria-live="polite">
            <strong>{steps[index][2]}</strong>
            <p>{steps[index][3]}</p>
          </div>
        </div>
        <div className="fg-model">
          <canvas aria-hidden="true" />
          {flat && <Icon />}
        </div>
        <footer>
          <div>
            <small>Demo order　/　PG-012</small>
            <span>Scroll or choose a stage</span>
          </div>
          <div className="fg-stops">
            {steps.map(([p, name, , , I], i) => (
              <button type="button" key={name} aria-pressed={index === i} onClick={() => jump.current?.(p)}>
                <I />
                {name}
              </button>
            ))}
          </div>
        </footer>
      </div>
    </section>
  );
}
const money = (x) => "₹" + x.toLocaleString("en-IN");
function Lab() {
  const [n, set] = useState(12),
    allocated = Math.min(48, n),
    due = Math.max(0, n - 48);
  return (
    <div className="fg-simulator">
      <div>
        <small>Sample order · ₹750 per unit</small>
        <label>
          Quantity <b>{n}</b>
          <input type="range" min="1" max="72" value={n} onChange={(e) => set(+e.target.value)} />
        </label>
        <div className="fg-bins" aria-hidden="true">
          {Array.from({ length: 48 }, (_, i) => (
            <i key={i} className={i < allocated ? "picked" : ""} />
          ))}
        </div>
        <p>
          {allocated} reserved · {48 - allocated} available
        </p>
      </div>
      <div className="fg-slip" aria-live="polite">
        <small>Draft invoice　 /　 Split delivery</small>
        {[
          ["Order value", money(n * 750)],
          ["Ready to ship", allocated + " units"],
          ["Backordered", due + " units"],
          ["Bill on dispatch", money(allocated * 750)],
        ].map(([k, v]) => (
          <div key={k}>
            {k}
            <strong>{v}</strong>
          </div>
        ))}
        <p>
          {due
            ? "Purchase request for " + due + " more units. Bill the remainder when it ships."
            : "In stock. No replenishment needed for this order."}
        </p>
      </div>
    </div>
  );
}
function Industries({ items }) {
  const [i, select] = useState(0),
    row = items[i] || items[0];
  return (
    <div className="fg-switch">
      <div>
        {items.map((r, j) => (
          <button type="button" aria-pressed={r === row} key={r.id} onClick={() => select(j)}>
            {r.title}
          </button>
        ))}
      </div>
      <article key={row.id} aria-live="polite">
        <small>{row.channel}</small>
        <h3>{row.title}</h3>
        <p>{row.description}</p>
      </article>
    </div>
  );
}
export default function Forge({ part = "story", title, content = {}, editing = false, contactUrl }) {
  const i = parts.findIndex((a) => a[0] === part),
    [, name, key] = parts[i] || [],
    items = rows(content, key);
  if (i < 0 || (key && !items.length && !editing)) return null;
  if (i === 0)
    return (
      <Floor
        title={title || name}
        editing={editing}
        hero={content.design?.sections?.some((s) => s.blocks?.some((b) => b.type === "video"))}
      />
    );
  const url = contactUrl || content.forgeContact || "/services/contact-us";
  return (
    <section className={"pg-fg fg-" + part} data-no-motion="">
      <div className="fg-inner">
        <header>
          <small>
            0{i + 1}　/　
            {["", "ERP modules", "Order simulator", "Industries", "Implementation", "FAQ", "PixelGenix"][i]}
          </small>
          <h2>{title || name}</h2>
        </header>
        {key && !items.length ? (
          <p>Add items in the admin panel.</p>
        ) : i === 1 ? (
          <div className="fg-grid">
            {items.map((r, j) => {
              const I =
                {
                  Sales: Receipt,
                  Operations: Boxes,
                  Finance: Wallet,
                  Purchasing: ShoppingCart,
                  People: Users,
                }[r.channel] || Factory;
              return (
                <article key={r.id}>
                  <I />
                  <small>{r.channel}</small>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </article>
              );
            })}
          </div>
        ) : i === 2 ? (
          <Lab />
        ) : i === 3 ? (
          <Industries items={items} />
        ) : i === 4 ? (
          <ol>
            {[
              ["Discovery", "Trace one order across teams and identify duplicate work."],
              ["Blueprint", "Define modules, access roles, approvals and integrations."],
              ["Configuration", "Build workflows and import a sample of your records."],
              ["Validation", "Reconcile totals and test exceptions with each department."],
              ["Go live", "Migrate the approved data, train users and monitor the first transactions."],
            ].map(([t, d], j) => (
              <li key={t}>
                <small>0{j + 1}</small>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        ) : i === 5 ? (
          <div>
            {items.map((r) => (
              <details key={r.id}>
                <summary>
                  {r.title}
                  <Plus />
                </summary>
                <p>{r.description}</p>
              </details>
            ))}
          </div>
        ) : (
          <>
            <p>Show us one workflow your team wants to improve.</p>
            <a
              href={
                editing
                  ? undefined
                  : /^(?:https?:\/\/|\/(?!\/)|mailto:|#)/i.test(url)
                    ? url
                    : "/services/contact-us"
              }
            >
              Plan my ERP <ArrowUpRight />
            </a>
            <div className="fg-sheets" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((j) => (
                <i key={j} style={{ "--n": j }} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
