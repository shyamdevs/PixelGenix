"use client";
import { useState } from "react";
import { BookOpen, Eye, EyeOff, FilePlus2, Pencil, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";
import BlogBook from "../public/BlogBook";
import { BLOG_CATEGORIES, formatDate, todayISO } from "../public/blogConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const blank = () => ({ id: "", kind: "blog", title: "", category: BLOG_CATEGORIES[0], author: "Pixelgenix Team", date: todayISO(), excerpt: "", content: "", published: true, cover: { kind: "image", source: "url", url: "" } });

/** Admin "Write blog" form for the Blogs page. Posts are saved with the page; each one becomes a card + its own book on the public page. */
export default function BlogManager({ items: allItems = [], token, onChange: onChangeAll }) {
  // Only blogs are managed here. Older FAQ entries (if any) are left untouched in the saved data.
  const faqEntries = allItems.filter(post => post.kind === "faq");
  const items = allItems.filter(post => post.kind !== "faq");
  const onChange = next => onChangeAll([...next, ...faqEntries]);
  const [draft, setDraft] = useState(blank);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(false);
  const editing = Boolean(draft.id);
  const shown = items.filter(post => filter === "all" || (filter === "draft" ? post.published === false : post.published !== false));
  const count = test => items.filter(test).length;
  const chip = active => `rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${active ? "border-pg-primary bg-pg-primary text-[#ffffff]" : "border-pg-primary/15 bg-white text-pg-ink hover:border-pg-secondary"}`;
  const set = patch => setDraft(current => ({ ...current, ...patch }));

  const submit = event => {
    event.preventDefault();
    if (!draft.title.trim()) { setError("Please enter a title for the blog."); return; }
    if (!draft.content.trim()) { setError("Please write the blog content."); return; }
    const post = { ...draft, kind: "blog", id: draft.id || uid(), title: draft.title.trim(), content: draft.content.trim(), excerpt: draft.excerpt.trim(), author: draft.author.trim(), category: draft.category.trim(), cover: { ...draft.cover, kind: "image" } };
    onChange(editing ? items.map(existing => (existing.id === post.id ? post : existing)) : [post, ...items]);
    setDraft(blank()); setError("");
    setNotice(`Blog ${editing ? "updated" : "added"}. Click “Save page” to publish.`);
  };
  const edit = post => { setDraft({ ...blank(), ...post, cover: post.cover?.url ? post.cover : blank().cover }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const remove = post => {
    if (!window.confirm(`Delete “${post.title}”?`)) return;
    onChange(items.filter(existing => existing.id !== post.id));
    if (draft.id === post.id) setDraft(blank());
    setNotice("Removed. Click “Save page” to publish.");
  };
  const toggle = post => { onChange(items.map(existing => (existing.id === post.id ? { ...existing, published: existing.published === false } : existing))); setNotice("Visibility changed. Click “Save page” to publish."); };

  return <div className="space-y-6">
    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT" : "WRITE"} BLOG</p>
          <p className="mt-1 text-[11px] text-pg-muted">Every published blog becomes a card on the public page and opens as its own flip-book (cover, full-page image, text pages).</p></div>
        <div className="flex items-center gap-2">
          {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
        </div>
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Title
            <input value={draft.title} maxLength={200} onChange={event => set({ title: event.target.value })} placeholder="e.g. 5 SEO mistakes that cost you leads" className={field} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-[11px] font-semibold text-pg-ink">Category
              <input list="blog-categories" value={draft.category} maxLength={60} onChange={event => set({ category: event.target.value })} className={field} />
              <datalist id="blog-categories">{BLOG_CATEGORIES.map(name => <option key={name} value={name} />)}</datalist></label>
            <label className="block text-[11px] font-semibold text-pg-ink">Date
              <input type="date" value={draft.date} onChange={event => set({ date: event.target.value })} className={field} /></label>
            <label className="block text-[11px] font-semibold text-pg-ink sm:col-span-2">Author
              <input value={draft.author} maxLength={80} onChange={event => set({ author: event.target.value })} className={field} /></label>
          </div>
          <label className="block text-[11px] font-semibold text-pg-ink">Short summary (shown on the card and the cover)
            <textarea value={draft.excerpt} maxLength={400} rows={3} onChange={event => set({ excerpt: event.target.value })} className={field} /></label>
          <label className="flex items-center gap-2.5 text-[11px] font-semibold text-pg-ink"><input type="checkbox" checked={draft.published} onChange={event => set({ published: event.target.checked })} className="size-4 accent-[#0b3d91]" />Published (untick to keep as a draft)</label>
        </div>
        <div className="space-y-4">
          <MediaField label="Cover image" media={draft.cover} token={token} onChange={media => set({ cover: { ...media, kind: "image" } })} />
          <label className="block text-[11px] font-semibold text-pg-ink">Blog content
            <textarea value={draft.content} maxLength={20000} rows={12} onChange={event => set({ content: event.target.value })} placeholder={"Write your blog here.\n\n## Use two hash signs for a heading\n\nLeave a blank line between paragraphs.\n\n- Start a line with a dash for a bullet"} className={`${field} leading-6`} /></label>
          <p className="text-[10px] leading-5 text-pg-muted">Tip: <b>## Heading</b> makes a sub-heading, <b>- text</b> makes a bullet, a blank line starts a new paragraph. Long posts continue automatically on the next pages of the book.</p>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-[#ffffff] transition hover:bg-pg-primary-dark"><FilePlus2 size={16} />{editing ? "Update blog" : "Publish as a new book"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">BLOGS · {items.length}</p>
        <button type="button" onClick={() => setPreview(value => !value)} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-primary"><BookOpen size={14} />{preview ? "Hide book preview" : "Preview the book"}</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} className={chip(filter === "all")}>All ({items.length})</button>
        <button type="button" onClick={() => setFilter("published")} className={chip(filter === "published")}>Published ({count(post => post.published !== false)})</button>
        <button type="button" onClick={() => setFilter("draft")} className={chip(filter === "draft")}>Drafts ({count(post => post.published === false)})</button>
      </div>
      {preview && <div className="mt-5 overflow-hidden rounded-2xl border border-pg-primary/10"><BlogBook items={items} showHeader={false} /></div>}
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">Nothing here yet. Write your first one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(post => <article key={post.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="aspect-[16/9] bg-pg-bg-soft">{post.cover?.url ? <img src={post.cover.url} alt="" loading="lazy" className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-xs text-pg-muted">No cover image</div>}</div>
            <div className="p-3.5">
              <div className="flex flex-wrap items-center gap-2"><span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{post.category || "Blog"}</span>
                {post.published === false && <span className="rounded-full bg-[#fff4d6] px-2 py-0.5 text-[9px] font-bold text-[#8a6100]">Draft</span>}</div>
              <h4 className="mt-1 line-clamp-2 text-sm font-extrabold text-pg-primary">{post.title}</h4>
              <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-pg-muted">{post.excerpt || post.content}</p>
              <p className="mt-1 text-[10px] text-pg-muted">{[post.author, formatDate(post.date)].filter(Boolean).join(" · ")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => edit(post)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary"><Pencil size={13} />Edit</button>
                <button type="button" onClick={() => toggle(post)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary">{post.published === false ? <><Eye size={13} />Publish</> : <><EyeOff size={13} />Hide</>}</button>
                <button type="button" onClick={() => remove(post)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#b13d32] ring-1 ring-pg-primary/10 hover:ring-[#b13d32]"><Trash2 size={13} />Delete</button>
              </div>
            </div>
          </article>)}
        </div>}
    </section>
  </div>;
}
