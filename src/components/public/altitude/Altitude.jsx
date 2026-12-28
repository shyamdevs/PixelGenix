"use client";
import { useRef, useEffect, useState } from "react";
import { Cloud, Globe, Server, ArrowUpRight, Plus, ArrowDown, Mail, Archive } from "lucide-react";
import { parts, rows } from "./catalog";
import "./altitude.css";
const clamp = (x) => Math.max(0, Math.min(1, x));
const stops = [
  ["Domain", "Choose your address.", "Find a name that fits your brand and connect it to your site."],
  ["Cloud", "Build your infrastructure.", "Set up compute, storage and backups around your workload."],
  ["Hosting", "Bring your site online.", "Publish your website and plan for traffic, updates and support."],
];
function Flight({ title, editing, hero }) {
  const ref = useRef(),
    [index, set] = useState(0),
    manual = useRef(0),
    Heading = hero ? "h2" : "h1";
  useEffect(() => {
    const host = ref.current,
      stage = host.firstElementChild,
      canvas = host.querySelector("canvas"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let engine,
      visible = false,
      frame = 0,
      last = 0,
      time = 0,
      disposed = false,
      x = 0,
      y = 0,
      u = 0,
      v = 0,
      running = false,
      drag = 0,
      down = null;
    function request() {
      if (visible && !frame && !disposed) frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      frame = 0;
      if (!visible) return;
      const rect = host.getBoundingClientRect(),
        h = stage.offsetHeight,
        w = stage.offsetWidth;
      if (!h || !w) return;
      const p = host.classList.contains("at-pin") ? 2 * clamp(-rect.top / (rect.height - h)) : manual.current;
      const still = editing || mq.matches;
      if (!still) time += Math.min(0.05, (now - last) / 1000);
      last = now;
      u += (x - u) * 0.07;
      v += (y - v) * 0.07;
      set(Math.round(p));

      host.style.setProperty("--night", clamp((p - 0.88) * 1.45));
      if (engine) {
        engine.paint(w, h, p, time, still ? 0 : u + drag, still ? 0 : v);
        host.classList.add("at-loaded");
        if (!still) request();
      }
    }
    function resize() {
      host.classList.toggle(
        "at-pin",
        !editing && !mq.matches && !host.classList.contains("at-flat") && innerHeight >= 490,
      );
      request();
    }
    function pointer(e) {
      const r = canvas.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      if (down !== null) {
        drag += ((e.clientX - down) / r.width) * 27;
        down = e.clientX;
      }
      request();
    }
    function start(e) {
      if (!editing && !mq.matches) {
        down = e.clientX;
        canvas.setPointerCapture(e.pointerId);
      }
    }
    function end() {
      down = null;
    }
    function lost() {
      host.classList.remove("at-loaded", "at-pin");
      host.classList.add("at-flat");
      engine?.dispose();
      engine = null;
    }
    async function load() {
      if (running) return;
      running = true;
      try {
        const { createWorld } = await import("./World");
        if (disposed) return;
        engine = createWorld(canvas);
        request();
      } catch {
        lost();
      }
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        load();
        request();
      }
    });
    io.observe(host);
    const ro = new ResizeObserver(request);
    ro.observe(stage);
    resize();
    const bindings = [
      [window, "scroll", request],
      [window, "resize", resize],
      [mq, "change", resize],
      [host, "altitude", request],
      [canvas, "pointermove", pointer],
      [canvas, "pointerdown", start],
      [canvas, "lostpointercapture", end],
      [canvas, "webglcontextlost", lost],
    ];
    bindings.forEach(([target, event, fn]) => target.addEventListener(event, fn, { passive: true }));
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      engine?.dispose();
      bindings.forEach(([target, event, fn]) => target.removeEventListener(event, fn));
    };
  }, [editing]);
  function jump(i) {
    const el = ref.current;
    manual.current = i;
    if (!el.classList.contains("at-pin")) {
      set(i);
      el.dispatchEvent(new Event("altitude"));
      return;
    }
    const top =
      scrollY +
      el.getBoundingClientRect().top +
      (i * (el.offsetHeight - el.firstElementChild.offsetHeight)) / 2;
    if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1.6 });
    else window.scrollTo({ top, behavior: "smooth" });
  }
  return (
    <section ref={ref} className={"pg-at at-flight" + (editing ? " at-edit" : "")} data-no-motion="">
      <div className="at-stage">
        <div className="at-backup" aria-hidden="true">
          {[Globe, Cloud, Server].map((Icon, i) => (
            <Icon key={i} style={{ opacity: index === i ? 1 : 0.16 }} />
          ))}
        </div>
        <canvas aria-label="3D cloud infrastructure. Drag horizontally to orbit, or use the channel buttons." />
        <div className="at-heading">
          <Heading>{title}</Heading>
          <div key={index}>{stops[index][1]}</div>
        </div>
        <div className="at-dock">
          <p aria-live="polite">{stops[index][2]}</p>
          <div>
            {stops.map(([label], i) => (
              <button key={label} type="button" aria-pressed={i === index} onClick={() => jump(i)}>
                <span>0{i + 1}</span> {label}
              </button>
            ))}
          </div>
          <small>
            <ArrowDown /> Scroll to travel
          </small>
        </div>
      </div>
    </section>
  );
}
const icons = { Cloud, Domain: Globe, Hosting: Server, Email: Mail, Backup: Archive };
function Domain() {
  const [name, change] = useState("yourbrand"),
    [ext, choose] = useState(".in");
  const valid = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(name),
    addr = name + ext;
  return (
    <div className="at-test">
      <div>
        <div className="at-input">
          <input
            aria-label="Domain name without extension"
            autoCapitalize="off"
            spellCheck="false"
            value={name}
            maxLength={63}
            onChange={(e) => change(e.target.value.toLowerCase())}
          />
          <strong>{ext}</strong>
        </div>
        <div className="at-pick">
          {[".in", ".com", ".org", ".net", ".dev"].map((t) => (
            <button type="button" key={t} aria-pressed={ext === t} onClick={() => choose(t)}>
              {t}
            </button>
          ))}
        </div>
        <p>Preview only. Check availability with a registrar before ordering.</p>
      </div>
      <div className="at-paper" aria-live="polite" key={ext}>
        {valid ? (
          <>
            <span>
              <Globe />
              {addr}
            </span>
            <span>
              <Mail />
              hello@{addr}
            </span>
          </>
        ) : (
          <p>Use letters, numbers and internal hyphens. Leave off the extension.</p>
        )}
      </div>
    </div>
  );
}
function Hosting({ items }) {
  const [id, choose] = useState(null),
    active = items.findIndex((r) => r.id === id),
    i = Math.max(0, active),
    row = items[i];
  return (
    <div className="at-host">
      <div className="at-pick">
        {items.map((r, j) => (
          <button key={r.id} type="button" aria-pressed={j === i} onClick={() => choose(r.id)}>
            {r.title}
          </button>
        ))}
      </div>
      <div key={row.id} className="at-unit">
        <div aria-hidden="true">
          {Array.from({ length: 3 + (i % 3) * 2 }, (_, j) => (
            <i key={j} style={{ "--j": j }} />
          ))}
        </div>
        <div aria-live="polite">
          <small>{row.channel}</small>
          <h3>{row.title}</h3>
          <p>{row.description}</p>
        </div>
      </div>
    </div>
  );
}
function Runway({ editing }) {
  const ref = useRef();
  useEffect(() => {
    if (editing) return;
    const el = ref.current;
    function update() {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--fill", clamp((innerHeight * 0.77 - r.top) / r.height));
      Array.from(el.children).forEach((c) =>
        c.classList.toggle("at-on", c.getBoundingClientRect().top < innerHeight * 0.77),
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [editing]);
  return (
    <ol ref={ref}>
      {[
        ["Map the workload", "Review traffic, storage, email and the software your site needs."],
        ["Prepare the environment", "Set up hosting and stage a copy away from live traffic."],
        ["Test the switch", "Check forms, checkout, backups and email before changing DNS."],
        ["Go live", "Point the domain to the new host and verify HTTPS."],
        ["Watch and tune", "Review logs and resource usage, then adjust capacity and maintenance."],
      ].map(([name, d], i) => (
        <li key={name}>
          <small>0{i + 1}</small>
          <h3>{name}</h3>
          <p>{d}</p>
        </li>
      ))}
    </ol>
  );
}
export default function Altitude({ content = {}, part = "story", title, contactUrl, editing = false }) {
  const i = parts.findIndex(([k]) => k === part),
    [, heading, key] = parts[i] || [],
    items = rows(content, key);
  if (i < 0 || (key && !items.length && !editing)) return null;
  if (!i)
    return (
      <Flight
        title={title || heading}
        editing={editing}
        hero={content.design?.sections?.some((s) => s.blocks?.some((b) => b.type === "video"))}
      />
    );
  const url = contactUrl || content.altitudeContact || "/services/contact-us";
  return (
    <section className={"pg-at at-" + part} data-no-motion="">
      <div className="at-inner">
        <header>
          <small>
            0{i + 1} &nbsp; / &nbsp;{" "}
            {
              [
                "",
                "Our services",
                "Domain preview",
                "Hosting options",
                "Launch process",
                "Support",
                "PixelGenix",
              ][i]
            }
          </small>
          <h2>{title || heading}</h2>
        </header>
        {key && !items.length ? (
          <p>Add items in the admin panel.</p>
        ) : part === "services" ? (
          <div className="at-grid">
            {items.map((r, j) => {
              const Icon = icons[r.channel] || Cloud;
              return (
                <article key={r.id}>
                  <Icon />
                  <small>0{j + 1}</small>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </article>
              );
            })}
          </div>
        ) : part === "domain" ? (
          <Domain />
        ) : part === "hosting" ? (
          <Hosting items={items} />
        ) : part === "process" ? (
          <Runway editing={editing} />
        ) : part === "faq" ? (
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
            <p>Tell us about your website, your traffic and what you want to build next.</p>
            <a
              href={
                editing
                  ? undefined
                  : /^(?:https?:\/\/|\/(?!\/)|mailto:|#)/i.test(url)
                    ? url
                    : "/services/contact-us"
              }
            >
              Plan my launch <ArrowUpRight />
            </a>
            <div aria-hidden="true" className="at-tunnel">
              {Array.from({ length: 14 }, (_, j) => (
                <i key={j} style={{ "--j": j }} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
