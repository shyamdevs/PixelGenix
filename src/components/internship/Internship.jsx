"use client";
import Profile from "./InternPortrait";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Code2,
  Users,
  Layers,
  BriefcaseBusiness,
  Compass,
  FolderOpen,
  Check,
  GitBranch,
  Plus,
} from "lucide-react";
import Navbar from "../Navbar";
import SiteFooter from "../SiteFooter";
import { request } from "../../api";
import {lazy, Suspense} from "react";
import {hasDesign} from "../design/designModel";
import Desk from "./Desk";
import { Briefs, Fox } from "./Fieldwork";
import Tracks from "./Tracks";
import "./internship.css";
import PortraitStories from "./PortraitStories";
import "./fieldwork.css";
const base = "/services/internship";
const InternshipDesignRenderer=lazy(()=>import("../design/DesignRenderer"));
function tilt(e) {
  if (e.pointerType === "touch") return;
  const c = e.currentTarget,
    b = c.getBoundingClientRect(),
    x = (e.clientX - b.left) / b.width,
    y = (e.clientY - b.top) / b.height;
  c.style.setProperty("--ix-x", x * 100 + "%");
  c.style.setProperty("--ix-y", y * 100 + "%");
  c.style.setProperty("--ix-turn", (x - 0.5) * 9 + "deg");
  c.style.setProperty("--ix-tip", (0.5 - y) * 10 + "deg");
}
function untilt(e) {
  e.currentTarget.style.removeProperty("--ix-turn");
  e.currentTarget.style.removeProperty("--ix-tip");
}
const benefits = [
  [
    Code2,
    "Practical Learning",
    "Turn a brief into working features and test them on real devices.",
  ],
  [
    GitBranch,
    "Industry Exposure",
    "Follow a task from the project board through review and release.",
  ],
  [
    Users,
    "Mentorship & Guidance",
    "Walk through your decisions with an experienced teammate.",
  ],
  [
    Layers,
    "Skill Development",
    "Break a problem into smaller parts and test your assumptions.",
  ],
  [
    FolderOpen,
    "Portfolio Building",
    "Document your process and share work you have permission to publish.",
  ],
  [
    Compass,
    "Career Growth",
    "Practise explaining your decisions and presenting a finished project.",
  ],
];
const steps = [
  ["Explore", "Pick a track and compare its learning goals with your own."],
  ["Apply", "Tell us what you hope to build and share a sample of your work."],
  [
    "Meet the team",
    "If shortlisted, discuss your interests, availability and the project brief.",
  ],
  ["Build", "Plan the first version, work through tasks and ask for feedback."],
  [
    "Refine",
    "Test your work, review the details with a mentor and make changes.",
  ],
  ["Present", "Show what you built, what changed and what you would try next."],
];
const faq = [
  [
    "Can I apply without professional experience?",
    "Share a course exercise, personal project or a problem you have tried to solve. Check the role page for specific prerequisites.",
  ],
  [
    "How long is the internship?",
    "Duration depends on the role. Check the opportunity details and confirm the dates with the team before accepting.",
  ],
  [
    "Is it remote or in person?",
    "The arrangement varies by opening. Include your location and availability in your application.",
  ],
  [
    "Is there a stipend or certificate?",
    "Check the listing for confirmed terms. If these are missing, ask the team before you commit.",
  ],
  [
    "Will my profile be public?",
    "Applying does not create a public profile. We ask permission before listing your profile, feedback or LinkedIn link. You can ask the team to remove them.",
  ],
];
function Tags({ skills }) {
  return (
    <div className="ix-tags">
      {skills.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
function Label({ children }) {
  return <div className="ix-label">{children}</div>;
}
function Dates({ person: p }) {
  const date = (v) =>
    new Date(v).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  return (
    <div className="ix-dates">
      <b>{p.duration}</b>
      <span>Joined {date(p.start)}</span>
      {p.status === "Completed" && <span>Completed {date(p.end)}</span>}
    </div>
  );
}
function People({ people, design }) {
  const [tab, pick] = useState("Current"),
    [selected, show] = useState(null);
  const list = people.filter((p) => p.status === tab);
  return (
    <section id="interns" className="ix-pad">
      <Label>Intern directory</Label>
      <h2>
        {design.people || (
          <>
            Meet our <em>interns.</em>
          </>
        )}
      </h2>
      <div className="ix-toggle" role="group" aria-label="Filter profiles">
        {["Current", "Completed"].map((key) => (
          <button
            key={key}
            aria-pressed={key === tab}
            onClick={() => pick(key)}
          >
            {key === "Current" ? "Current" : "Past"} interns
          </button>
        ))}
      </div>
      <div className="ix-grid" key={tab}>
        {list.map((p) => (
          <article className="ix-person" key={p.id}>
            <div>
              <img loading="lazy" alt={p.name} src={p.photo} />
              <span>
                {tab === "Current" ? "Currently interning" : "Completed"}
              </span>
            </div>
            <h3>{p.name}</h3>
            <p>{p.title}</p>
            <Dates person={p} />
            <Tags skills={p.skills} />
            <div className="ix-links">
              <button onClick={() => show(p)}>
                View profile <ArrowUpRight />
              </button>
              {p.linkedin && (
                <a href={p.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      {!list.length && (
        <p role="status">
          No {tab === "Current" ? "current" : "past"} profiles are public yet.
        </p>
      )}
      {selected && <Profile p={selected} close={() => show(null)} />}
    </section>
  );
}
function Journey({ design }) {
  const ref = useRef(null);
  const [active, set] = useState(0);
  useEffect(() => {
    const node = ref.current;
    let raf = 0;
    function draw() {
      raf = 0;
      const area = node.getBoundingClientRect();
      if (area.top > innerHeight || area.bottom < 0) return;
      const progress = Math.min(
        1,
        Math.max(
          0,
          (innerHeight * (innerWidth <= 760 ? 0.56 : 0.51) - area.top) /
            area.height,
        ),
      );
      node.parentElement.style.setProperty("--journey", progress);
      set(Math.min(steps.length - 1, Math.floor(progress * steps.length)));
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    tick();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
    };
  }, []);
  return (
    <section className="ix-pad ix-path">
      <div>
        <Label>Internship journey</Label>
        <h2>
          {design.path || (
            <>
              From first brief
              <br />
              to <em>final demo.</em>
            </>
          )}
        </h2>
        <div className="ix-route" aria-hidden="true">
          <svg viewBox="0 0 480 212">
            <defs>
              <linearGradient id="ix-block" x2="0" y2="1">
                <stop stopColor="#3a9bff" />
                <stop offset="1" stopColor="#1547bf" />
              </linearGradient>
            </defs>
            {steps.map(([name], i) => (
              <g
                key={name}
                transform={
                  "translate(" + (43 + i * 78) + " " + (167 - i * 21) + ")"
                }
              >
                <g className="ix-platform" data-cleared={active >= i}>
                  <path
                    fill={active >= i ? "url(#ix-block)" : "#183865"}
                    d="M-35 0 0 16 35 0V23L0 40 -35 23Z"
                  />
                  <path fill="#002e8f" opacity=".6" d="M0 16 35 0V23L0 40Z" />
                  <path
                    d="M-35 0 0 -16 35 0 0 16Z"
                    stroke="#89dfff"
                    fill={active >= i ? "#52bdff" : "#1c4481"}
                  />
                  <text
                    x="-18"
                    y="22"
                    fill="white"
                    textAnchor="middle"
                    style={{ font: "bold 10px monospace" }}
                  >
                    0{i + 1}
                  </text>
                  {i > active && (
                    <g
                      className="ix-gold"
                      style={{ animationDelay: -i * 0.3 + "s" }}
                    >
                      <ellipse
                        cy="-32"
                        rx="8"
                        ry="11"
                        fill="#ff9d0b"
                        stroke="#ffdd51"
                        strokeWidth="3"
                      />
                      <path d="M0 -37v10" stroke="#ffe87b" strokeWidth="3" />
                    </g>
                  )}
                </g>
              </g>
            ))}
            <g
              style={{
                transform:
                  "translate(" +
                  (43 + active * 78) +
                  "px," +
                  (167 - active * 21) +
                  "px)",
                transition: "transform .46s cubic-bezier(.23,.6,.45,1)",
              }}
            >
              <g key={active} className="ix-hopper">
                <Fox />
              </g>
            </g>
          </svg>
          <strong key={active}>
            0{active + 1} / 06　{steps[active][0]}
          </strong>
        </div>
      </div>
      <ol ref={ref}>
        {steps.map(([t, p], i) => (
          <li key={t} data-on={i === active}>
            <b>0{i + 1}</b>
            <div>
              <h3>{t}</h3>
              <p>{p}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
function Apply({ roles, role, design, preview }) {
  const [status, set] = useState(""),
    [busy, lock] = useState(false);
  const opened = roles.filter((x) => x.open);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const f = e.currentTarget,
      v = Object.fromEntries(new FormData(f));
    if (!v.name.trim() || !v.Goals.trim())
      return set("Please enter your name and learning goals.");
    lock(true);
    set("Sending…");
    try {
      const result = await request("/messages", {
        method: "POST",
        body: JSON.stringify({
          formName: "Internship application",
          channel: "form",
          name: v.name.trim(),
          email: v.email,
          phone: v.phone,
          pagePath: location.pathname,
          answers: Object.entries(v).map(([label, value]) => ({
            label,
            value,
          })),
        }),
      });
      if (!result?.ok) throw Error("Please try again.");
      f.reset();
      set("Application sent. Thank you for sharing your work.");
    } catch (err) {
      set(err.message);
    } finally {
      lock(false);
    }
  }
  return (
    <section id="apply" className="ix-pad ix-apply">
      <div>
        <Label>Applications</Label>
        <h2>
          {design.apply || (
            <>
              What would you like to <em>build?</em>
            </>
          )}
        </h2>
        <p>
          {role && !role.open
            ? "This track is closed. Send a general enquiry for a future intake."
            : opened.length
              ? "Choose an open role and tell us what you’d like to learn."
              : "No roles are currently open. Send a general enquiry for a future intake."}
        </p>
      </div>
      <form onSubmit={preview ? (e) => e.preventDefault() : submit}>
        <label>
          Full name
          <input required name="name" autoComplete="name" maxLength={160} />
        </label>
        <label>
          Email address
          <input
            required
            type="email"
            name="email"
            autoComplete="email"
            maxLength={200}
          />
        </label>
        <label>
          Phone (optional)
          <input type="tel" name="phone" autoComplete="tel" maxLength={32} />
        </label>
        <label>
          Internship role
          <select
            name="Role"
            defaultValue={role?.open ? role.title : "General enquiry"}
          >
            <option>General enquiry</option>
            {opened.map((r) => (
              <option key={r.id}>{r.title}</option>
            ))}
          </select>
        </label>
        <label>
          Portfolio or résumé link (optional)
          <input
            type="url"
            name="Portfolio"
            placeholder="https://"
            maxLength={1000}
          />
        </label>
        <label>
          Learning goals and availability
          <textarea
            required
            name="Goals"
            rows={4}
            maxLength={2500}
            defaultValue={
              role && !role.open
                ? "I’m interested in a future " + role.title + " opening. "
                : ""
            }
          />
        </label>
        <label className="ix-agree">
          <input type="checkbox" required />I agree to PixelGenix contacting me
          about this application.
        </label>
        <button className="ix-btn" disabled={busy}>
          {busy ? "Sending…" : "Send to PixelGenix"} <ArrowUpRight />
        </button>
        <div role="status">{status}</div>
      </form>
    </section>
  );
}
export default function Internship({ roleId }) {
  const [menu, setMenu] = useState([]),
    [data, set] = useState(null),
    [error, fail] = useState("");
  const root = useRef(null);
  const design = data?.design || {};
  const [savedStudioPage, setStudioPage] = useState(null);
  const [previewDesign, setPreviewDesign] = useState(null);
  const studioPage = previewDesign ? {...savedStudioPage,design:previewDesign} : savedStudioPage;
  useEffect(()=>{
    if(window.parent===window || new URLSearchParams(location.search).get("studioPreview")!=="1")return;
    function layout(event){
      if(event.source===window.parent && event.origin===location.origin && event.data?.type==="pg-intern-layout" && Array.isArray(event.data.design?.sections))setPreviewDesign(event.data.design);
    }
    function prevent(event){event.preventDefault(); event.stopPropagation()}
    function stay(event){
      const a=event.target.closest?.("a[href]");
      if(a&&!a.getAttribute("href").startsWith("#"))prevent(event)
    }
    document.addEventListener("submit",prevent,true)
    document.addEventListener("click",stay,true)
    window.addEventListener("message",layout)
    window.parent.postMessage({type:"pg-intern-mounted"},location.origin)
    return ()=>{window.removeEventListener("message",layout); document.removeEventListener("submit",prevent,true);document.removeEventListener("click",stay,true)}
  },[]);
  useEffect(() => {
    if(roleId) return;
    let live = true;
    request("/pages/internship", {cache:"no-store"})
      .then(page=>{if(live)setStudioPage(page?.pageContent || null)})
      .catch(()=>{if(live)setStudioPage(null)});
    return ()=>{live=false};
  },[roleId]);

  useEffect(() => {
    let live = true;
    request("/menu")
      .then((m) => {
        if (live) setMenu(m);
      })
      .catch(() => {});
    request("/internships", { cache: "no-store" })
      .then((d) => {
        if (live) set(d);
      })
      .catch((e) => {
        if (live) fail(e.message);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!data) return;
    const hash = location.hash.slice(1);
    if (["roles", "interns", "apply"].includes(hash))
      document.getElementById(hash)?.scrollIntoView();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("ix-enter");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -4% 0px" },
    );
    root.current
      .querySelectorAll(
        ".ix-grid>article,.ix-track,.ix-learn li,.ix-ideas article",
      )
      .forEach((el) => {
        el.classList.add("ix-ready");
        io.observe(el);
      });
    return () => io.disconnect();
  }, [data]);
  const roles = data?.roles || [],
    role = roles.find((r) => r.id === roleId);
  const people = (data?.people || []).map((p) => ({
    ...p,
    title: roles.find((r) => r.id === p.role)?.title,
  }));
  const stories = people.filter((p) => p.feedback);
  return (
    <>
      <Navbar menu={menu} loading={!data && !error} />
      <main ref={root}><div className="ix">
        {!roleId && (
          <section className="ix-hero">
            <div>
              <Label>PixelGenix internships</Label>
              <h1>
                {design.hero || "Level up"}
                <br />
                <em>
                  {design.accent || "your skills."}
                  <svg aria-hidden="true" viewBox="0 0 410 32">
                    <path
                      d="M6 24Q165 -6 401 17Q244 12 105 28"
                      stroke="#ff792c"
                      strokeWidth="5"
                      fill="none"
                      strokeLinecap="round"
                      pathLength="1"
                    />
                  </svg>
                </em>
              </h1>
              <p>
                {design.intro ||
                  "Build real projects with PixelGenix mentors. Turn your first brief into work you can show."}
              </p>
              <div className="ix-links">
                <a className="ix-btn" href="#roles">
                  Explore roles <ArrowDown />
                </a>
                <a href="#interns">
                  Meet the interns <ArrowUpRight />
                </a>
              </div>
            </div>
            <Desk />
            <svg
              className="ix-ridge"
              viewBox="0 0 1440 145"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[0, 1].map((i) => (
                <path
                  key={i}
                  fill="currentColor"
                  opacity={i ? 0.11 : 0.055}
                  d={
                    "M0 145 " +
                    Array.from(
                      { length: 96 },
                      (_, n) =>
                        "H" +
                        15 * n +
                        " V" +
                        (145 -
                          15 *
                            Math.max(
                              1,
                              Math.round(
                                (i ? 2 : 4) +
                                  Math.sin(n * 0.18 + i * 2) * 2 +
                                  Math.cos(n * 0.42 + i) * 1.3,
                              ),
                            )),
                    ).join(" ") +
                    "H1440V145Z"
                  }
                />
              ))}
            </svg>
          </section>
        )}
        </div>
        {!roleId && hasDesign(studioPage?.design) && (
          <Suspense fallback={null}>
            <InternshipDesignRenderer design={studioPage.design} pageContent={studioPage} />
          </Suspense>
        )}
        <div className="ix">
        {!data ? (
          <section className="ix-pad" role="status">
            {error ? (
              <>
                {error} <button onClick={() => location.reload()}>Retry</button>
              </>
            ) : (
              "Loading internship opportunities…"
            )}
          </section>
        ) : roleId ? (
          <section className="ix-pad ix-role">
            <a href={base + "#roles"}>← All opportunities</a>
            {role ? (
              <>
                <Label>
                  {role.open
                    ? "Applications open"
                    : "Learning preview · applications closed"}
                </Label>
                <h1>{role.title}</h1>
                <p>{role.summary}</p>
                <Tags skills={role.skills} />
                <h2>
                  What you’ll <em>learn.</em>
                </h2>
                <ol>
                  {role.learn
                    .split("\n")
                    .filter((x) => x.trim())
                    .map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                </ol>
                {role.project && (
                  <>
                    <h3>Example project</h3>
                    <p>{role.project}</p>
                  </>
                )}
                <h3>Details & eligibility</h3>
                <p>
                  {role.details ||
                    "Ask the team about prerequisites, schedule and location for this track."}
                </p>
                <a className="ix-btn" href="#apply">
                  {role.open
                    ? "Apply for this role"
                    : "Ask about future openings"}{" "}
                  <ArrowDown />
                </a>
              </>
            ) : (
              <h2>Opportunity unavailable</h2>
            )}
          </section>
        ) : (
          <>
            <section id="why" className="ix-pad">
              <Label>Why intern with PixelGenix</Label>
              <h2>
                {design.why || (
                  <>
                    More than an internship.
                    <br />A foundation for <em>your future.</em>
                  </>
                )}
              </h2>
              <div className="ix-grid ix-benefits">
                {benefits.map(([Icon, title, body]) => (
                  <article
                    key={title}
                    onPointerMove={tilt}
                    onPointerLeave={untilt}
                  >
                    <Icon />
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </article>
                ))}
              </div>
            </section>
            <Tracks heading={design.roles} roles={roles} base={base} />
            <People design={design} people={people} />
            <section className="ix-pad ix-learn">
              <div>
                <Label>What you will learn</Label>
                <h2>
                  {design.learn || (
                    <>
                      Skills you can <em>show.</em>
                    </>
                  )}
                </h2>
              </div>
              <ul>
                {[
                  "Break down a brief into achievable tasks.",
                  "Use the tools in your chosen track.",
                  "Review work with teammates and act on feedback.",
                  "Explain the impact of your decisions in a demo.",
                ].map((t) => (
                  <li key={t}>
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>
            </section>
            <Journey design={design} />
            <Briefs
              title={design.briefs}
              items={data.briefs || []}
              base={base}
            />
            {stories.length > 0 && (
              <PortraitStories heading={design.stories} stories={stories} />
            )}
            <section className="ix-pad ix-faq">
              <div>
                <Label>Internship details & eligibility</Label>
                <h2>
                  {design.faq || (
                    <>
                      Before you <em>apply.</em>
                    </>
                  )}
                </h2>
                <p>
                  Check your chosen role for prerequisites and working
                  arrangements. Share a relevant example if you have one and
                  include your available dates.
                </p>
                <a href="#roles">
                  Check role details <ArrowUpRight />
                </a>
              </div>
              <div>
                <h3>Frequently asked questions</h3>
                {faq.map(([q, a]) => (
                  <details key={q}>
                    <summary>
                      {q}
                      <Plus />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </section>
          </>
        )}
        {data && (!roleId || role) && (
          <Apply design={design} preview={!!previewDesign} roles={roles} role={role} />
        )}
      </div></main>
      <SiteFooter menu={menu} />
    </>
  );
}
