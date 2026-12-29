"use client";
import { useCallback, useEffect, useState, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Monitor,
  Smartphone,
  CodeXml,
  ChartSpline,
  Users,
  ShieldCheck,
  Workflow,
  Megaphone,
  HeartPulse,
  GraduationCap,
  ShoppingBag,
  Building2,
  Landmark,
  Plane,
  Factory,
  Rocket,
  Fingerprint,
  Layers,
  Timer,
  MousePointer2,
  Blocks,
  Headset,
  Send,
} from "lucide-react";
import { request } from "../../api";
import { fetchBlogs } from "../public/blogData";
import {
  defaults,
  metrics,
  categories,
  latest,
  resolveService,
  route,
} from "./data";
import { ArticleBook } from "../public/BlogBook";
import { City, Journey, Toolkit } from "./Chapters";
import "./home.css";
const icons = [
    Monitor,
    Smartphone,
    CodeXml,
    ChartSpline,
    Users,
    ShieldCheck,
    Workflow,
    Megaphone,
  ],
  sectors = [
    HeartPulse,
    GraduationCap,
    ShoppingBag,
    Building2,
    Landmark,
    Plane,
    Factory,
    Rocket,
  ];
const reasons = [
  [
    Fingerprint,
    "Customized Digital Solutions",
    "We start with how your team works and design around the tasks that matter.",
  ],
  [
    Layers,
    "Modern Technologies",
    "We choose tools that fit your budget, integrations and maintenance needs.",
  ],
  [
    Timer,
    "Performance-Focused Development",
    "We check loading times and interactions on the devices your customers use.",
  ],
  [
    MousePointer2,
    "User-Centric Design",
    "We test the steps people take to buy, book or get in touch.",
  ],
  [
    Blocks,
    "Scalable Architecture",
    "Separate modules let you add features as your business changes.",
  ],
  [
    Headset,
    "Reliable Support & Maintenance",
    "We plan updates, issue handling and handover with your team.",
  ],
];
const process = [
  ["Discover", "Map your goals, customers and requirements."],
  ["Plan", "Agree on scope, milestones and a technical roadmap."],
  ["Design", "Try a working prototype and refine the user journey."],
  ["Develop", "Build the product and connect your systems."],
  [
    "Test & Launch",
    "Check functionality, speed and responsiveness before release.",
  ],
  ["Support & Grow", "Improve the product with feedback and ongoing support."],
];
function Heading({ tag, children }) {
  return (
    <header>
      <small>{tag}</small>
      <h2>{children}</h2>
    </header>
  );
}
import { Sequence, Services } from "./Sequence";
function Projects({ rows }) {
  const [filter, set] = useState("All Projects"),
    [index, pick] = useState(0),
    start = useRef(null);
  const list = rows.filter(
    (r) => filter === "All Projects" || r.category === filter,
  );
  const move = (d) => pick((i) => (i + d + list.length) % list.length);
  const r = list[index % list.length];
  return (
    <section className="hz-work">
      <Heading tag="Selected work">Featured projects.</Heading>
      <div className="hz-filters">
        {["All Projects", ...categories].map((v) => (
          <button
            key={v}
            aria-pressed={v === filter}
            onClick={() => {
              set(v);
              pick(0);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {r ? (
        <div
          className="mer-book"
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const delta = e.changedTouches[0].clientX - start.current;
            if (Math.abs(delta) > 55) move(delta > 0 ? -1 : 1);
          }}
        >
          <div className="mer-slides" style={{ "--at": index }}>
            {list.map((item, i) => (
              <button
                key={item.id}
                onClick={() => pick(i)}
                aria-label={"Show " + item.title}
                aria-pressed={index === i}
                style={{
                  "--diff": i - index,
                  visibility: Math.abs(i - index) > 1 ? "hidden" : "visible",
                }}
              >
                <div
                  className={
                    item.category === "Mobile Apps"
                      ? "mer-phone"
                      : "mer-desktop"
                  }
                >
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
              </button>
            ))}
          </div>
          <div className="mer-detail" key={r.id} aria-live="polite">
            <div>
              <small>{r.category}</small>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
              <p>{r.tech}</p>
            </div>
            <a href={r.url} className="hz-btn">
              View Project <ArrowUpRight />
            </a>
            {list.length > 1 && (
              <div className="mer-nav">
                <button onClick={() => move(-1)} aria-label="Previous project">
                  <ArrowLeft />
                </button>
                {index + 1} / {list.length}
                <button onClick={() => move(1)} aria-label="Next project">
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <p>No featured projects in this category yet.</p>
      )}
    </section>
  );
}
function Quotes({ rows }) {
  const [i, go] = useState(0),
    r = rows[i % rows.length];
  return (
    <section className="hz-quote">
      <small>Client testimonials</small>
      <div aria-live="polite" key={r.id}>
        <blockquote>“{r.body}”</blockquote>
        <b>
          {r.image && <img src={r.image} loading="lazy" alt="" />}
          {r.title}
        </b>
        <p>{r.role}</p>
      </div>
      {rows.length > 1 && (
        <div className="hz-filters">
          <button
            aria-label="Previous testimonial"
            onClick={() => go((i + rows.length - 1) % rows.length)}
          >
            <ArrowLeft />
          </button>
          {i + 1} / {rows.length}
          <button
            aria-label="Next testimonial"
            onClick={() => go((i + 1) % rows.length)}
          >
            <ArrowRight />
          </button>
        </div>
      )}
    </section>
  );
}
function Contact({ services, preview }) {
  const [state, set] = useState(""),
    lock = useRef(false);
  async function send(e) {
    e.preventDefault();
    if (preview || lock.current) return;
    const form = e.currentTarget,
      fields = Object.fromEntries(new FormData(form));
    if (!fields.name.trim() || !fields.message.trim())
      return set("Enter your name and project details.");
    lock.current = true;
    set("Sending…");
    try {
      const result = await request("/messages", {
        method: "POST",
        body: JSON.stringify({
          name: fields.name,
          email: fields.email,
          formName: "Homepage project enquiry",
          channel: "form",
          pagePath: "/",
          answers: Object.entries(fields).map(([label, value]) => ({
            label,
            value,
          })),
        }),
      });
      if (!result?.ok) throw Error("Please try again.");
      form.reset();
      set("Thanks! Your project enquiry has been sent.");
    } catch (err) {
      set(err.message);
    } finally {
      lock.current = false;
    }
  }
  return (
    <section id="pg-enquiry" className="hz-two hz-contact">
      <div>
        <Heading tag="Start your project">
          What would you like to <em>build?</em>
        </Heading>
        <p>
          Tell us about your idea, your audience and the first thing you want to
          launch.
        </p>
      </div>
      <form onSubmit={send}>
        <fieldset disabled={state === "Sending…"}>
          <label>
            Your name
            <input name="name" autoComplete="name" required maxLength={160} />
          </label>
          <label>
            Email address
            <input
              name="email"
              autoComplete="email"
              type="email"
              required
              maxLength={200}
            />
          </label>
          <label>
            Service
            <select name="service">
              <option>Help me choose</option>
              {services.map((r) => (
                <option key={r.id}>{r.title}</option>
              ))}
            </select>
          </label>
          <label>
            Project details
            <textarea name="message" maxLength={2500} rows="3" required />
          </label>
          <button className="hz-btn" disabled={preview}>
            Send enquiry <Send size={18} />
          </button>
          <p role="status">
            {preview ? "Offline preview • Sending disabled" : state}
          </p>
        </fieldset>
      </form>
    </section>
  );
}
function useMotion(ref, content) {
  useEffect(() => {
    const root = ref.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf;
    const nodes = [
      ...root.querySelectorAll(
        ".hz-contact,.hz-reasons,.hz-metrics,.hz-reasons article,.hz-blog button",
      ),
    ];
    function draw() {
      raf = 0;
      for (const el of nodes) {
        const r = el.getBoundingClientRect(),
          v = reduce.matches
            ? 1
            : Math.min(
                1,
                Math.max(
                  0,
                  (innerHeight * 0.92 - r.top) /
                    (Math.min(r.height, innerHeight) * 0.75),
                ),
              );
        el.style.setProperty("--phase", v);
        for (const n of el.querySelectorAll("[data-value]")) {
          const raw = n.dataset.value;
          const val =
            v >= 1
              ? raw
              : (parseFloat(raw) * (1 - (1 - v) ** 3)).toFixed(
                  raw.split(".")[1]?.replace("+", "").length || 0,
                );
          if (n.textContent !== val) n.textContent = val;
        }
      }
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    const obs = new ResizeObserver(tick);
    obs.observe(root);
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    reduce.addEventListener("change", tick);
    draw();
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      reduce.removeEventListener("change", tick);
    };
  }, [content]);
}
export default function Home({ menu = [], demo }) {
  const [data, put] = useState(demo?.content || {}),
    [posts, show] = useState(demo?.posts || []),
    ref = useRef(null);
  const [reading, read] = useState(null);
  const close = useCallback(() => read(null), []);
  useMotion(ref, data);
  useEffect(() => {
    if (demo) return;
    let active = true;
    request("/homepage")
      .then((d) => {
        if (active) put(d.content || {});
      })
      .catch(() => {});
    function refresh() {
      if (!document.hidden)
        fetchBlogs()
          .then((d) => {
            if (active) show(latest(d.posts));
          })
          .catch(() => {});
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [demo]);
  const {
    highlights,
    services,
    projects,
    industries,
    tools,
    achievements,
    testimonials,
  } = { ...defaults, ...data };
  const groups = [...new Set(tools.map((t) => t.category))];
  return (
    <div className="hz mer" ref={ref} data-no-motion="">
      <section className="hz-summary">
        <div>
          <strong>PixelGenix IT Solutions</strong>
          <p>
            Websites, apps, business software and digital marketing, from design
            to launch.
          </p>
        </div>
        <div>
          <a href="#pg-services">
            Explore services <ArrowRight />
          </a>
          <a className="hz-btn" href="#pg-enquiry">
            Start a project <ArrowUpRight />
          </a>
        </div>
      </section>
      {Object.keys(highlights).length > 0 && (
        <section className="hz-metrics">
          {metrics.map(
            (label, i) =>
              highlights[i] && (
                <div key={label}>
                  <strong data-value={highlights[i]}>{highlights[i]}</strong>
                  {label}
                </div>
              ),
          )}
        </section>
      )}
      <Sequence menu={menu} />
      {!!services.length && (
        <Services rows={services} menu={menu} icons={icons} />
      )}
      <section className="hz-reasons hz-two">
        <Heading tag="Why choose PixelGenix?">
          More Than Technology. We’re Your <em>Digital Growth Partner.</em>
        </Heading>
        <div className="mer-list">
          {reasons.map(([I, title, body], i) => (
            <article key={title}>
              <span>0{i + 1}</span>
              <I />
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      {!!projects.length && <Projects rows={projects} />}
      {!!industries.length && <City rows={industries} icons={sectors} />}
      <Journey stages={process} />
      {!!tools.length && <Toolkit tools={tools} groups={groups} />}
      {!!achievements.length && (
        <section className="hz-achieve">
          <Heading tag="Milestones">Achievements & statistics.</Heading>
          <div className="hz-two">
            {achievements.map((r) => (
              <article key={r.id}>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      {!!testimonials.length && <Quotes rows={testimonials} />}
      {!!posts.length && (
        <section className="hz-blog">
          <Heading tag="From the team">Latest blogs & insights.</Heading>
          <div>
            {posts.map((r) => (
              <button
                type="button"
                key={r.id}
                aria-haspopup="dialog"
                onClick={() => read(r)}
              >
                {r.cover?.url ? (
                  <img loading="lazy" alt="" src={r.cover.url} />
                ) : (
                  <i>{r.title[0]}</i>
                )}
                <small>{r.category || "Insights"}</small>
                <h3>{r.title}</h3>
                <p>{r.excerpt || r.content.slice(0, 140)}</p>
                <b>
                  Read More <ArrowUpRight />
                </b>
              </button>
            ))}
          </div>
        </section>
      )}
      {reading && <ArticleBook post={reading} onClose={close} />}
      <Contact services={services} preview={!!demo} />
    </div>
  );
}
