"use client";
import { useState } from "react";
import ProjectGalleryFields from "./ProjectGalleryFields";
import MediaField from "./MediaField";
import { WEB_TYPES, featuredTypeOf } from "../public/webdev/webProjectsConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const Text = ({ label, value, onChange, max = 120, placeholder, wide }) => <label className={`block text-[11px] font-semibold text-pg-ink ${wide ? "sm:col-span-2" : ""}`}>{label}<input maxLength={max} value={value || ""} placeholder={placeholder} onChange={event => onChange(event.target.value)} className={field} /></label>;

/** Add / edit form of ONE featured project. Nothing is stored until "Add project" / "Update project" is pressed (same flow as the Videos page). */
export default function FeaturedProjectForm({ initial, token, onSubmit, onCancel }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState({});
  const uploading = busy.image || busy.video || adding;
  const [error, setError] = useState("");
  const set = change => { setDraft(current => ({ ...current, ...change })); setError(""); };
  const submit = () => {
    if (!draft.title.trim()) return setError("Please write the project title.");
    if (!draft.image?.url) return setError("Please upload a screenshot (or paste its URL) - without a picture the project cannot be shown.");
    if (draft.video?.url && !/^(https?:\/\/|\/uploads\/)/i.test(draft.video.url.trim())) return setError("Use a direct video URL or upload a file.");
    onSubmit({ ...draft, type: featuredTypeOf(draft), title: draft.title.trim() });
  };
  return <div className="rounded-2xl border border-pg-secondary/40 bg-pg-bg-soft p-4 sm:p-5">
    <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{initial.title ? "EDIT PROJECT" : "NEW PROJECT"}</p>
    <p className="mt-3 text-[11px] font-semibold text-pg-ink">Website type (the project also appears in this section, with a "Featured" label)</p>
    <div className="mt-1.5 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Website type">
      {WEB_TYPES.map(t => <button key={t.id} type="button" role="radio" aria-checked={featuredTypeOf(draft) === t.id} onClick={() => set({ type: t.id })}
        className={`rounded-xl border px-3 py-3 text-xs font-bold transition ${featuredTypeOf(draft) === t.id ? "border-pg-primary bg-pg-primary text-white" : "border-pg-primary/15 bg-white text-pg-primary hover:bg-pg-bg"}`}>{t.label}</button>)}
    </div>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <Text label="Title" value={draft.title} onChange={title => set({ title })} />
      <Text label="Category (e.g. E-commerce)" value={draft.category} max={80} onChange={category => set({ category })} />
      <label className="sm:col-span-2 text-[11px] font-semibold text-pg-ink">Short description ({draft.summary?.length || 0}/200)
        <textarea rows={3} className={field} placeholder="What did you build for this project?" maxLength={200} value={draft.summary || ""} onChange={e=>set({summary:e.target.value})}/>
      </label>
      <Text label="Live website link (optional, https://...)" value={draft.liveUrl} max={1000} wide onChange={liveUrl => set({ liveUrl })} />
    </div>
    <ProjectGalleryFields draft={draft} set={set} token={token} busy={adding} onBusy={setAdding}/>
    <div className="mt-3"><MediaField label="Project screenshot (landscape, about 16:10)" imageOnly onBusy={image=>setBusy(prev=>({...prev,image}))} media={draft.image || {}} token={token} onChange={image => set({ image: { ...image, kind: "image" } })} /></div>
    <div className="mt-3">
      <MediaField label="Hover video (optional, direct MP4 or WebM)" videoOnly media={draft.video || {}} token={token}
       onBusy={video=>setBusy(prev=>({...prev,video}))}
       onChange={video=>set({video:{...video,kind:"video"}})} />
      {draft.video?.url && <button type="button" disabled={uploading} className="mt-2 text-xs text-red-700" onClick={()=>set({video:{kind:"video",source:"url",url:""}})}>Remove video</button>}
      <p className="mt-2 text-xs text-pg-muted">The screenshot stays on the ribbon and sphere. The video plays silently on hover.</p>
    </div>
    {error && <p role="alert" className="mt-3 text-[11px] font-semibold text-red-600">{error}</p>}
    <div className="mt-4 flex gap-2">
      <button type="button" disabled={uploading} onClick={submit} className="rounded-xl bg-pg-primary px-5 py-2.5 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark">{initial.title ? "Update project" : "Add project"}</button>
      <button type="button" onClick={onCancel} className="rounded-xl border border-pg-primary/15 bg-white px-5 py-2.5 text-[11px] font-bold text-pg-primary transition hover:bg-pg-bg">Cancel</button>
    </div>
  </div>;
}

