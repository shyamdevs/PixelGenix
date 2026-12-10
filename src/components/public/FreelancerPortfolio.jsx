"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Globe, Linkedin, Mail, MapPin, Send, X } from "lucide-react";
import { request } from "../../api";
import { firstName, initialsOf } from "./freelancerConfig";

/* One freelancer's portfolio (opens inside the curved reveal sheet). Order of the page:
   name (left) + photo (right) -> projects -> about -> tech skills -> experience & education -> connect form.
   Coloured with the site's own theme (the .vd-theme variables of the page wrapper are re-declared on .fp). */
const CSS = `
.fp{--pg-primary:#0B3D91;--pg-secondary:#3BA7F2;--pg-accent:#FF6428;--pg-accent-ink:#C2410C;--pg-ink:#172033;--pg-muted:#64748B;--pg-border:#D8EAF7;
  position:relative;min-height:100%;background:#F4FAFF;color:var(--pg-ink);font-family:var(--font-sans,"DM Sans",sans-serif);overflow-x:hidden}
.fp::before{content:"";position:absolute;inset:0 0 auto 0;height:70vh;pointer-events:none;
  background:radial-gradient(60% 70% at 85% 10%,rgba(59,167,242,.22),transparent 70%),radial-gradient(45% 55% at 5% 0%,rgba(255,100,40,.08),transparent 70%)}
.fp>*{position:relative}
.fp-bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px clamp(16px,4vw,56px);
  background:rgba(244,250,255,.82);backdrop-filter:blur(14px);border-bottom:1px solid rgba(216,234,247,.8)}
.fp-pill{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 18px;border-radius:999px;font-size:12px;font-weight:800;transition:transform .25s,background .25s,color .25s,box-shadow .25s,border-color .25s}
.fp-pill.dark{background:var(--pg-primary);color:#fff}.fp-pill.dark:hover{background:#082d6b;transform:translateY(-2px);box-shadow:0 12px 26px rgba(11,61,145,.28)}
.fp-pill.line{border:1.5px solid rgba(11,61,145,.2);color:var(--pg-primary);background:rgba(255,255,255,.7)}.fp-pill.line:hover{border-color:var(--pg-accent);color:var(--pg-accent-ink);transform:translateY(-2px)}
.fp-pill.accent{background:var(--pg-accent);color:#fff}.fp-pill.accent:hover{background:#E5531A;transform:translateY(-2px);box-shadow:0 12px 26px rgba(255,100,40,.32)}
.fp-x{display:grid;place-items:center;width:42px;height:42px;border-radius:999px;background:#fff;color:var(--pg-primary);border:1px solid var(--pg-border);transition:transform .25s,background .25s,color .25s}
.fp-x:hover{background:var(--pg-primary);color:#fff;transform:rotate(90deg)}
.fp-wrap{width:min(1180px,100% - clamp(32px,8vw,112px));margin-inline:auto}
.fp-eyebrow{display:flex;align-items:center;gap:12px;font:700 10.5px/1 var(--font-mono,"DM Mono",monospace);letter-spacing:.24em;text-transform:uppercase;color:var(--pg-primary)}
.fp-eyebrow::before{content:"";width:34px;height:1px;background:var(--pg-secondary)}
.fp-eyebrow.plain::before{display:none}
.fp-h2{margin:18px 0 0;font:800 clamp(32px,5vw,58px)/1.02 var(--font-display,Manrope,sans-serif);letter-spacing:-.04em;color:var(--pg-primary)}
.fp-grad{background:linear-gradient(120deg,#0B3D91 0%,#3BA7F2 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.fp-sec{padding:clamp(56px,8vw,104px) 0}
.fp-chip{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:#fff;border:1px solid var(--pg-border);font:500 12px/1 var(--font-mono,"DM Mono",monospace);color:var(--pg-primary);transition:transform .25s,border-color .25s,box-shadow .25s}
.fp-chip:hover{transform:translateY(-2px);border-color:var(--pg-secondary);box-shadow:0 8px 20px rgba(11,61,145,.09)}
.fp-chip.sm{padding:6px 12px;font-size:10.5px;background:#EEF7FF}
.fp-dot{width:7px;height:7px;border-radius:99px;background:var(--pg-accent)}
.fp-card{background:#fff;border:1px solid var(--pg-border);border-radius:28px;box-shadow:0 18px 50px rgba(11,61,145,.07)}
/* hero photo */
.fp-photo{position:relative;width:min(100%,460px);aspect-ratio:1;margin-inline:auto}
.fp-photo::before{content:"";position:absolute;inset:-6.5%;border-radius:999px;border:1px solid rgba(11,61,145,.14);animation:fp-spin 40s linear infinite}
.fp-photo::after{content:"";position:absolute;inset:-6.5%;border-radius:999px;background:conic-gradient(from 0deg,transparent 0 70%,rgba(59,167,242,.55) 85%,transparent 100%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));animation:fp-spin 9s linear infinite}
.fp-img{position:absolute;inset:0;border-radius:999px;overflow:hidden;background:linear-gradient(135deg,#0B3D91,#3BA7F2);box-shadow:0 30px 70px rgba(11,61,145,.28),inset 0 0 0 6px #fff}
.fp-img img{width:100%;height:100%;object-fit:contain;object-position:center}
.fp-img span{display:grid;place-items:center;height:100%;font:800 clamp(64px,12vw,120px)/1 var(--font-display,Manrope,sans-serif);color:rgba(255,255,255,.92);letter-spacing:-.05em}
.fp-float{position:absolute;z-index:2;animation:fp-bob 6s ease-in-out infinite;box-shadow:0 12px 28px rgba(11,61,145,.14)}
.fp-soc{position:absolute;right:-74px;top:50%;z-index:3;display:flex;flex-direction:column;gap:12px;transform:translateY(-50%)}
.fp-soc a{display:grid;place-items:center;width:44px;height:44px;border-radius:999px;background:#fff;border:1px solid var(--pg-border);color:var(--pg-primary);box-shadow:0 10px 24px rgba(11,61,145,.1);transition:transform .25s,background .25s,color .25s}
.fp-soc a:hover{background:var(--pg-primary);color:#fff;transform:scale(1.1)}
@media(max-width:1180px){.fp-soc{right:-60px}}
@media(max-width:640px){.fp-soc{right:-10px}.fp-soc a{width:38px;height:38px}}
/* projects */
.fp-proj{display:flex;flex-direction:column;overflow:hidden;border-radius:26px;background:#fff;border:1px solid var(--pg-border);box-shadow:0 14px 40px rgba(11,61,145,.07);transition:transform .45s cubic-bezier(.22,1,.36,1),box-shadow .45s,border-color .3s}
.fp-proj:hover{transform:translateY(-8px);box-shadow:0 30px 70px rgba(11,61,145,.16);border-color:rgba(59,167,242,.6)}
.fp-pimg{position:relative;aspect-ratio:16/10;overflow:hidden;background:linear-gradient(135deg,#E8F6FF,#CFE6F7)}
.fp-pimg img{width:100%;height:100%;object-fit:cover;object-position:top;transition:transform .8s cubic-bezier(.22,1,.36,1)}
.fp-proj:hover .fp-pimg img{transform:scale(1.05)}
.fp-pnum{position:absolute;left:16px;top:10px;font:italic 800 28px/1 var(--font-display,Manrope,sans-serif);color:rgba(11,61,145,.28)}
.fp-link{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:800;color:var(--pg-primary);transition:color .2s,gap .2s}
.fp-link:hover{color:var(--pg-accent-ink);gap:9px}
/* timeline */
.fp-tl{position:relative;padding-left:46px}
.fp-tl::before{content:"";position:absolute;left:13px;top:12px;bottom:12px;width:2px;background:linear-gradient(var(--pg-secondary),rgba(59,167,242,.15))}
.fp-node{position:absolute;left:-46px;top:2px;display:grid;place-items:center;width:28px;height:28px;border-radius:99px;background:#F4FAFF;border:2px solid var(--pg-secondary)}
.fp-node::after{content:"";width:8px;height:8px;border-radius:99px;background:var(--pg-primary)}
/* form */
.fp-lab{display:block;margin-bottom:8px;font:700 10px/1 var(--font-mono,"DM Mono",monospace);letter-spacing:.22em;text-transform:uppercase;color:var(--pg-primary)}
.fp-in{width:100%;padding:16px 18px;border-radius:18px;border:1.5px solid var(--pg-border);background:#F7FBFF;font-size:15px;color:var(--pg-ink);outline:0;transition:border-color .2s,box-shadow .2s,background .2s}
.fp-in:focus{border-color:var(--pg-secondary);box-shadow:0 0 0 4px rgba(59,167,242,.16);background:#fff}
.fp-in::placeholder{color:#94A8BD}
/* entrance (starts when the sheet has finished rising) */
.fp [data-in]{opacity:0;transform:translateY(26px)}
.fp.go [data-in]{animation:fp-up .8s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(260ms + var(--d,0) * 85ms)}
@keyframes fp-up{to{opacity:1;transform:none}}
@keyframes fp-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes fp-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.fp [data-in]{opacity:1;transform:none;animation:none!important}.fp-photo::before,.fp-photo::after,.fp-float{animation:none}}
`;

const paragraphs = text => String(text || "").split(/\n{2,}|\n/).map(part => part.trim()).filter(Boolean);
const host = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

function ConnectForm({ item, settings, pagePath, id }) {
  const [values, setValues] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");
  const set = key => event => setValues(old => ({ ...old, [key]: event.target.value }));
  const submit = async event => {
    event.preventDefault();
    if (state === "sending") return;
    if (!values.name.trim() || !values.email.trim() || !values.message.trim()) { setError("Please fill in your name, email and message."); setState("error"); return; }
    setState("sending"); setError("");
    try {
      await request("/messages", {
        method: "POST",
        body: JSON.stringify({
          channel: "form", formName: `Freelancer: ${item.name}`, pagePath, name: values.name.trim(), email: values.email.trim(), website: values.website, // "website" is the spam honeypot
          answers: [
            { label: "Freelancer", value: `${item.name}${item.role ? ` (${item.role})` : ""}`, kind: "text" },
            { label: "Name", value: values.name, kind: "text" },
            { label: "Email", value: values.email, kind: "email" },
            ...(values.subject.trim() ? [{ label: "Subject", value: values.subject, kind: "text" }] : []),
            { label: "Message", value: values.message, kind: "textarea" },
          ],
        }),
      });
      setState("sent");
    } catch (err) { setError(err instanceof TypeError ? "Could not reach the server. Please try again." : err.message || "Something went wrong."); setState("error"); }
  };
  if (state === "sent") return <div id={id} className="fp-card grid min-h-[420px] place-items-center p-10 text-center" role="status">
    <div><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-pg-primary text-white"><Send size={26} /></span>
      <h3 className="mt-6 font-display text-2xl font-extrabold tracking-[-.03em] text-pg-primary">Message sent!</h3>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-pg-muted">Thank you. Our team will get back to you soon about working with {firstName(item.name)}.</p>
      <button type="button" onClick={() => { setValues({ name: "", email: "", subject: "", message: "", website: "" }); setState("idle"); }} className="fp-pill line mt-7">Send another message</button></div>
  </div>;
  return <form id={id} onSubmit={submit} noValidate className="fp-card p-6 sm:p-9">
    <div className="grid gap-5 sm:grid-cols-2">
      <label><span className="fp-lab">Name</span><input className="fp-in" value={values.name} onChange={set("name")} maxLength={100} placeholder="Your name" autoComplete="name" /></label>
      <label><span className="fp-lab">Email</span><input className="fp-in" type="email" value={values.email} onChange={set("email")} maxLength={200} placeholder="you@email.com" autoComplete="email" /></label>
    </div>
    <label className="mt-5 block"><span className="fp-lab">Subject</span><input className="fp-in" value={values.subject} onChange={set("subject")} maxLength={120} placeholder="What's this about?" /></label>
    <label className="mt-5 block"><span className="fp-lab">Message</span><textarea className="fp-in min-h-[150px] resize-y" value={values.message} onChange={set("message")} maxLength={4000} placeholder={`Tell us about your project for ${firstName(item.name)}…`} /></label>
    <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.website} onChange={set("website")} className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />
    {state === "error" && error && <p role="alert" className="mt-5 rounded-xl bg-[#fff0ef] p-3 text-xs font-semibold text-[#b13d32]">{error}</p>}
    <button type="submit" disabled={state === "sending"} className="fp-pill dark mt-7 !h-[52px] !px-7 !text-[13px] disabled:opacity-60">{state === "sending" ? "Sending…" : "Send Message"}<ArrowUpRight size={16} /></button>
  </form>;
}

export default function FreelancerPortfolio({ item, sectionLabel = "", settings = {}, onClose, ready = false, pagePath = "" }) {
  const root = useRef(null);
  const first = firstName(item.name), rest = String(item.name || "").trim().split(/\s+/).slice(1).join(" ");
  const skills = item.skills || [], projects = item.projects || [], experience = item.experience || [], education = item.education || [];
  const about = paragraphs(item.about);
  const go = id => root.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const stats = [[projects.length, "Projects"], [experience.length, "Experience"], [skills.length, "Technologies"]].filter(([count]) => count > 0);
  const connectText = String(settings.connectText || "").replace(/\{name\}/g, item.name || "this freelancer");
  const socials = [[item.github, "GitHub", Github], [item.linkedin, "LinkedIn", Linkedin], [item.email && `mailto:${item.email}`, "Email", Mail], [item.website, "Website", Globe]].filter(([href]) => href);
  const floating = skills.slice(0, 3);
  const spots = ["left-[-4%] top-[16%]", "right-[6%] top-[0%]", "left-[2%] bottom-[10%]"];
  let delay = 0; const d = () => ({ "--d": delay++ });
  return <div ref={root} className={`fp ${ready ? "go" : ""}`}>
    <style>{CSS}</style>
    <div className="fp-bar">
      <button type="button" onClick={onClose} className="fp-pill line"><ArrowLeft size={15} />All freelancers</button>
      <div className="flex items-center gap-3">
        {sectionLabel && <span className="hidden rounded-full bg-pg-accent/10 px-3.5 py-2 text-[11px] font-bold text-pg-accent-ink sm:inline-block">{sectionLabel}</span>}
        <button type="button" onClick={() => go("fp-connect")} className="fp-pill accent hidden sm:inline-flex">Connect<ArrowUpRight size={15} /></button>
        <button type="button" onClick={onClose} aria-label="Close portfolio" className="fp-x"><X size={18} /></button>
      </div>
    </div>

    {/* 1. name on the left, photo on the right */}
    <section className="fp-wrap grid items-center gap-12 py-12 lg:min-h-[calc(100vh-72px)] lg:grid-cols-[1.1fr_.9fr] lg:gap-10 lg:py-16">
      <div>
        <p data-in style={d()} className="fp-eyebrow plain">{[item.role, item.location].filter(Boolean).join(" — ") || sectionLabel}</p>
        <h1 data-in style={d()} className="mt-6 font-display font-extrabold leading-[.94] tracking-[-.05em] text-pg-primary text-[clamp(48px,9vw,120px)]">{first}{rest && <><br /><span className="fp-grad">{rest}</span></>}</h1>
        {item.intro && <p data-in style={d()} className="mt-8 max-w-xl text-[clamp(16px,1.6vw,20px)] leading-[1.75] text-pg-muted">{item.intro}</p>}
        <div data-in style={d()} className="mt-9 flex flex-wrap gap-3">
          {projects.length > 0 && <button type="button" onClick={() => go("fp-work")} className="fp-pill dark !h-[54px] !px-7 !text-[13px]">View My Work<ArrowUpRight size={15} /></button>}
          <button type="button" onClick={() => go("fp-connect")} className="fp-pill line !h-[54px] !px-7 !text-[13px]">Contact Me</button>
        </div>
        {stats.length > 0 && <dl data-in style={d()} className="mt-12 flex flex-wrap gap-x-12 gap-y-6">{stats.map(([count, label]) => <div key={label}><dt className="font-display text-4xl font-extrabold tracking-[-.04em] text-pg-primary">{count}{label === "Projects" ? "+" : ""}</dt><dd className="mt-1 font-mono text-[11px] tracking-wide text-pg-muted">{label}</dd></div>)}</dl>}
      </div>
      <div data-in style={d()} className="relative">
        <div className="fp-photo lg:-translate-x-10">
          <div className="fp-img">{item.photo?.url ? <img src={item.photo.url} alt={item.name} /> : <span aria-hidden="true">{initialsOf(item.name)}</span>}</div>
          {floating.map((skill, index) => <span key={skill} className={`fp-chip fp-float ${spots[index]}`} style={{ animationDelay: `${index * 1.3}s` }}>{skill}</span>)}
          {socials.length > 0 && <div className="fp-soc">{socials.map(([href, label, Icon]) => <a key={label} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" aria-label={label} title={label}><Icon size={18} /></a>)}</div>}
        </div>
      </div>
    </section>

    {/* 2. projects */}
    {projects.length > 0 && <section id="fp-work" className="fp-sec"><div className="fp-wrap">
      <div data-in style={d()}><p className="fp-eyebrow">Featured work</p><h2 className="fp-h2">Projects that<br /><span className="fp-grad">make impact.</span></h2></div>
      <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project, index) => <article key={project.id || index} data-in style={d()} className="fp-proj">
          <div className="fp-pimg">{project.image?.url ? <img src={project.image.url} alt={project.title} loading="lazy" /> : <span className="grid h-full place-items-center font-display text-6xl font-extrabold text-pg-primary/15">{initialsOf(project.title)}</span>}<span className="fp-pnum">{String(index + 1).padStart(2, "0")}</span></div>
          <div className="flex flex-1 flex-col p-6">
            {project.category && <p className="font-mono text-[10.5px] font-bold uppercase tracking-[.2em] text-pg-accent-ink">{project.category}</p>}
            <h3 className="mt-2 font-display text-[22px] font-extrabold leading-tight tracking-[-.03em] text-pg-primary">{project.title}</h3>
            {project.description && <p className="mt-3 text-sm leading-7 text-pg-muted">{project.description}</p>}
            {project.tags?.length > 0 && <div className="mb-6 mt-5 flex flex-wrap gap-2">{project.tags.map(tag => <span key={tag} className="fp-chip sm">{tag}</span>)}</div>}
            {(project.liveUrl || project.sourceUrl) && <div className="mt-auto flex gap-6 border-t border-pg-border pt-5">
              {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="fp-link" title={host(project.liveUrl)}>Live Demo<ArrowUpRight size={14} /></a>}
              {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="fp-link !text-pg-muted"><Github size={14} />Source</a>}
            </div>}
          </div>
        </article>)}
      </div>
    </div></section>}

    {/* 3. about */}
    {(about.length > 0 || item.role) && <section className="fp-sec"><div className="fp-wrap grid gap-12 lg:grid-cols-[1.2fr_.8fr] lg:items-start">
      <div data-in style={d()}><p className="fp-eyebrow">About {first}</p>
        <h2 className="fp-h2">{item.role ? <>{item.role.split(" ").slice(0, -1).join(" ")}{item.role.split(" ").length > 1 ? " " : ""}<span className="fp-grad">{item.role.split(" ").slice(-1)}</span></> : <>Get to know <span className="fp-grad">{first}</span></>}</h2>
        <div className="mt-8 space-y-5 text-base leading-[1.9] text-pg-muted">{about.length ? about.map((text, index) => <p key={index}>{text}</p>) : item.intro && <p>{item.intro}</p>}</div>
      </div>
      <aside data-in style={d()} className="fp-card p-7 sm:p-8">
        <p className="fp-eyebrow plain">At a glance</p>
        <dl className="mt-6 divide-y divide-pg-border text-sm">
          {[["Role", item.role], ["Section", sectionLabel], ["Location", item.location], ["Projects", projects.length ? String(projects.length) : ""], ["Technologies", skills.length ? String(skills.length) : ""]].filter(([, value]) => value).map(([label, value]) => <div key={label} className="flex items-start justify-between gap-6 py-3.5"><dt className="font-mono text-[11px] uppercase tracking-[.16em] text-pg-muted">{label}</dt><dd className="text-right font-bold text-pg-primary">{value}</dd></div>)}
        </dl>
        <button type="button" onClick={() => go("fp-connect")} className="fp-pill dark mt-6 w-full justify-center">Work with {first}<ArrowRight size={15} /></button>
      </aside>
    </div></section>}

    {/* 4. tech skills */}
    {skills.length > 0 && <section className="fp-sec"><div className="fp-wrap">
      <div data-in style={d()}><p className="fp-eyebrow">Tech skills</p><h2 className="fp-h2">Tools {first} reaches for,<br /><span className="fp-grad">and trusts.</span></h2></div>
      <div data-in style={d()} className="fp-card mt-10 p-7 sm:p-10"><div className="flex flex-wrap gap-3">{skills.map(skill => <span key={skill} className="fp-chip !px-5 !py-3 !text-[13px]"><i className="fp-dot" />{skill}</span>)}</div></div>
    </div></section>}

    {/* 5. experience + education */}
    {(experience.length > 0 || education.length > 0) && <section className="fp-sec"><div className="fp-wrap grid gap-14 lg:grid-cols-[.85fr_1.15fr]">
      <div data-in style={d()}>
        <p className="fp-eyebrow">Career path</p>
        <h2 className="fp-h2">Where {first} has<br /><span className="fp-grad">put in the work.</span></h2>
        {education.length > 0 && <div className="mt-10 border-t border-pg-border pt-8"><p className="fp-eyebrow plain">Education</p>
          <ul className="mt-6 space-y-6">{education.map((entry, index) => <li key={entry.id || index}>
            <h3 className="font-display text-lg font-extrabold leading-snug tracking-[-.02em] text-pg-primary">{[entry.degree, entry.institute].filter(Boolean).join(", ")}</h3>
            {entry.year && <p className="mt-1 font-mono text-xs text-pg-muted">{entry.year}</p>}
            {entry.details && <p className="mt-2 text-sm leading-7 text-pg-muted">{entry.details}</p>}
          </li>)}</ul></div>}
      </div>
      {experience.length > 0 && <div data-in style={d()} className="fp-tl self-start">
        {experience.map((entry, index) => <div key={entry.id || index} className="relative pb-12 last:pb-0">
          <span className="fp-node" aria-hidden="true" />
          {entry.period && <span className="fp-chip sm">{entry.period}</span>}
          <h3 className="mt-3 font-display text-[26px] font-extrabold leading-tight tracking-[-.03em] text-pg-primary">{entry.role}</h3>
          {entry.company && <p className="mt-1.5 text-sm font-bold text-pg-accent-ink">{entry.company}</p>}
          {entry.description && <p className="mt-3 max-w-xl text-[15px] leading-7 text-pg-muted">{entry.description}</p>}
        </div>)}
      </div>}
    </div></section>}

    {/* 6. connections form */}
    <section className="fp-sec pb-24"><div className="fp-wrap grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-start">
      <div data-in style={d()}>
        <p className="fp-eyebrow">Let's connect</p>
        <h2 className="fp-h2">{settings.connectTitle}</h2>
        <p className="mt-6 max-w-md text-base leading-8 text-pg-muted">{connectText}</p>
        <ul className="mt-9 space-y-4 text-[15px] text-pg-ink">
          {item.email && <li className="flex items-center gap-3"><Mail size={18} className="text-pg-primary" /><a href={`mailto:${item.email}`} className="hover:text-pg-accent-ink">{item.email}</a></li>}
          {item.location && <li className="flex items-center gap-3"><MapPin size={18} className="text-pg-primary" />{item.location}</li>}
        </ul>
      </div>
      <div data-in style={d()} className="relative"><ConnectForm id="fp-connect" item={item} settings={settings} pagePath={pagePath} /></div>
    </div></section>
  </div>;
}