"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, FolderPlus, Pencil, Plus, Trash2, UserPlus, X } from "lucide-react";
import VideoMenuRows from "./VideoMenuRows";
import MediaField from "./MediaField";
import SoundField from "./SoundField";
import { uid } from "./pageBuilder";
import { DEFAULT_FREELANCER_SETTINGS, freelancersOf, initialsOf } from "../public/freelancerConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const card = "rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6";
const eyebrow = "font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink";
const listOf = text => String(text || "").split(/[\n,]/).map(part => part.trim()).filter(Boolean);
const NO_IMAGE = { kind: "image", source: "url", url: "" };
const blank = menuId => ({ id: "", menuId: menuId || "", name: "", role: "", photo: NO_IMAGE, skillsText: "", intro: "", about: "", location: "", email: "", linkedin: "", github: "", website: "", projects: [], experience: [], education: [] });
const blankProject = () => ({ id: uid(), title: "", category: "", description: "", image: NO_IMAGE, liveUrl: "", sourceUrl: "", tagsText: "" });
const blankExperience = () => ({ id: uid(), role: "", company: "", period: "", description: "" });
const blankEducation = () => ({ id: uid(), degree: "", institute: "", year: "", details: "" });

/** A list of repeatable entries (projects / experience / education): add, edit, reorder, delete. */
function Repeater({ title, hint, items, onChange, make, addLabel, render, emptyText }) {
  const patch = (index, change) => onChange(items.map((entry, at) => (at === index ? { ...entry, ...change } : entry)));
  const move = (index, step) => { const next = [...items], to = index + step; if (to < 0 || to >= next.length) return; [next[index], next[to]] = [next[to], next[index]]; onChange(next); };
  const btn = "grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary ring-1 ring-pg-primary/10 disabled:opacity-30";
  return <div className="rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><p className="text-[11px] font-bold text-pg-ink">{title} <span className="font-semibold text-pg-muted">· {items.length}</span></p>{hint && <p className="mt-0.5 text-[10px] text-pg-muted">{hint}</p>}</div>
      <button type="button" onClick={() => onChange([...items, make()])} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-primary px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={14} />{addLabel}</button>
    </div>
    {items.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-pg-primary/20 bg-white p-4 text-center text-[11px] text-pg-muted">{emptyText}</p>
      : <div className="mt-3 space-y-3">{items.map((entry, index) => <div key={entry.id || index} className="rounded-xl border border-pg-primary/10 bg-white p-3.5 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2"><span className="rounded-full bg-pg-primary px-2.5 py-1 text-[10px] font-bold text-white">{index + 1}</span>
          <div className="flex gap-1.5"><button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className={btn}><ArrowUp size={14} /></button><button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down" className={btn}><ArrowDown size={14} /></button><button type="button" onClick={() => onChange(items.filter((_, at) => at !== index))} aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#b13d32] ring-1 ring-pg-primary/10"><Trash2 size={14} /></button></div></div>
        {render(entry, change => patch(index, change))}
      </div>)}</div>}
  </div>;
}

const Text = ({ label, value, onChange, placeholder, max = 160, type = "text" }) => <label className="block text-[11px] font-semibold text-pg-ink">{label}<input type={type} value={value || ""} maxLength={max} onChange={event => onChange(event.target.value)} placeholder={placeholder} className={field} /></label>;
const Area = ({ label, value, onChange, placeholder, max = 1200, rows = 3 }) => <label className="block text-[11px] font-semibold text-pg-ink">{label}<textarea value={value || ""} rows={rows} maxLength={max} onChange={event => onChange(event.target.value)} placeholder={placeholder} className={field} /></label>;

/** Admin form of the Freelancer page (replaces the classic form builder on that page):
 *  1) page heading + the "connect" form texts,  2) the sections shown in the glass sidebar,
 *  3) ONE form per freelancer: photo, name, role, section, tech skills, short intro, long description, projects, experience, education. */
export default function FreelancerManager({ menus = [], freelancers = [], settings = {}, token, onChange }) {
  const [menuName, setMenuName] = useState("");
  const [draft, setDraft] = useState(() => blank(menus[0]?.id));
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const shown = filter === "all" ? freelancers : freelancersOf(freelancers, filter);
  const labelOf = id => menus.find(menu => menu.id === id)?.label || "—";
  const chip = active => `rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${active ? "border-pg-primary bg-pg-primary text-white" : "border-pg-primary/15 bg-white text-pg-ink hover:border-pg-secondary"}`;
  const say = text => { setNotice(text); setError(""); };
  const set = change => setDraft(current => ({ ...current, ...change }));
  const setting = change => onChange({ freelancerSettings: { ...settings, ...change } });

  const addMenu = event => {
    event.preventDefault();
    const label = menuName.trim();
    if (!label) { setError("Please type a name for the section."); return; }
    if (menus.some(menu => menu.label.toLowerCase() === label.toLowerCase())) { setError("A section with this name already exists."); return; }
    const menu = { id: uid(), label };
    onChange({ freelancerMenus: [...menus, menu] });
    setMenuName("");
    if (!draft.menuId) set({ menuId: menu.id });
    say(`“${label}” added to the sidebar. Click “Save page” to publish.`);
  };
  const removeMenu = menu => {
    const count = freelancersOf(freelancers, menu.id).length;
    if (!window.confirm(`Delete the “${menu.label}” section${count ? ` and its ${count} freelancer${count === 1 ? "" : "s"}` : ""}?`)) return;
    onChange({ freelancerMenus: menus.filter(item => item.id !== menu.id), freelancers: freelancers.filter(item => item.menuId !== menu.id) });
    if (filter === menu.id) setFilter("all");
    if (draft.menuId === menu.id) setDraft(blank(menus.find(item => item.id !== menu.id)?.id));
    say("Section removed. Click “Save page” to publish.");
  };

  const submit = event => {
    event.preventDefault();
    if (!draft.menuId) { setError("Choose the section this freelancer belongs to (add a section first if there is none)."); return; }
    if (!draft.name.trim()) { setError("Please enter the freelancer's name."); return; }
    if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())) { setError("The email address does not look right."); return; }
    const { skillsText, projects, experience, education, ...rest } = draft;
    const item = {
      ...rest, id: draft.id || uid(), name: draft.name.trim(), role: draft.role.trim(), intro: draft.intro.trim(), about: draft.about.trim(),
      skills: listOf(skillsText).slice(0, 30), photo: { ...draft.photo, kind: "image" },
      projects: projects.filter(project => project.title.trim()).map(({ tagsText, ...project }) => ({ ...project, image: { ...project.image, kind: "image" }, tags: listOf(tagsText).slice(0, 12) })),
      experience: experience.filter(entry => entry.role.trim() || entry.company.trim()),
      education: education.filter(entry => entry.degree.trim() || entry.institute.trim()),
    };
    onChange({ freelancers: editing ? freelancers.map(existing => (existing.id === item.id ? item : existing)) : [item, ...freelancers] });
    setDraft(blank(draft.menuId)); setError("");
    say(editing ? "Freelancer updated. Click “Save page” to publish." : `Freelancer added to “${labelOf(item.menuId)}”. Click “Save page” to publish.`);
  };
  const edit = item => {
    setDraft({ ...blank(), ...item, skillsText: (item.skills || []).join(", "), projects: (item.projects || []).map(project => ({ ...blankProject(), ...project, tagsText: (project.tags || []).join(", ") })), experience: item.experience || [], education: item.education || [] });
    setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" });
  };
  const remove = item => {
    if (!window.confirm(`Delete “${item.name}”?`)) return;
    onChange({ freelancers: freelancers.filter(existing => existing.id !== item.id) });
    if (draft.id === item.id) setDraft(blank(item.menuId));
    say("Freelancer removed. Click “Save page” to publish.");
  };

  return <div className="space-y-6">
    <section className={card}>
      <p className={eyebrow}>PAGE HEADING, PARAGRAPH &amp; SOUND</p>
      <p className="mt-1 text-[11px] text-pg-muted">Shown at the top of the Freelancer page. Leave a field empty to use the default text.</p>
      <div className="mt-4 grid gap-4">
        <Text label="Heading" value={settings.heroTitle} max={120} onChange={heroTitle => setting({ heroTitle })} placeholder={DEFAULT_FREELANCER_SETTINGS.heroTitle} />
        <Area label="Paragraph" value={settings.heroText} rows={3} max={600} onChange={heroText => setting({ heroText })} placeholder={DEFAULT_FREELANCER_SETTINGS.heroText} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="Heading of the “Let's connect” form in every portfolio" value={settings.connectTitle} max={120} onChange={connectTitle => setting({ connectTitle })} placeholder={DEFAULT_FREELANCER_SETTINGS.connectTitle} />
          <Area label="Text next to that form  ({name} = the freelancer's name)" value={settings.connectText} rows={2} max={400} onChange={connectText => setting({ connectText })} placeholder={DEFAULT_FREELANCER_SETTINGS.connectText} />
        </div>
        <MediaField label="Round logo at the top of the sidebar (empty = Pixelgenix logo)" imageOnly media={settings.logo || NO_IMAGE} token={token} onChange={media => setting({ logo: { ...media, kind: "image" } })} />
        <SoundField settings={settings} token={token} onChange={next => onChange({ freelancerSettings: next })} />
      </div>
    </section>

    <form onSubmit={addMenu} className={card}>
      <p className={eyebrow}>ADD SECTION</p>
      <p className="mt-1 text-[11px] text-pg-muted">Sections group the freelancers, e.g. “Digital Marketing”, “Website”. Each section appears in the glass sidebar. The page shows the first 4 freelancers (one row) of every section; clicking a section shows all of them. Click a section's icon to change it.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-[220px] flex-1 text-[11px] font-semibold text-pg-ink">Section name<input value={menuName} maxLength={80} onChange={event => setMenuName(event.target.value)} placeholder="e.g. Digital Marketing" className={field} /></label>
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><FolderPlus size={16} />Add section</button>
      </div>
      {menus.length > 0 && <VideoMenuRows menus={menus} videos={freelancers} token={token} onChange={next => onChange({ freelancerMenus: next })} onRemove={removeMenu} />}
    </form>

    <form onSubmit={submit} noValidate className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className={eyebrow}>{editing ? "EDIT FREELANCER" : "ADD FREELANCER"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">One form for everything. The card on the page shows the photo, name, role, tech skills and short intro. The full portfolio (opens on click) shows all the rest.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank(draft.menuId)); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>

      <p className={`${eyebrow} mt-6`}>1 · PROFILE (SHOWN ON THE CARD)</p>
      <div className="mt-3 grid gap-5 lg:grid-cols-[320px_1fr]">
        <MediaField label="Freelancer photo" imageOnly media={draft.photo} token={token} onChange={media => set({ photo: { ...media, kind: "image" } })} />
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Section
            <select value={draft.menuId} onChange={event => set({ menuId: event.target.value })} className={field}>
              <option value="">{menus.length ? "Choose a section…" : "Add a section first"}</option>
              {menus.map(menu => <option key={menu.id} value={menu.id}>{menu.label}</option>)}
            </select></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Text label="Name" value={draft.name} max={100} onChange={name => set({ name })} placeholder="e.g. Shyam Sharma" />
            <Text label="Role" value={draft.role} max={100} onChange={role => set({ role })} placeholder="e.g. Full Stack MERN Developer" />
          </div>
          <label className="block text-[11px] font-semibold text-pg-ink">Tech skills (comma separated - used for the card and for search)
            <input value={draft.skillsText} onChange={event => set({ skillsText: event.target.value })} placeholder="React, Node.js, MongoDB, Tailwind CSS" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Short intro <span className="font-normal text-pg-muted">({draft.intro.length}/240 - shown on the card and under the name)</span>
            <textarea value={draft.intro} rows={3} maxLength={240} onChange={event => set({ intro: event.target.value })} placeholder="One or two lines about what this freelancer does." className={field} /></label>
        </div>
      </div>

      <p className={`${eyebrow} mt-7`}>2 · FULL PORTFOLIO (SHOWN AFTER A CLICK ON THE CARD)</p>
      <div className="mt-3 space-y-5">
        <Area label="Long description / about him (a new line starts a new paragraph)" rows={7} max={6000} value={draft.about} onChange={about => set({ about })} placeholder="Tell the story: background, how he works, what he is best at…" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Text label="Location" value={draft.location} max={100} onChange={location => set({ location })} placeholder="Jaipur, India" />
          <Text label="Email (shown in the portfolio)" type="email" value={draft.email} max={200} onChange={email => set({ email })} placeholder="name@email.com" />
          <Text label="LinkedIn link" value={draft.linkedin} max={1000} onChange={linkedin => set({ linkedin })} placeholder="https://linkedin.com/in/…" />
          <Text label="GitHub link" value={draft.github} max={1000} onChange={github => set({ github })} placeholder="https://github.com/…" />
        </div>
        <Text label="Website / portfolio link" value={draft.website} max={1000} onChange={website => set({ website })} placeholder="https://…" />

        <Repeater title="Projects" hint="Shown as cards: image, category, title, description, tech tags and Live Demo / Source links." items={draft.projects} onChange={projects => set({ projects })} make={blankProject} addLabel="Add project" emptyText="No projects yet."
          render={(project, change) => <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
            <MediaField label="Project image / screenshot" imageOnly media={project.image || NO_IMAGE} token={token} onChange={media => change({ image: { ...media, kind: "image" } })} />
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2"><Text label="Project title" value={project.title} max={140} onChange={title => change({ title })} placeholder="e.g. FreshCart" /><Text label="Category" value={project.category} max={80} onChange={category => change({ category })} placeholder="E-commerce platform" /></div>
              <Area label="Description" value={project.description} rows={3} max={1200} onChange={description => change({ description })} />
              <Text label="Tech tags (comma separated)" value={project.tagsText} max={300} onChange={tagsText => change({ tagsText })} placeholder="React, Node.js, MongoDB" />
              <div className="grid gap-3 sm:grid-cols-2"><Text label="Live demo link" value={project.liveUrl} max={1000} onChange={liveUrl => change({ liveUrl })} placeholder="https://…" /><Text label="Source code link" value={project.sourceUrl} max={1000} onChange={sourceUrl => change({ sourceUrl })} placeholder="https://github.com/…" /></div>
            </div></div>} />

        <Repeater title="Experience" hint="Shown as a timeline, newest first (drag order with the arrows)." items={draft.experience} onChange={experience => set({ experience })} make={blankExperience} addLabel="Add experience" emptyText="No experience added yet."
          render={(entry, change) => <div className="grid gap-3 sm:grid-cols-2"><Text label="Role" value={entry.role} max={120} onChange={role => change({ role })} placeholder="Independent Web Developer" /><Text label="Company / place" value={entry.company} max={120} onChange={company => change({ company })} placeholder="Personal Projects" />
            <Text label="Period" value={entry.period} max={60} onChange={period => change({ period })} placeholder="Aug 2026 - Present" /><span className="hidden sm:block" />
            <div className="sm:col-span-2"><Area label="What he did" value={entry.description} rows={3} max={1200} onChange={description => change({ description })} /></div></div>} />

        <Repeater title="Education" items={draft.education} onChange={education => set({ education })} make={blankEducation} addLabel="Add education" emptyText="No education added yet."
          render={(entry, change) => <div className="grid gap-3 sm:grid-cols-2"><Text label="Degree / class" value={entry.degree} max={160} onChange={degree => change({ degree })} placeholder="B.Sc." /><Text label="School / college" value={entry.institute} max={160} onChange={institute => change({ institute })} placeholder="Agrawal PG College" />
            <Text label="Year" value={entry.year} max={40} onChange={year => change({ year })} placeholder="2024" /><Text label="Details (optional)" value={entry.details} max={400} onChange={details => change({ details })} /></div>} />
      </div>

      {error && <p role="alert" className="mt-5 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-5 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><UserPlus size={16} />{editing ? "Update freelancer" : "Add freelancer"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className={eyebrow}>FREELANCERS · {freelancers.length}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} className={chip(filter === "all")}>All ({freelancers.length})</button>
        {menus.map(menu => <button key={menu.id} type="button" onClick={() => setFilter(menu.id)} className={chip(filter === menu.id)}>{menu.label} ({freelancersOf(freelancers, menu.id).length})</button>)}
      </div>
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No freelancers here yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map(item => <article key={item.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="relative aspect-[4/3] bg-gradient-to-br from-pg-primary to-pg-secondary">{item.photo?.url ? <img src={item.photo.url} alt={item.name} loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-4xl font-extrabold text-white/90">{initialsOf(item.name)}</span>}</div>
            <div className="p-3.5">
              <span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{labelOf(item.menuId)}</span>
              <h4 className="mt-1 line-clamp-1 text-sm font-extrabold text-pg-primary">{item.name}</h4>
              {item.role && <p className="line-clamp-1 text-[11px] font-semibold text-pg-accent-ink">{item.role}</p>}
              <p className="mt-1.5 text-[10px] text-pg-muted">{(item.skills || []).length} skills · {(item.projects || []).length} projects · {(item.experience || []).length} experience</p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => edit(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary"><Pencil size={13} />Edit</button>
                <button type="button" onClick={() => remove(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#b13d32] ring-1 ring-pg-primary/10 hover:ring-[#b13d32]"><Trash2 size={13} />Delete</button>
              </div>
            </div>
          </article>)}
        </div>}
    </section>
  </div>;
}
