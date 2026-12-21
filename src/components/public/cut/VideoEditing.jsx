"use client";
import { useRef, useState, useEffect } from "react";
import {
  Building2,
  Clapperboard,
  Smartphone,
  Megaphone,
  Package,
  Heart,
  Layers,
  Palette,
  Mic,
  MonitorPlay,
  Play,
  ArrowUpRight,
  X,
  Plus,
} from "lucide-react";
import { cutSections, cutRows, categories, logo, capabilities, processSteps, faq } from "./data";
import "./cut.css";
import EditingProcessDial from "./EditingProcessDial";

import Comparison from "./Comparison";
function Player({ item, close }) {
  const dialog = useRef(null),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const d = dialog.current,
      old = document.body.style.overflow;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      d.close();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      data-lenis-prevent=""
      aria-label={item.title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div>
        <button aria-label="Close video" onClick={close}>
          <X />
        </button>
        <video
          controls
          autoPlay
          playsInline
          poster={item.image.url}
          src={item.video.url}
          onError={() => setFailed(true)}
        />
        <h3>{item.title}</h3>
        <p>{failed ? "This video is unavailable. Please check the video link." : item.description}</p>
      </div>
    </dialog>
  );
}
function Portfolio({ items, preview, href }) {
  const [filter, select] = useState("All Projects"),
    [current, open] = useState(null);
  const visible = items.filter(
    (p) => p.video?.url && p.image?.url && (filter === "All Projects" || filter === p.category),
  );
  return (
    <>
      {items.length > 0 && (
        <div className="ve-filter">
          {["All Projects", ...categories].map((c) => (
            <button key={c} aria-pressed={filter === c} onClick={() => select(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="ve-wall" key={filter}>
        {visible.map((p, i) => (
          <button
            key={p.id}
            disabled={preview}
            aria-label={"Play " + p.title}
            onClick={() => open(p)}
            style={{ "--n": i % 6 }}
          >
            <div>
              <img loading="lazy" alt="" src={p.image.url} />
              <i>
                <Play fill="currentColor" />
              </i>
            </div>
            <small>{p.category}</small>
            <h3>{p.title}</h3>
          </button>
        ))}
      </div>
      {!visible.length && (
        <p className="ve-empty">
          {preview ? (
            "Add videos in Creative Portfolio."
          ) : items.length ? (
            "No videos in this category yet."
          ) : (
            <a href={href}>Request a showreel for your brief ↗</a>
          )}
        </p>
      )}
      {current && <Player item={current} close={() => open(null)} />}
    </>
  );
}
function Signal({ index }) {
  const Icon = [Building2, Clapperboard, Smartphone, Megaphone, Package, Heart, Layers, Palette, Mic, MonitorPlay][
    index % 10
  ];

  return (
    <div className={"ve-signal ve-s" + (index % 10)} aria-hidden="true">
      <Icon />
      {Array.from({ length: 28 }, (_, n) => (
        <i
          key={n}
          style={{
            "--n": n,
            "--amp": 0.17 + 0.8 * Math.abs(Math.sin(n * 0.42 + index) * Math.cos(n * 0.19 - index)),
          }}
        />
      ))}
    </div>
  );
}
export default function VideoEditing({ content, preview = false, href = "/services/contact-us" }) {
  const root = useRef(null);
  useEffect(() => {
    if (preview) return;
    const el = root.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const nodes = [...el.querySelectorAll(".ve-track li,.ve-mix li,.ve-contact,.ve-mix ol")];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          target.classList.toggle("ve-in", isIntersecting);
        }),
      { rootMargin: "60px" },
    );
    el.querySelectorAll("section, .ve-card, .ve-dock article, .ve-sector").forEach((n) => io.observe(n));
    function draw() {
      frame = 0;
      el.classList.toggle("ve-live", !reduce.matches);
      if (reduce.matches) return;
      for (const node of nodes) {
        const r = node.getBoundingClientRect(),
          v = Math.max(0, Math.min(1, (innerHeight * 0.78 - r.top) / (r.height + innerHeight * 0.09)));
        node.style.setProperty("--v", v.toFixed(3));
      }
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const ro = new ResizeObserver(tick);
    ro.observe(el);
    draw();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    reduce.addEventListener("change", tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      reduce.removeEventListener("change", tick);
    };
  }, [preview, content]);
  const rows = (k) => cutRows(content, k);
  const part = (n, title, body) => {
    const [id, label, key] = cutSections[n];
    if (key && !rows(key).length) return null;
    return (
      <section className={"ve-" + id} data-managed={preview ? id : undefined}>
        <div className="ve-width">
          <header>
            <small>
              <i />
              {String(n + 2).padStart(2, "0")} / {label}
            </small>
            <h2>{title}</h2>
            {id === "process" && <EditingProcessDial preview={preview} total={processSteps.length} />}
          </header>
          {body}
        </div>
      </section>
    );
  };
  return (
    <div ref={root} className={"ve" + (preview ? " ve-preview" : "")} data-no-motion="">
      <Comparison preview={preview} pair={content?.cutPair} />
      {part(
        1,
        <>
          Our Video Editing <em>Services</em>
        </>,
        <div className="ve-deck">
          {rows("cutServices").map((r, i) => (
            <article className="ve-card" key={r.id} style={{ "--n": i % 3 }}>
              <div>
                {r.image?.url ? <img src={r.image.url} alt="" loading="lazy" /> : <Signal index={i} />}
                <small>V{String(i + 1).padStart(2, "0")}</small>
              </div>
              <h3>{r.title}</h3>
              <p>{r.description}</p>
            </article>
          ))}
        </div>,
      )}
      {part(
        2,
        <>
          Creativity You Can See. <em>Quality You Can Feel.</em>
        </>,
        <Portfolio preview={preview} href={href} items={rows("cutPortfolio")} />,
      )}
      {part(
        3,
        <>
          More Than Just <em>Cutting Clips.</em>
        </>,
        <ol>
          {capabilities.map((name, i) => (
            <li key={name}>
              <b>
                {i % 3 === 2 ? "A" : "V"}
                {i + 1}
              </b>
              <span>{name}</span>
            </li>
          ))}
        </ol>,
      )}
      {part(
        4,
        <>
          Tools & <em>Technologies</em>
        </>,
        <div className="ve-dock">
          {rows("cutTools").map((t, i) => (
            <article key={t.id} style={{ "--n": i % 6 }}>
              <img loading="lazy" alt="" src={t.image?.url || logo(t.id) || undefined} />
              <h3>{t.title}</h3>
              <p>{t.description}</p>
            </article>
          ))}
        </div>,
      )}
      {part(
        5,
        <>
          Industries We <em>Create For</em>
        </>,
        <div className="ve-sectors">
          {rows("cutIndustries").map((r, i) => (
            <article key={r.id} className="ve-sector" style={{ "--n": i % 4 }}>
              {r.image?.url ? (
                <img loading="lazy" src={r.image.url} alt="" />
              ) : (
                <small>SCENE {String(i + 1).padStart(2, "0")}</small>
              )}
              <h3>{r.title}</h3>
              <p>{r.description}</p>
            </article>
          ))}
        </div>,
      )}
      {part(
        6,
        <>
          Our Video <em>Editing Process</em>
        </>,
        <div>
          <ol className="ve-track">
            {processSteps.map(([a, b], i) => (
              <li key={a}>
                <small>STEP 0{i + 1} / 06</small>
                <h3>{a}</h3>
                <p>{b}</p>
              </li>
            ))}
          </ol>
          <p>Revision rounds and delivery timelines depend on your project agreement.</p>
        </div>,
      )}
      {part(
        7,
        <>
          Frequently Asked <em>Questions</em>
        </>,
        <div>
          {faq.map(([q, a]) => (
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
      {part(
        8,
        <>
          Your Vision. Our Editing. <em>One Powerful Video.</em>
        </>,
        <>
          <p>
            Have footage waiting to become something extraordinary? Let's create videos that tell your story and
            make your brand stand out.
          </p>
          <a href={preview ? undefined : href}>
            Let's Create Together <ArrowUpRight />
          </a>
        </>,
      )}
    </div>
  );
}
