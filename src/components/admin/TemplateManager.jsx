"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, FolderPlus, ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";
import { DEFAULT_TEMPLATE_SETTINGS, templatesOf } from "../public/templateConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const listOf = text => String(text || "").split(/[\n,]/).map(part => part.trim()).filter(Boolean);
const MAX_EXTRA = 6;
const emptyMedia = () => ({ kind: "image", source: "url", url: "" });
const blank = menuId => ({ id: "", menuId: menuId || "", title: "", description: "", liveUrl: "", downloadUrl: "", tagsText: "", featuresText: "", gallery: [], image: { kind: "image", source: "url", url: "" } });

/** Admin form for the Template page (replaces the classic form builder on that page):
 *  1) add / rename / reorder / delete the menus shown in the page's left sidebar,
 *  2) add the templates that belong to each sidebar menu. */
export default function TemplateManager({ menus = [], templates = [], settings = {}, token, onChange }) {
  const [menuName, setMenuName] = useState("");
  const [draft, setDraft] = useState(() => blank(menus[0]?.id));
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const shown = filter === "all" ? templates : templatesOf(templates, filter);
  const labelOf = id => menus.find(menu => menu.id === id)?.label || "—";
  const chip = active => `rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${active ? "border-pg-primary bg-pg-primary text-white" : "border-pg-primary/15 bg-white text-pg-ink hover:border-pg-secondary"}`;
  const say = text => { setNotice(text); setError(""); };

  const addMenu = event => {
    event.preventDefault();
    const label = menuName.trim();
    if (!label) { setError("Please type a name for the sidebar menu."); return; }
    if (menus.some(menu => menu.label.toLowerCase() === label.toLowerCase())) { setError("A sidebar menu with this name already exists."); return; }
    const menu = { id: uid(), label };
    onChange({ templateMenus: [...menus, menu] });
    setMenuName("");
    if (!draft.menuId) setDraft(current => ({ ...current, menuId: menu.id }));
    say(`“${label}” added to the sidebar. Click “Save page” to publish.`);
  };
  const rename = (id, label) => onChange({ templateMenus: menus.map(menu => (menu.id === id ? { ...menu, label } : menu)) });
  const move = (index, step) => {
    const next = [...menus]; const target = index + step;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ templateMenus: next });
  };
  const removeMenu = menu => {
    const count = templatesOf(templates, menu.id).length;
    if (!window.confirm(`Delete the “${menu.label}” sidebar menu${count ? ` and its ${count} template${count === 1 ? "" : "s"}` : ""}?`)) return;
    onChange({ templateMenus: menus.filter(item => item.id !== menu.id), templates: templates.filter(item => item.menuId !== menu.id) });
    if (filter === menu.id) setFilter("all");
    if (draft.menuId === menu.id) setDraft(blank(menus.find(item => item.id !== menu.id)?.id));
    say("Sidebar menu removed. Click “Save page” to publish.");
  };

  const submit = event => {
    event.preventDefault();
    if (!draft.menuId) { setError("Choose which sidebar menu this template belongs to (add a menu first if there is none)."); return; }
    if (!draft.title.trim()) { setError("Please enter a template title."); return; }
    if (!draft.image?.url) { setError("Please add a preview image (upload a file or paste a URL)."); return; }
    const { tagsText, featuresText, ...rest } = draft;
    const item = { ...rest, tags: listOf(tagsText).slice(0, 8), features: listOf(featuresText).slice(0, 8), id: draft.id || uid(), title: draft.title.trim(), description: draft.description.trim(), liveUrl: draft.liveUrl.trim(), downloadUrl: (draft.downloadUrl || "").trim(), image: { ...draft.image, kind: "image" }, gallery: (draft.gallery || []).filter(media => media?.url).slice(0, MAX_EXTRA).map(media => ({ ...media, kind: "image" })) };
    onChange({ templates: editing ? templates.map(existing => (existing.id === item.id ? item : existing)) : [item, ...templates] });
    setDraft(blank(draft.menuId)); setError("");
    say(editing ? "Template updated. Click “Save page” to publish." : `Template added to “${labelOf(item.menuId)}”. Click “Save page” to publish.`);
  };
  const edit = item => { setDraft({ ...blank(), ...item, tagsText: (item.tags || []).join(", "), featuresText: (item.features || []).join(", ") }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const removeTemplate = item => {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    onChange({ templates: templates.filter(existing => existing.id !== item.id) });
    if (draft.id === item.id) setDraft(blank(item.menuId));
    say("Template removed. Click “Save page” to publish.");
  };

  return <div className="space-y-6">
    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">PAGE HEADING &amp; PARAGRAPH</p>
      <p className="mt-1 text-[11px] text-pg-muted">Shown at the top of the Template page, above the menu chips. Leave a field empty to use the default text.</p>
      <div className="mt-4 grid gap-4">
        <label className="block text-[11px] font-semibold text-pg-ink">Heading
          <input value={settings.heroTitle || ""} maxLength={120} onChange={event => onChange({ templateSettings: { ...settings, heroTitle: event.target.value } })} placeholder={DEFAULT_TEMPLATE_SETTINGS.heroTitle} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Paragraph
          <textarea value={settings.heroText || ""} rows={3} maxLength={600} onChange={event => onChange({ templateSettings: { ...settings, heroText: event.target.value } })} placeholder={DEFAULT_TEMPLATE_SETTINGS.heroText} className={field} /></label>
      </div>
    </section>

    <form onSubmit={addMenu} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">ADD SIDEBAR MENU</p>
      <p className="mt-1 text-[11px] text-pg-muted">Each menu appears in the left sidebar of this page. The page shows the first 4 templates of every menu; clicking a menu shows all of its templates.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-[220px] flex-1 text-[11px] font-semibold text-pg-ink">Menu name
          <input value={menuName} maxLength={80} onChange={event => setMenuName(event.target.value)} placeholder="e.g. Static" className={field} /></label>
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><FolderPlus size={16} />Add menu</button>
      </div>
      {menus.length > 0 && <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {menus.map((menu, index) => <li key={menu.id} className="flex items-center gap-2 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-2">
          <input value={menu.label} maxLength={80} onChange={event => rename(menu.id, event.target.value)} aria-label="Menu name" className="min-w-0 flex-1 rounded-lg border border-transparent bg-white px-3 py-2 text-xs font-semibold text-pg-primary outline-none focus:border-pg-secondary" />
          <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-pg-muted">{templatesOf(templates, menu.id).length}</span>
          <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary disabled:opacity-30"><ArrowUp size={14} /></button>
          <button type="button" onClick={() => move(index, 1)} disabled={index === menus.length - 1} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary disabled:opacity-30"><ArrowDown size={14} /></button>
          <button type="button" onClick={() => removeMenu(menu)} aria-label="Delete menu" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#b13d32]"><Trash2 size={14} /></button>
        </li>)}
      </ul>}
    </form>

    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT TEMPLATE" : "ADD TEMPLATE"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Pick the sidebar menu it belongs to, then add the preview image and details.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank(draft.menuId)); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <MediaField label="Preview image (main)" media={draft.image} token={token} onChange={media => setDraft(current => ({ ...current, image: { ...media, kind: "image" } }))} />
          <div className="rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4">
            <p className="text-[11px] font-bold text-pg-ink">More images of this template ({(draft.gallery || []).length}/{MAX_EXTRA})</p>
            <p className="mt-1 text-[11px] text-pg-muted">They appear as small thumbnails on the template page. Visitors click one to see it large.</p>
            <div className="mt-3 space-y-3">
              {(draft.gallery || []).map((media, index) => <div key={index} className="rounded-xl border border-pg-primary/10 bg-white p-3">
                <div className="flex items-center justify-between"><span className="text-[11px] font-bold text-pg-muted">Image {index + 2}</span>
                  <button type="button" onClick={() => setDraft(current => ({ ...current, gallery: current.gallery.filter((_, position) => position !== index) }))} aria-label="Remove image" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-[#b13d32] hover:bg-[#fff0ef]"><Trash2 size={13} />Remove</button></div>
                <MediaField label="" media={media} token={token} onChange={next => setDraft(current => ({ ...current, gallery: current.gallery.map((entry, position) => (position === index ? { ...next, kind: "image" } : entry)) }))} />
              </div>)}
            </div>
            {(draft.gallery || []).length < MAX_EXTRA && <button type="button" onClick={() => setDraft(current => ({ ...current, gallery: [...(current.gallery || []), emptyMedia()] }))} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/15 hover:ring-pg-secondary"><Plus size={14} />Add another image</button>}
          </div>
        </div>
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Sidebar menu
            <select value={draft.menuId} onChange={event => setDraft({ ...draft, menuId: event.target.value })} className={field}>
              <option value="">{menus.length ? "Choose a menu…" : "Add a sidebar menu first"}</option>
              {menus.map(menu => <option key={menu.id} value={menu.id}>{menu.label}</option>)}
            </select></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Template title
            <input value={draft.title} maxLength={140} onChange={event => setDraft({ ...draft, title: event.target.value })} placeholder="e.g. Restaurant landing page" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Live preview link (optional)
            <input value={draft.liveUrl} maxLength={1000} onChange={event => setDraft({ ...draft, liveUrl: event.target.value })} placeholder="https://…" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Source files download link (zip / Google Drive / GitHub)
            <input value={draft.downloadUrl || ""} maxLength={1000} onChange={event => setDraft({ ...draft, downloadUrl: event.target.value })} placeholder="https://…  (only buyers get this link)" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Tags (comma separated, shown as chips on the template page)
            <input value={draft.tagsText} onChange={event => setDraft({ ...draft, tagsText: event.target.value })} placeholder="Free, Clean, Responsive" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Highlights (comma separated, max 8)
            <input value={draft.featuresText} onChange={event => setDraft({ ...draft, featuresText: event.target.value })} placeholder="Docs included, Responsive, HTML / CSS / JS, Retina ready" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Details
            <textarea value={draft.description} maxLength={1500} rows={4} onChange={event => setDraft({ ...draft, description: event.target.value })} placeholder="Shown on the card and in the pop-up." className={field} /></label>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><ImagePlus size={16} />{editing ? "Update template" : "Add template"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">TEMPLATES · {templates.length}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} className={chip(filter === "all")}>All ({templates.length})</button>
        {menus.map(menu => <button key={menu.id} type="button" onClick={() => setFilter(menu.id)} className={chip(filter === menu.id)}>{menu.label} ({templatesOf(templates, menu.id).length})</button>)}
      </div>
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No templates here yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(item => <article key={item.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="aspect-[16/10] bg-pg-night"><img src={item.image?.url} alt={item.title} loading="lazy" className="h-full w-full object-cover" /></div>
            <div className="p-3.5">
              <span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{labelOf(item.menuId)}{(item.gallery || []).length > 0 ? ` · ${(item.gallery || []).length + 1} images` : ""}</span>
              <h4 className="mt-1 line-clamp-1 text-sm font-extrabold text-pg-primary">{item.title}</h4>
              {item.description && <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-pg-muted">{item.description}</p>}
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => edit(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary"><Pencil size={13} />Edit</button>
                <button type="button" onClick={() => removeTemplate(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#b13d32] ring-1 ring-pg-primary/10 hover:ring-[#b13d32]"><Trash2 size={13} />Delete</button>
              </div>
            </div>
          </article>)}
        </div>}
    </section>
  </div>;
}
