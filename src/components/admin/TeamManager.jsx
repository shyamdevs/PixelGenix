"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2, UserPlus, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const blank = () => ({ id: "", name: "", role: "", bio: "", photo: { kind: "image", source: "url", url: "" } });
const smallBtn = "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold ring-1 ring-pg-primary/10 disabled:opacity-40";

/** Admin "Team members" form for the About page. The order here is the order of the sliding cards on the public page. */
export default function TeamManager({ items = [], token, onChange }) {
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);

  const submit = event => {
    event.preventDefault();
    if (!draft.name.trim()) { setError("Please enter the person's name."); return; }
    const member = { ...draft, id: draft.id || uid(), name: draft.name.trim(), role: draft.role.trim(), bio: draft.bio.trim(), photo: { ...draft.photo, kind: "image" } };
    onChange(editing ? items.map(item => (item.id === member.id ? member : item)) : [...items, member]);
    setDraft(blank()); setError("");
    setNotice(editing ? "Member updated. Click “Save page” to publish." : "Member added at the end of the team. Click “Save page” to publish.");
  };
  const edit = member => { setDraft({ ...blank(), ...member }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const remove = member => {
    if (!window.confirm(`Remove “${member.name}” from the team?`)) return;
    onChange(items.filter(item => item.id !== member.id));
    if (draft.id === member.id) setDraft(blank());
    setNotice("Member removed. Click “Save page” to publish.");
  };
  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
    setNotice("Order changed. Click “Save page” to publish.");
  };

  return <div className="space-y-6">
    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT TEAM MEMBER" : "ADD TEAM MEMBER"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Shown on the public About page under “Our team” as one card whose photo slides by itself, in this order: logo, name, role, photo and description. A click on the photo opens the member with the big photo.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <MediaField label="Photo (portrait works best)" media={draft.photo} token={token} onChange={media => setDraft(current => ({ ...current, photo: { ...media, kind: "image" } }))} />
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Name<input value={draft.name} maxLength={100} onChange={event => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Aman Sharma" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Role<input value={draft.role} maxLength={100} onChange={event => setDraft({ ...draft, role: event.target.value })} placeholder="e.g. Founder & CEO" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Description (short bio)<textarea value={draft.bio} maxLength={300} rows={4} onChange={event => setDraft({ ...draft, bio: event.target.value })} placeholder="Two or three lines about this person. Shown under the photo on the team card and when the member is opened." className={field} /><span className="mt-1 block text-right text-[10px] font-normal text-pg-muted">{draft.bio.length}/300</span></label>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><UserPlus size={16} />{editing ? "Update member" : "Add to team"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">TEAM MEMBERS · {items.length}</p>
      {items.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No team members yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((member, index) => <article key={member.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
            <div className="aspect-[4/3] bg-pg-night">{member.photo?.url ? <img src={member.photo.url} alt={member.name} loading="lazy" className="h-full w-full object-contain" /> : <span className="grid h-full place-items-center text-xs text-white/60">No photo</span>}</div>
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