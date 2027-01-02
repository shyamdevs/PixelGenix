"use client";
import { useCallback, useId, useEffect, useState, useRef } from "react";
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
import HomePillArrow from "../public/about/PillArrow";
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
import "./voices.css";
import Milestones from "./Milestones";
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
function ArchiveHeading({tag, href, label, children}) {
  return <header className="pg-archive-heading">
    <div><small>{tag}</small><h2>{children}</h2></div>
    <HomePillArrow className="pg-home-pill" aria-label={label} href={href}>See all</HomePillArrow>
  </header>;
}
function Projects({ rows, href }) {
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
      <ArchiveHeading tag="Selected work" label="See all projects" href={href}>Featured projects.</ArchiveHeading>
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
function reviewAge(date) {
  if (!date) return null;
  const days = Math.floor((Date.now() - Date.parse(date)) / 86400000);
  if (!Number.isFinite(days) || days < 0) return null;
  const [n, unit] = days >= 365 ? [Math.floor(days/365), "year"]
    : days >= 30 ? [Math.floor(days/30), "month"]
    : days >= 7 ? [Math.floor(days/7), "week"] : [days, "day"];
  return { label: new Intl.RelativeTimeFormat("en", {numeric:"auto"}).format(-n,unit), fresh:days < 14 };
}

function ReviewBody({ text }) {
  const content = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [long, setLong] = useState(false);
  const id = useId();

  useEffect(() => {
    const node = content.current;
    function measure() {
      const lineHeight = parseFloat(getComputedStyle(node).lineHeight);
      const over = node.offsetHeight > 4 * lineHeight + 1;
      setLong(over);
      if (!over) setExpanded(false);
    }
    measure();
    // Observe the full text inside the clipped quote, including font and width changes.
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text]);

  return (
    <>
      <blockquote id={id} style={expanded ? undefined : {
        lineHeight: 1.46,
        overflow: "hidden", maxHeight: "5.84em",
      }}>
        <span ref={content} style={{ display: "block" }}>{text}</span>
      </blockquote>
      {long && (
        <button type="button" aria-expanded={expanded} aria-controls={id}
          onClick={() => setExpanded(open => !open)}
          style={{ color: "var(--sky)", fontWeight: 600, padding: "8px 0" }}>
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
    </>
  );
}

function Quotes({ rows }) {
  const [turn, setTurn] = useState(0);
  const [wide, setWide] = useState(false);
  const start = useRef(null);
  useEffect(() => {
    const media = matchMedia("(min-width: 1100px)");
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const count = rows.length;
  const visible = wide && count > 1 ? 2 : 1;
  const index = ((turn % count) + count) % count;
  const more = count > visible;
  const [direction, setDirection] = useState(1);
  function move(step) {
    if (!more) return;
    setDirection(step);
    setTurn(t => t + step);
  }
  return (
    <section className="pg-feedback" aria-label="Client testimonials" onKeyDown={e => {
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }}>
      <div className="pg-reviews-head">
        <small>Client testimonials</small>
        {more && <div>
          <button type="button" aria-label="Previous testimonial" onClick={()=>move(-1)}><ArrowLeft size={20}/></button>
          <button type="button" aria-label="Next testimonial" onClick={()=>move(1)}><ArrowRight size={20}/></button>
        </div>}
      </div>
      <div className="pg-reviews" style={{alignItems:"start"}} aria-live="polite" data-more={more}
        onPointerDown={e=>{
          if(e.target.closest("button") || !more || !e.isPrimary || e.button!==0) return;
          start.current={x:e.clientX,y:e.clientY,id:e.pointerId};
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={()=>{start.current=null}}
        onPointerUp={e=>{
          const point=start.current;
          if (!point || point.id!==e.pointerId) return;
          start.current=null;
          const dx=e.clientX-point.x;
          if(Math.abs(dx)>Math.max(45,Math.abs(e.clientY-point.y))) move(dx<0?1:-1);
        }}>
        {Array.from({length:visible},(_,slot)=>{
          const r=rows[(index+slot)%count];
          const age=reviewAge(r.reviewDate);
          return <article className="pg-opinion" key={turn+":"+slot}
            style={{"--from":direction*44+"px","--delay":slot*65+"ms"}}>
            <div className="pg-reviewer">
              {r.image ? <img src={r.image} alt="" draggable={false}/> :
                <span aria-hidden="true">{r.title?.trim().slice(0,1).toUpperCase()}</span>}
              <div><b>{r.title}</b>
                <div>{r.reviewCount ? r.reviewCount + (Number(r.reviewCount)===1?" review":" reviews") : r.role}</div>
              </div>
            </div>
            {(r.rating || age) && <div className="pg-stars">
              {r.rating && <span role="img" aria-label={r.rating+" out of 5 stars"}>
                {[1,2,3,4,5].map(n=><svg key={n} viewBox="0 0 24 24" aria-hidden="true" fill={n<=Number(r.rating)?"#fbbc04":"#d4d8dd"}>
                  <path d="M12 1 15 8.5 23 9 17 14.5 19 22 12 18 5 22 7 14.5 1 9 9 8.5Z"/>
                </svg>)}
              </span>}
              {age && <time dateTime={r.reviewDate} title={r.reviewDate}>{age.label}</time>}
              {age?.fresh && <span className="pg-fresh">New</span>}
            </div>}
            <ReviewBody key={r.id} text={r.body} />
          </article>
        })}
      </div>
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
      { website = "", ...fields } = Object.fromEntries(new FormData(form));
    if (!fields.name.trim() || !fields.message.trim())
      return set("Enter your name and project details.");
    fields.phone = fields.phone.trim();
    if (fields.phone && !/^\+?[0-9() .-]+$/.test(fields.phone))
      return set("Use digits, spaces, parentheses, dots or hyphens and an optional leading +.");
    if (fields.phone && !/^\d{7,15}$/.test(fields.phone.replace(/\D/g, "")))
      return set("Enter a phone number with 7 to 15 digits.");
    lock.current = true;
    set("Sending…");
    try {
      const result = await request("/messages", {
        method: "POST",
        body: JSON.stringify({
          name: fields.name,
          email: fields.email,
          phone: fields.phone,
          website,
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
      set("Thanks! Your project enquiry has been sent. Our team will reply within 24 hours.");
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
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
          />
          <label>
            Your name
            <input name="name" autoComplete="name" required maxLength={160} />
          </label>
          <div className="pg-contact-pair">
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
              Phone number (optional)
              <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={32} />
            </label>
          </div>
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
      {!!projects.length && <Projects rows={projects} href={route(menu, "^(our)?projects?$") || "/menu/projects"} />}
      {!!industries.length && <City rows={industries} icons={sectors} />}
      <Journey stages={process} />
      {!!tools.length && <Toolkit tools={tools} groups={groups} />}
      <Milestones highlights={highlights} rows={achievements} />
      {!!testimonials.length && <Quotes rows={testimonials} />}
      {!!posts.length && (
        <section className="hz-blog">
          <ArchiveHeading tag="From the team" label="See all blogs" href={route(menu, "^(our)?blogs?$") || posts[0]?.pageHref || "/menu/blogs"}>Latest blogs & insights.</ArchiveHeading>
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