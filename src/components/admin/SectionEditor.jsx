"use client";
import BuilderFieldEditor from "./BuilderFieldEditor";
import SectionCardsEditor from "./SectionCardsEditor";
const input = "mt-1 w-full rounded-lg border border-pg-primary/15 bg-white px-3 py-2.5 text-xs text-pg-primary outline-none focus:border-pg-secondary";
export default function SectionEditor({ section, onChange, token }) {
  const set = patch => onChange({ ...section, ...patch });
  return <div className="space-y-4 animate-[adminContentIn_.45s_ease-out_both] motion-reduce:animate-none">
    <section className="rounded-xl border border-pg-primary/10 bg-white p-4"><p className="font-mono text-[9px] font-bold tracking-wider text-pg-secondary-ink">SECTION SETTINGS</p><label className="mt-3 block text-[10px] font-semibold text-pg-muted">Section name<input value={section.name} onChange={event => set({ name: event.target.value })} className={input} /></label>
      <div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-semibold text-pg-muted">Media width<input value={section.mediaWidth} onChange={event => set({ mediaWidth: event.target.value })} placeholder="100% / 640px" className={input} /></label><label className="text-[10px] font-semibold text-pg-muted">Media height<input value={section.mediaHeight} onChange={event => set({ mediaHeight: event.target.value })} placeholder="auto / 520px" className={input} /></label></div>
      <label className="mt-3 block text-[10px] font-semibold text-pg-muted">Image/video object fit<select value={section.objectFit} onChange={event => set({ objectFit: event.target.value })} className={input}><option value="cover">Cover</option><option value="contain">Contain</option><option value="fill">Fill</option></select></label>
      {section.type === "cards" && <div className="mt-4 grid gap-3 sm:grid-cols-3">{[["columnsDesktop", "Desktop columns", 4], ["columnsTablet", "Tablet columns", 3], ["columnsMobile", "Mobile columns", 2]].map(([key, label, max]) => <label key={key} className="text-[10px] font-semibold text-pg-muted">{label}<select value={section[key]} onChange={event => set({ [key]: Number(event.target.value) })} className={input}>{Array.from({ length: max }, (_, i) => i + 1).map(number => <option key={number} value={number}>{number} per row</option>)}</select></label>)}</div>}
      <label className="mt-3 flex items-center gap-2 text-[10px] font-semibold text-pg-muted"><input type="checkbox" checked={section.enabled !== false} onChange={event => set({ enabled: event.target.checked })} />Show this section on website</label>
    </section>
    <BuilderFieldEditor title="Section form fields" fields={section.fields || []} token={token} onChange={fields => set({ fields })} />
    {section.type === "cards" && <><BuilderFieldEditor title="Card form fields" fields={section.cardFields || []} token={token} onChange={cardFields => set({ cardFields })} /><SectionCardsEditor section={section} token={token} onChange={set} /></>}
  </div>;
}
