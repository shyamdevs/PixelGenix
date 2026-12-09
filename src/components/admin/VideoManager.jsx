"use client";
import { useState } from "react";
import { FolderPlus, Pencil, Trash2, Video, X } from "lucide-react";
import VideoMenuRows from "./VideoMenuRows";
import MediaField from "./MediaField";
import SoundField from "./SoundField";
import { uid } from "./pageBuilder";
import { DEFAULT_VIDEO_SETTINGS, videosOf } from "../public/videoConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const listOf = text => String(text || "").split(/[\n,]/).map(part => part.trim()).filter(Boolean);
const blank = menuId => ({ id: "", menuId: menuId || "", title: "", description: "", tagsText: "", video: { kind: "video", source: "url", url: "" }, poster: { kind: "image", source: "url", url: "" } });

/** Admin form for the Videos page (replaces the classic form builder on that page), same flow as the Template page:
 *  1) add / rename / reorder / delete the menus shown in the glass sidebar,
 *  2) add the videos that belong to each sidebar menu. */
export default function VideoManager({ menus = [], videos = [], settings = {}, token, onChange }) {
  const [menuName, setMenuName] = useState("");
  const [draft, setDraft] = useState(() => blank(menus[0]?.id));
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const shown = filter === "all" ? videos : videosOf(videos, filter);
  const labelOf = id => menus.find(menu => menu.id === id)?.label || "—";
  const chip = active => `rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${active ? "border-pg-primary bg-pg-primary text-white" : "border-pg-primary/15 bg-white text-pg-ink hover:border-pg-secondary"}`;
  const say = text => { setNotice(text); setError(""); };

  const addMenu = event => {
    event.preventDefault();
    const label = menuName.trim();
    if (!label) { setError("Please type a name for the sidebar menu."); return; }
    if (menus.some(menu => menu.label.toLowerCase() === label.toLowerCase())) { setError("A sidebar menu with this name already exists."); return; }
    const menu = { id: uid(), label };
    onChange({ videoMenus: [...menus, menu] });
    setMenuName("");
    if (!draft.menuId) setDraft(current => ({ ...current, menuId: menu.id }));
    say(`“${label}” added to the sidebar. Click “Save page” to publish.`);
  };
  const removeMenu = menu => {
    const count = videosOf(videos, menu.id).length;
    if (!window.confirm(`Delete the “${menu.label}” sidebar menu${count ? ` and its ${count} video${count === 1 ? "" : "s"}` : ""}?`)) return;
    onChange({ videoMenus: menus.filter(item => item.id !== menu.id), videos: videos.filter(item => item.menuId !== menu.id) });
    if (filter === menu.id) setFilter("all");
    if (draft.menuId === menu.id) setDraft(blank(menus.find(item => item.id !== menu.id)?.id));
    say("Sidebar menu removed. Click “Save page” to publish.");
  };

  const submit = event => {
    event.preventDefault();
    if (!draft.menuId) { setError("Choose which sidebar menu this video belongs to (add a menu first if there is none)."); return; }
    if (!draft.title.trim()) { setError("Please enter a video title."); return; }
    if (!draft.video?.url) { setError("Please add the video (upload an MP4 / WebM, or paste a link - YouTube and Vimeo links work too)."); return; }
    const { tagsText, ...rest } = draft;
    const item = { ...rest, id: draft.id || uid(), title: draft.title.trim(), description: draft.description.trim(), tags: listOf(tagsText).slice(0, 8), video: { ...draft.video, kind: "video" }, poster: { ...draft.poster, kind: "image" } };
    onChange({ videos: editing ? videos.map(existing => (existing.id === item.id ? item : existing)) : [item, ...videos] });
    setDraft(blank(draft.menuId)); setError("");
    say(editing ? "Video updated. Click “Save page” to publish." : `Video added to “${labelOf(item.menuId)}”. Click “Save page” to publish.`);
  };
  const edit = item => { setDraft({ ...blank(), ...item, tagsText: (item.tags || []).join(", ") }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const removeVideo = item => {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    onChange({ videos: videos.filter(existing => existing.id !== item.id) });
    if (draft.id === item.id) setDraft(blank(item.menuId));
    say("Video removed. Click “Save page” to publish.");
  };

  return <div className="space-y-6">
    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">PAGE HEADING, PARAGRAPH &amp; SOUND</p>
      <p className="mt-1 text-[11px] text-pg-muted">Shown at the top of the Videos page. Leave a field empty to use the default text.</p>
      <div className="mt-4 grid gap-4">
        <label className="block text-[11px] font-semibold text-pg-ink">Heading
          <input value={settings.heroTitle || ""} maxLength={120} onChange={event => onChange({ videoSettings: { ...settings, heroTitle: event.target.value } })} placeholder={DEFAULT_VIDEO_SETTINGS.heroTitle} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Paragraph
          <textarea value={settings.heroText || ""} rows={3} maxLength={600} onChange={event => onChange({ videoSettings: { ...settings, heroText: event.target.value } })} placeholder={DEFAULT_VIDEO_SETTINGS.heroText} className={field} /></label>
        <MediaField label="Round logo at the top of the sidebar (empty = Pixelgenix logo)" imageOnly media={settings.logo || { kind: "image", source: "url", url: "" }} token={token} onChange={media => onChange({ videoSettings: { ...settings, logo: { ...media, kind: "image" } } })} />
        <SoundField settings={settings} token={token} onChange={next => onChange({ videoSettings: next })} />
      </div>
    </section>

    <form onSubmit={addMenu} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">ADD SIDEBAR MENU</p>
      <p className="mt-1 text-[11px] text-pg-muted">Each menu appears in the glass sidebar on the left of this page. Click a menu's icon to change it or upload your own. The page shows the first 4 videos of every menu; clicking a menu shows all of its videos.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-[220px] flex-1 text-[11px] font-semibold text-pg-ink">Menu name
          <input value={menuName} maxLength={80} onChange={event => setMenuName(event.target.value)} placeholder="e.g. Tutorials" className={field} /></label>
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><FolderPlus size={16} />Add menu</button>
      </div>
      {menus.length > 0 && <VideoMenuRows menus={menus} videos={videos} token={token} onChange={next => onChange({ videoMenus: next })} onRemove={removeMenu} />}
    </form>

    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT VIDEO" : "ADD VIDEO"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Pick the sidebar menu it belongs to, then add the video and its details.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank(draft.menuId)); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <MediaField label="Video (upload MP4 / WebM or paste a link)" media={{ ...draft.video, kind: "video" }} token={token} onChange={media => setDraft(current => ({ ...current, video: { ...media, kind: "video" } }))} />
          <MediaField label="Thumbnail image (optional - the video's first frame is used if empty)" imageOnly media={draft.poster} token={token} onChange={media => setDraft(current => ({ ...current, poster: { ...media, kind: "image" } }))} />
        </div>
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Sidebar menu
            <select value={draft.menuId} onChange={event => setDraft({ ...draft, menuId: event.target.value })} className={field}>
              <option value="">{menus.length ? "Choose a menu…" : "Add a sidebar menu first"}</option>
              {menus.map(menu => <option key={menu.id} value={menu.id}>{menu.label}</option>)}
            </select></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Video title
            <input value={draft.title} maxLength={140} onChange={event => setDraft({ ...draft, title: event.target.value })} placeholder="e.g. How we built our brand" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Tags (comma separated)
            <input value={draft.tagsText} onChange={event => setDraft({ ...draft, tagsText: event.target.value })} placeholder="Branding, Behind the scenes" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Details
            <textarea value={draft.description} maxLength={1500} rows={5} onChange={event => setDraft({ ...draft, description: event.target.value })} placeholder="Shown under the video." className={field} /></label>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><Video size={16} />{editing ? "Update video" : "Add video"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">VIDEOS · {videos.length}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} className={chip(filter === "all")}>All ({videos.length})</button>
        {menus.map(menu => <button key={menu.id} type="button" onClick={() => setFilter(menu.id)} className={chip(filter === menu.id)}>{menu.label} ({videosOf(videos, menu.id).length})</button>)}
      </div>
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No videos here yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(item => <article key={item.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="aspect-video bg-pg-night">{item.poster?.url ? <img src={item.poster.url} alt={item.title} loading="lazy" className="h-full w-full object-cover" /> : /^https?:\/\/(www\.)?(youtube|youtu|vimeo)/i.test(item.video?.url || "") ? <div className="grid h-full place-items-center text-[11px] text-white/60">Embedded video</div> : <video src={`${item.video?.url}#t=0.5`} preload="metadata" muted playsInline className="h-full w-full object-cover" />}</div>
            <div className="p-3.5">
              <span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{labelOf(item.menuId)}</span>
              <h4 className="mt-1 line-clamp-1 text-sm font-extrabold text-pg-primary">{item.title}</h4>
              {item.description && <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-pg-muted">{item.description}</p>}
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => edit(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary"><Pencil size={13} />Edit</button>
                <button type="button" onClick={() => removeVideo(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#b13d32] ring-1 ring-pg-primary/10 hover:ring-[#b13d32]"><Trash2 size={13} />Delete</button>
              </div>
            </div>
          </article>)}
        </div>}
    </section>
  </div>;
}
