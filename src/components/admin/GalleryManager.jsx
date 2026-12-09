"use client";
import { useState } from "react";
import { ImagePlus, Pencil, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";
import { GALLERY_CATEGORIES, categoryLabel } from "../public/galleryConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const blank = () => ({ id: "", title: "", description: "", category: GALLERY_CATEGORIES[0].id, image: { kind: "image", source: "url", url: "" } });

/** Admin "Add image" form for the Gallery page (replaces the classic form builder on that page). */
export default function GalleryManager({ items = [], token, onChange }) {
  const [draft, setDraft] = useState(blank);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const shown = filter === "all" ? items : items.filter(item => item.category === filter);
  const countOf = id => items.filter(item => item.category === id).length;
  const chip = active => `rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${active ? "border-pg-primary bg-pg-primary text-white" : "border-pg-primary/15 bg-white text-pg-ink hover:border-pg-secondary"}`;

  const submit = event => {
    event.preventDefault();
    if (!draft.image?.url) { setError("Please add an image (upload a file or paste a URL)."); return; }
    if (!draft.title.trim()) { setError("Please enter a title for this image."); return; }
    const item = { ...draft, id: draft.id || uid(), title: draft.title.trim(), description: draft.description.trim(), image: { ...draft.image, kind: "image" } };
    onChange(editing ? items.map(existing => (existing.id === item.id ? item : existing)) : [item, ...items]);
    setDraft(blank()); setError("");
    setNotice(editing ? "Image updated. Click “Save page” to publish." : "Image added to the top of the gallery. Click “Save page” to publish.");
  };
  const edit = item => { setDraft({ ...blank(), ...item }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const remove = item => {
    if (!window.confirm(`Delete “${item.title}” from the gallery?`)) return;
    onChange(items.filter(existing => existing.id !== item.id));
    if (draft.id === item.id) setDraft(blank());
    setNotice("Image removed. Click “Save page” to publish.");
  };

  return <div className="space-y-6">
    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT GALLERY IMAGE" : "ADD GALLERY IMAGE"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">The image appears on the public gallery slider and opens in a pop-up with the title and details.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <MediaField label="Image" media={draft.image} token={token} onChange={media => setDraft(current => ({ ...current, image: { ...media, kind: "image" } }))} />
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Category
            <select value={draft.category} onChange={event => setDraft({ ...draft, category: event.target.value })} className={field}>
              {GALLERY_CATEGORIES.map(category => <option key={category.id} value={category.id}>{category.label}</option>)}
            </select></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Title
            <input value={draft.title} maxLength={140} onChange={event => setDraft({ ...draft, title: event.target.value })} placeholder="e.g. Best Digital Agency Award 2026" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">About this image
            <textarea value={draft.description} maxLength={1500} rows={4} onChange={event => setDraft({ ...draft, description: event.target.value })} placeholder="Short details shown in the pop-up when a visitor taps the image." className={field} /></label>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><ImagePlus size={16} />{editing ? "Update image" : "Add image to gallery"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">GALLERY IMAGES · {items.length}</p></div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} className={chip(filter === "all")}>All ({items.length})</button>
        {GALLERY_CATEGORIES.map(category => <button key={category.id} type="button" onClick={() => setFilter(category.id)} className={chip(filter === category.id)}>{category.label} ({countOf(category.id)})</button>)}
      </div>
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No images here yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(item => <article key={item.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="aspect-[16/10] bg-pg-night"><img src={item.image?.url} alt={item.title} loading="lazy" className="h-full w-full object-cover" /></div>
            <div className="p-3.5">
              <span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{categoryLabel(item.category) || "Uncategorised"}</span>
              <h4 className="mt-1 line-clamp-1 text-sm font-extrabold text-pg-primary">{item.title}</h4>
              {item.description && <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-pg-muted">{item.description}</p>}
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
