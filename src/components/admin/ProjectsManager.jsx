"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, FolderPlus, ImagePlus, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import VideoMenuRows from "./VideoMenuRows";
import MediaField from "./MediaField";
import SoundField from "./SoundField";
import { uid } from "./pageBuilder";
import { DEFAULT_PROJECT_SETTINGS, coverOf, projectsOf } from "../public/projectsConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const card = "rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6";
const eyebrow = "font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink";
const listOf = text => String(text || "").split(/[\n,]/).map(part => part.trim()).filter(Boolean);
const NO_IMAGE = { kind: "image", source: "url", url: "" };
const blankMetric = () => ({ value: "", label: "" });
const blank = menuId => ({ id: "", menuId: menuId || "", title: "", client: "", category: "", year: "", tagsText: "", summary: "", description: "", liveUrl: "", featured: false, metrics: [blankMetric(), blankMetric()], media: [] });

const Text = ({ label, value, onChange, placeholder, max = 160, type = "text" }) => <label className="block text-[11px] font-semibold text-pg-ink">{label}<input type={type} value={value || ""} maxLength={max} onChange={event => onChange(event.target.value)} placeholder={placeholder} className={field} /></label>;
const Area = ({ label, value, onChange, placeholder, max = 1200, rows = 3 }) => <label className="block text-[11px] font-semibold text-pg-ink">{label}<textarea value={value || ""} rows={rows} maxLength={max} onChange={event => onChange(event.target.value)} placeholder={placeholder} className={field} /></label>;

/** Admin form of the Projects page (replaces the classic form builder on that page):
 *  1) texts of the sidebar (brand, search, titles, call-to-action card), logo and click sound,
 *  2) the categories (menus) shown in the inlet sidebar,
 *  3) ONE form per project: category, title, client, tags, summary, description, results, pictures / videos and link. */
export default function ProjectsManager({ menus: allMenus = [], projects: allProjects = [], settings = {}, token, onChange: change }) {
  const linked = item => String(item.id).startsWith("pg-linked:");
  const menus = allMenus.filter(m => !linked(m));
  const projects = allProjects.filter(p => !linked(p));
  const imported = allProjects.filter(linked);
  const onChange = patch => change({
    ...patch,
    ...(patch.projectMenus ? { projectMenus: [...patch.projectMenus,...allMenus.filter(linked)] } : {}),
    ...(patch.projectItems ? { projectItems: [...patch.projectItems,...imported] } : {})
  });
  const [menuName, setMenuName] = useState("");
  const [draft, setDraft] = useState(() => blank(menus[0]?.id));
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const shown = filter === "all" ? projects : projectsOf(projects, filter);
  const labelOf = id => menus.find(menu => menu.id === id)?.label || "—";
  const chip = active => `rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${active ? "border-pg-primary bg-pg-primary text-white" : "border-pg-primary/15 bg-white text-pg-ink hover:border-pg-secondary"}`;
  const say = text => { setNotice(text); setError(""); };
  const set = change => setDraft(current => ({ ...current, ...change }));
  const setting = change => onChange({ projectSettings: { ...settings, ...change } });
  const btn = "grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary ring-1 ring-pg-primary/10 disabled:opacity-30";

  const addMenu = event => {
    event.preventDefault();
    const label = menuName.trim();
    if (!label) { setError("Please type a name for the menu."); return; }
    if (menus.some(menu => menu.label.toLowerCase() === label.toLowerCase())) { setError("A menu with this name already exists."); return; }
    const menu = { id: uid(), label };
    onChange({ projectMenus: [...menus, menu] });
    setMenuName("");
    if (!draft.menuId) set({ menuId: menu.id });
    say(`“${label}” added to the sidebar. Click “Save page” to publish.`);
  };
  const removeMenu = menu => {
    const count = projectsOf(projects, menu.id).length;
    if (!window.confirm(`Delete the “${menu.label}” menu${count ? ` and its ${count} project${count === 1 ? "" : "s"}` : ""}?`)) return;
    onChange({ projectMenus: menus.filter(item => item.id !== menu.id), projectItems: projects.filter(item => item.menuId !== menu.id) });
    if (filter === menu.id) setFilter("all");
    if (draft.menuId === menu.id) setDraft(blank(menus.find(item => item.id !== menu.id)?.id));
    say("Menu removed. Click “Save page” to publish.");
  };

  const patchMedia = (index, change) => set({ media: draft.media.map((entry, at) => (at === index ? { ...entry, ...change } : entry)) });
  const moveMedia = (index, step) => { const next = [...draft.media], to = index + step; if (to < 0 || to >= next.length) return; [next[index], next[to]] = [next[to], next[index]]; set({ media: next }); };

  const submit = event => {
    event.preventDefault();
    if (!draft.menuId) { setError("Choose the menu this project belongs to (add a menu first if there is none)."); return; }
    if (!draft.title.trim()) { setError("Please enter the project title."); return; }
    const { tagsText, media, metrics, ...rest } = draft;
    const item = {
      ...rest, id: draft.id || uid(), title: draft.title.trim(), client: draft.client.trim(), category: draft.category.trim(), year: draft.year.trim(),
      summary: draft.summary.trim(), description: draft.description.trim(), liveUrl: draft.liveUrl.trim(), tags: listOf(tagsText).slice(0, 10),
      metrics: metrics.filter(metric => metric.value.trim() || metric.label.trim()), media: media.filter(entry => entry.url),
    };
    onChange({ projectItems: editing ? projects.map(existing => (existing.id === item.id ? item : existing)) : [item, ...projects] });
    setDraft(blank(draft.menuId)); setError("");
    say(editing ? "Project updated. Click “Save page” to publish." : `Project added to “${labelOf(item.menuId)}”. Click “Save page” to publish.`);
  };
  const edit = item => {
    const metrics = [...(item.metrics || []), blankMetric(), blankMetric()].slice(0, Math.max(2, (item.metrics || []).length));
    setDraft({ ...blank(), ...item, tagsText: (item.tags || []).join(", "), metrics, media: item.media || [] });
    setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" });
  };
  const remove = item => {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    onChange({ projectItems: projects.filter(existing => existing.id !== item.id) });
    if (draft.id === item.id) setDraft(blank(item.menuId));
    say("Project removed. Click “Save page” to publish.");
  };
  const toggleFeatured = item => onChange({ projectItems: projects.map(existing => (existing.id === item.id ? { ...existing, featured: !existing.featured } : existing)) });

  return <div className="space-y-6">
    <section className={card}>
      {imported.length > 0 && <div className="mb-6 border-b border-pg-primary/10 pb-5">
          <p className={eyebrow}>Linked from service pages &amp; homepage ({imported.length})</p>
          <p className="my-2 text-xs text-pg-muted">Edit these projects on their original pages. Published changes appear in their folders automatically.</p>
          {allMenus.map(folder => {
            const entries=imported.filter(p=>p.menuId===folder.id);
            return entries.length ? <details key={folder.id} className="border-t border-pg-primary/10 py-2">
              <summary className="cursor-pointer text-sm font-bold text-pg-primary">{folder.label} ({entries.length})</summary>
              <ul className="pl-5 text-xs text-pg-muted">{entries.map(p=><li key={p.id} className="py-1">{p.title}</li>)}</ul>
            </details> : null
          })}
        </div>}
        <p className={eyebrow}>SIDEBAR TEXTS, LOGO &amp; SOUND</p>
      <p className="mt-1 text-[11px] text-pg-muted">Shown in the navbar on the left of the projects. Leave a field empty to use the default text.</p>
      <div className="mt-4 grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="Brand name (top of the sidebar)" value={settings.brandName} max={60} onChange={brandName => setting({ brandName })} placeholder={DEFAULT_PROJECT_SETTINGS.brandName} />
          <Text label="Brand line under the name" value={settings.brandTagline} max={60} onChange={brandTagline => setting({ brandTagline })} placeholder={DEFAULT_PROJECT_SETTINGS.brandTagline} />
          <Text label="Search box placeholder" value={settings.searchPlaceholder} max={40} onChange={searchPlaceholder => setting({ searchPlaceholder })} placeholder={DEFAULT_PROJECT_SETTINGS.searchPlaceholder} />
          <Text label="Title of the “Featured projects” group" value={settings.featuredTitle} max={30} onChange={featuredTitle => setting({ featuredTitle })} placeholder={DEFAULT_PROJECT_SETTINGS.featuredTitle} />
          <Text label="Phone button text (opens the menu on mobile)" value={settings.groupTitle} max={30} onChange={groupTitle => setting({ groupTitle })} placeholder={DEFAULT_PROJECT_SETTINGS.groupTitle} />
          <span className="hidden sm:block" />
          <Text label="Bottom card: title" value={settings.ctaTitle} max={40} onChange={ctaTitle => setting({ ctaTitle })} placeholder={DEFAULT_PROJECT_SETTINGS.ctaTitle} />
          <Text label="Bottom card: button text" value={settings.ctaButton} max={24} onChange={ctaButton => setting({ ctaButton })} placeholder={DEFAULT_PROJECT_SETTINGS.ctaButton} />
          <div className="sm:col-span-2"><Text label="Bottom card: button link" value={settings.ctaLink} max={300} onChange={ctaLink => setting({ ctaLink })} placeholder={DEFAULT_PROJECT_SETTINGS.ctaLink} /></div>
        </div>
        <MediaField label="Round logo at the top of the sidebar (empty = Pixelgenix logo)" imageOnly media={settings.logo || NO_IMAGE} token={token} onChange={media => setting({ logo: { ...media, kind: "image" } })} />
        <SoundField settings={settings} token={token} onChange={next => onChange({ projectSettings: next })} />
      </div>
    </section>

    <form onSubmit={addMenu} className={card}>
      <p className={eyebrow}>ADD MENU</p>
      <p className="mt-1 text-[11px] text-pg-muted">Menus group the projects, e.g. “Websites”, “Mobile apps”, “Digital marketing”. Each menu appears in the navbar on the left. The page shows the first 4 projects of every menu; clicking a menu shows all of them. Click a menu's icon to change it.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-[220px] flex-1 text-[11px] font-semibold text-pg-ink">Menu name<input value={menuName} maxLength={80} onChange={event => setMenuName(event.target.value)} placeholder="e.g. Websites" className={field} /></label>
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><FolderPlus size={16} />Add menu</button>
      </div>
      {menus.length > 0 && <VideoMenuRows menus={menus} videos={projects} token={token} onChange={next => onChange({ projectMenus: next })} onRemove={removeMenu} />}
    </form>

    <form onSubmit={submit} noValidate className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className={eyebrow}>{editing ? "EDIT PROJECT" : "ADD PROJECT"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">One form for everything. The card shows the first picture, title, client, tags and summary. The pop-up (opens on click) shows all pictures / videos, the description, results and the link.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank(draft.menuId)); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-[11px] font-semibold text-pg-ink">Menu
          <select value={draft.menuId} onChange={event => set({ menuId: event.target.value })} className={field}>
            <option value="">{menus.length ? "Choose a menu…" : "Add a menu first"}</option>
            {menus.map(menu => <option key={menu.id} value={menu.id}>{menu.label}</option>)}
          </select></label>
        <Text label="Project title" value={draft.title} max={140} onChange={title => set({ title })} placeholder="e.g. FreshCart — grocery e-commerce" />
        <Text label="Client" value={draft.client} max={120} onChange={client => set({ client })} placeholder="e.g. FreshCart Pvt. Ltd." />
        <div className="grid grid-cols-[1fr_110px] gap-4"><Text label="Label on the card (optional)" value={draft.category} max={80} onChange={category => set({ category })} placeholder="E-commerce (empty = menu name)" /><Text label="Year" value={draft.year} max={20} onChange={year => set({ year })} placeholder="2026" /></div>
      </div>
      <div className="mt-4 space-y-4">
        <label className="block text-[11px] font-semibold text-pg-ink">Tags (comma separated - used for the card and for search)
          <input value={draft.tagsText} onChange={event => set({ tagsText: event.target.value })} placeholder="React, SEO, Meta Ads" className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Short summary <span className="font-normal text-pg-muted">({draft.summary.length}/500 - shown on the card)</span>
          <textarea value={draft.summary} rows={3} maxLength={500} onChange={event => set({ summary: event.target.value })} placeholder="One or two lines about the project and its result." className={field} /></label>
        <Area label="Full description (shown in the pop-up; a new line starts a new paragraph)" rows={6} max={3000} value={draft.description} onChange={description => set({ description })} placeholder="The brief, what we built, how we worked, the outcome…" />
        <Text label="Project link (Visit project button)" value={draft.liveUrl} max={1000} onChange={liveUrl => set({ liveUrl })} placeholder="https://…" />
      </div>

      <div className="mt-5 rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[11px] font-bold text-pg-ink">Results <span className="font-semibold text-pg-muted">· {draft.metrics.length}</span></p><p className="mt-0.5 text-[10px] text-pg-muted">Big numbers in the pop-up, e.g. “4.2x” + “Return on ad spend”.</p></div>
          {draft.metrics.length < 4 && <button type="button" onClick={() => set({ metrics: [...draft.metrics, blankMetric()] })} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-primary px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={14} />Add result</button>}</div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{draft.metrics.map((metric, index) => <div key={index} className="grid grid-cols-[110px_1fr_auto] items-end gap-2 rounded-xl border border-pg-primary/10 bg-white p-3">
          <Text label="Number" value={metric.value} max={40} onChange={value => set({ metrics: draft.metrics.map((entry, at) => (at === index ? { ...entry, value } : entry)) })} placeholder="4.2x" />
          <Text label="Label" value={metric.label} max={80} onChange={label => set({ metrics: draft.metrics.map((entry, at) => (at === index ? { ...entry, label } : entry)) })} placeholder="Return on ad spend" />
          <button type="button" onClick={() => set({ metrics: draft.metrics.filter((_, at) => at !== index) })} aria-label="Remove result" className="mb-0.5 grid h-9 w-9 place-items-center rounded-lg text-[#b13d32] ring-1 ring-pg-primary/10"><Trash2 size={14} /></button></div>)}</div>
      </div>

      <div className="mt-5 rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[11px] font-bold text-pg-ink">Pictures &amp; videos <span className="font-semibold text-pg-muted">· {draft.media.length}/12</span></p><p className="mt-0.5 text-[10px] text-pg-muted">The first picture is the card cover. All of them can be browsed in the pop-up.</p></div>
          {draft.media.length < 12 && <button type="button" onClick={() => set({ media: [...draft.media, { ...NO_IMAGE }] })} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-primary px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><ImagePlus size={14} />Add picture / video</button>}</div>
        {draft.media.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-pg-primary/20 bg-white p-4 text-center text-[11px] text-pg-muted">No pictures yet. Without a picture the card shows the project's initials.</p>
          : <div className="mt-3 space-y-3">{draft.media.map((media, index) => <div key={index} className="rounded-xl border border-pg-primary/10 bg-white p-3.5">
            <div className="mb-3 flex items-center justify-between gap-2"><span className="rounded-full bg-pg-primary px-2.5 py-1 text-[10px] font-bold text-white">{index === 0 ? "Cover" : index + 1}</span>
              <div className="flex gap-1.5"><button type="button" onClick={() => moveMedia(index, -1)} disabled={index === 0} aria-label="Move up" className={btn}><ArrowUp size={14} /></button><button type="button" onClick={() => moveMedia(index, 1)} disabled={index === draft.media.length - 1} aria-label="Move down" className={btn}><ArrowDown size={14} /></button><button type="button" onClick={() => set({ media: draft.media.filter((_, at) => at !== index) })} aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#b13d32] ring-1 ring-pg-primary/10"><Trash2 size={14} /></button></div></div>
            <MediaField label="Picture or video" media={media} token={token} onChange={change => patchMedia(index, change)} />
          </div>)}</div>}
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-4 text-[11px] font-semibold text-pg-ink"><input type="checkbox" checked={draft.featured} onChange={event => set({ featured: event.target.checked })} className="mt-0.5 h-4 w-4 accent-[#FF692A]" /><span>Featured project <span className="block font-normal text-pg-muted">Listed under “{settings.featuredTitle || DEFAULT_PROJECT_SETTINGS.featuredTitle}” in the sidebar (the first 4 featured projects are shown).</span></span></label>

      {error && <p role="alert" className="mt-5 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-5 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={16} />{editing ? "Update project" : "Add project"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className={eyebrow}>PROJECTS · {projects.length}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} className={chip(filter === "all")}>All ({projects.length})</button>
        {menus.map(menu => <button key={menu.id} type="button" onClick={() => setFilter(menu.id)} className={chip(filter === menu.id)}>{menu.label} ({projectsOf(projects, menu.id).length})</button>)}
      </div>
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No projects here yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map(item => { const cover = coverOf(item); return <article key={item.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="relative aspect-[16/10] bg-gradient-to-br from-pg-primary to-pg-secondary">{cover ? (cover.kind === "video" ? <video src={`${cover.url}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" /> : <img src={cover.url} alt={item.title} loading="lazy" className="h-full w-full object-cover" />) : <span className="grid h-full place-items-center text-3xl font-extrabold text-white/90">{String(item.title).slice(0, 2).toUpperCase()}</span>}
              {item.featured && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-pg-accent px-2 py-1 text-[9px] font-bold text-white"><Star size={10} fill="currentColor" />Featured</span>}</div>
            <div className="p-3.5">
              <span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{labelOf(item.menuId)}</span>
              <h4 className="mt-1 line-clamp-1 text-sm font-extrabold text-pg-primary">{item.title}</h4>
              {item.client && <p className="line-clamp-1 text-[11px] font-semibold text-pg-accent-ink">{item.client}</p>}
              <p className="mt-1.5 text-[10px] text-pg-muted">{(item.media || []).length} media · {(item.tags || []).length} tags · {(item.metrics || []).length} results</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => edit(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary"><Pencil size={13} />Edit</button>
                <button type="button" onClick={() => toggleFeatured(item)} aria-pressed={Boolean(item.featured)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-bold ring-1 ${item.featured ? "bg-pg-accent/10 text-pg-accent-ink ring-pg-accent/40" : "bg-white text-pg-primary ring-pg-primary/10 hover:ring-pg-secondary"}`}><Star size={13} fill={item.featured ? "currentColor" : "none"} />Feature</button>
                <button type="button" onClick={() => remove(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#b13d32] ring-1 ring-pg-primary/10 hover:ring-[#b13d32]"><Trash2 size={13} />Delete</button>
              </div>
            </div>
          </article>; })}
        </div>}
    </section>
  </div>;
}
