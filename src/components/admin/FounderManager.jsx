"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2, UserPlus, X } from "lucide-react";
import MediaField from "./MediaField";
import AboutFounder from "../public/about/AboutFounder";
import { uid } from "./pageBuilder";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const emptyMedia = () => ({ kind: "image", source: "url", url: "" });
const blank = () => ({ id: "", label: "", name: "", role: "", bio: "", backText: "", backTextColor: "#ffffff", backTextOpacity: 95, overlay: 35, cutout: true, bgImage: emptyMedia(), personImage: emptyMedia(), buttonLabel: "", buttonHref: "" });
const smallBtn = "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold ring-1 ring-pg-primary/10 disabled:opacity-40";

/**
 * Admin "Founders" tab for the About page. Add as many founders as you like; each one has its own background picture, big word,
 * picture, name, role, description and button. The order here is the order of the slider on the public page.
 * Changes are kept in the page: click "Save page" (top right) to publish them.
 */
export default function FounderManager({ founders = [], legacy, settings = {}, token, onChange }) {
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  // A founder saved by the older single-founder form shows up here as the first founder.
  const items = founders.length ? founders : legacy?.name ? [{ ...blank(), ...legacy, id: legacy.id || uid() }] : [];
  const shown = { heading: settings.heading || legacy?.heading || "", title: settings.title || legacy?.title || "", autoplay: settings.autoplay ?? 6 };

  // Always sends the whole picture of the tab; "founder: {}" retires the older single founder once the list takes over.
  const save = (nextItems, nextSettings = shown) => onChange({ founders: nextItems, founderSettings: nextSettings, founder: {} });
  const setting = patch => save(items, { ...shown, ...patch });
  const put = patch => setDraft(current => ({ ...current, ...patch }));

  const submit = event => {
    event.preventDefault();
    if (!draft.name.trim()) { setError("Please enter the founder's name."); return; }
    const member = { ...draft, id: draft.id || uid(), name: draft.name.trim(), role: draft.role.trim(), bio: draft.bio.trim() };
    save(editing ? items.map(item => (item.id === member.id ? member : item)) : [...items, member]);
    setDraft(blank()); setError("");
    setNotice(editing ? "Founder updated. Click “Save page” to publish." : "Founder added at the end. Click “Save page” to publish.");
  };
  const edit = member => { setDraft({ ...blank(), ...member }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const remove = member => {
    if (!window.confirm(`Remove “${member.name}”?`)) return;
    save(items.filter(item => item.id !== member.id));
    if (draft.id === member.id) setDraft(blank());
    setNotice("Founder removed. Click “Save page” to publish.");
  };
  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    save(next);
    setNotice("Order changed. Click “Save page” to publish.");
  };

  const text = (key, label, props = {}) => <label className="block text-[11px] font-semibold text-pg-ink">{label}
    <input value={draft[key] ?? ""} onChange={event => put({ [key]: event.target.value })} className={field} {...props} /></label>;
  const num = (key, label, min, max) => <label className="block text-[11px] font-semibold text-pg-ink">{label}
    <input type="number" min={min} max={max} value={draft[key] ?? ""} onChange={event => put({ [key]: event.target.value === "" ? "" : Number(event.target.value) })} className={field} /></label>;
  const bio = draft.bio || "";

  return <div className="space-y-6">
    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">SECTION SETTINGS</p>
      <p className="mt-1 text-[11px] text-pg-muted">The heading above the founders (like “OUR TEAM”), and how fast the slider moves when there is more than one founder.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <label className="block text-[11px] font-semibold text-pg-ink">Small label above the section<input value={shown.heading} maxLength={60} placeholder="OUR FOUNDER" onChange={event => setting({ heading: event.target.value })} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Title under it<input value={shown.title} maxLength={120} placeholder="The person behind the vision" onChange={event => setting({ title: event.target.value })} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Seconds between founders (0 = no automatic slide)<input type="number" min={0} max={30} value={shown.autoplay} onChange={event => setting({ autoplay: event.target.value === "" ? "" : Number(event.target.value) })} className={field} /></label>
      </div>
    </section>

    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT FOUNDER" : "ADD FOUNDER"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Each founder is one slide: background picture, a big word behind the founder’s picture, then name, role, description and a button.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <MediaField label="Background picture" media={draft.bgImage || emptyMedia()} token={token} onChange={media => put({ bgImage: { ...media, kind: "image" } })} />
          {num("overlay", "Dark overlay on the background (0–90)", 0, 90)}
        </div>
        <div className="space-y-4">
          <MediaField label="Founder picture (PNG with transparent background looks best)" media={draft.personImage || emptyMedia()} token={token} onChange={media => put({ personImage: { ...media, kind: "image" } })} />
          <label className="flex items-start gap-2 text-[11px] font-semibold text-pg-ink"><input type="checkbox" checked={draft.cutout !== false} onChange={event => put({ cutout: event.target.checked })} className="mt-0.5" />
            <span>Remove the white background of this picture automatically<span className="mt-0.5 block font-normal text-pg-muted">Needed when the picture has a white box around the person. Untick it if you upload a transparent PNG already.</span></span></label>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {text("name", "Founder name", { maxLength: 100, placeholder: "e.g. Aman Sharma" })}
        {text("role", "Role", { maxLength: 100, placeholder: "e.g. CEO" })}
        {text("label", "Small label above the name", { maxLength: 60, placeholder: "FOUNDER" })}
        {text("backText", "Big word behind the picture", { maxLength: 40, placeholder: "FOUNDER" })}
        <label className="block text-[11px] font-semibold text-pg-ink">Colour of the big word
          <span className="mt-1.5 flex items-center gap-3"><input type="color" value={/^#[0-9a-f]{6}$/i.test(draft.backTextColor || "") ? draft.backTextColor : "#ffffff"} onChange={event => put({ backTextColor: event.target.value })} className="h-11 w-16 cursor-pointer rounded-lg border border-pg-primary/15 bg-white p-1" />
            <span className="font-mono text-[11px] text-pg-muted">{draft.backTextColor || "#ffffff"}</span></span></label>
        {num("backTextOpacity", "Visibility of the big word (10–100)", 10, 100)}
      </div>

      <label className="mt-4 block text-[11px] font-semibold text-pg-ink">Short description
        <textarea value={bio} maxLength={500} rows={4} onChange={event => put({ bio: event.target.value })} placeholder="Two or three lines about the founder." className={field} />
        <span className="mt-1 block text-right text-[10px] font-normal text-pg-muted">{bio.length}/500</span></label>

      <div className="mt-2 grid gap-4 lg:grid-cols-2">
        {text("buttonLabel", "Button text (empty = no button)", { maxLength: 40, placeholder: "e.g. Read our story" })}
        {text("buttonHref", "Button link", { maxLength: 1000, placeholder: "/menu/contact-us or https://…" })}
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><UserPlus size={16} />{editing ? "Update founder" : "Add founder"}</button>
    </form>

    {draft.name.trim() && <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">LIVE PREVIEW OF THIS FOUNDER</p>
      <div className="mt-4 overflow-hidden rounded-2xl"><AboutFounder founders={[draft]} bare editing /></div>
    </section>}

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">FOUNDERS · {items.length}</p>
      {items.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No founders yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((member, index) => <article key={member.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="relative aspect-[4/3] overflow-hidden bg-pg-night">
              {member.bgImage?.url && <img src={member.bgImage.url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
              {member.personImage?.url ? <img src={member.personImage.url} alt={member.name} loading="lazy" className="relative h-full w-full object-contain object-bottom" /> : <span className="relative grid h-full place-items-center text-xs text-white/60">No picture</span>}
            </div>
            <div className="p-3.5">
              <h4 className="line-clamp-1 text-sm font-extrabold text-pg-primary">{member.name}</h4>
              {member.role && <p className="mt-0.5 line-clamp-1 text-[11px] text-pg-muted">{member.role}</p>}
              {member.bio && <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-pg-ink/70">{member.bio}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move earlier" className={`${smallBtn} text-pg-primary`}><ArrowUp size={13} /></button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move later" className={`${smallBtn} text-pg-primary`}><ArrowDown size={13} /></button>
                <button type="button" onClick={() => edit(member)} className={`${smallBtn} text-pg-primary`}><Pencil size={13} />Edit</button>
                <button type="button" onClick={() => remove(member)} className={`${smallBtn} text-[#b13d32]`}><Trash2 size={13} />Delete</button>
              </div>
            </div>
          </article>)}
        </div>}
    </section>
  </div>;
}
