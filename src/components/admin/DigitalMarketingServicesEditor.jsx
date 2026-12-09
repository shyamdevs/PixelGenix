"use client";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Link2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";
import { SERVICE_ICONS, SERVICE_TONES, serviceIcon } from "../public/services/serviceIcons";
import { defaultServices } from "../public/services/serviceDefaults";

const input = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3 py-2.5 text-xs text-pg-primary outline-none transition focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const label = "block text-[10px] font-semibold text-pg-muted";
const blank = () => ({ id: uid(), title: "", tag: "", description: "", icon: "Sparkles", tone: "cyan", href: "", media: { kind: "image", source: "url", url: "" }, showOnWebsite: true });

// Quick picks for the "Learn more" button. Anything else can be typed: /any-page, #section or a full https:// URL.
const PAGE_LINKS = [
  ["/services/seo", "SEO page"], ["/services/smm", "SMM page"], ["/services/ppc", "PPC / Ads page"], ["/services/smo", "SMO / Local SEO page"],
  ["/menu/digital-market", "Digital Marketing overview page"], ["/", "Home page"],
  ["#growth-diagnostic", "Free growth audit section"], ["#packages", "Packages section"], ["#services", "Services section"],
];

export default function DigitalMarketingServicesEditor({ services = [], managed = false, token, onChange, onSave, saving }) {
  const list = managed ? services : services.length ? services : defaultServices;
  const [draft, setDraft] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [numbers, setNumbers] = useState({});
  const formRef = useRef(null);
  const pendingSave = useRef(false);
  const saveRef = useRef(onSave);
  saveRef.current = onSave;

  // Every change (add / edit / delete / reorder) is written to the page content first and published to the
  // database on the next render, so the list below always shows exactly what is saved.
  useEffect(() => {
    if (!pendingSave.current) return;
    pendingSave.current = false;
    saveRef.current?.();
  }, [services, managed]);

  const commit = (next, publish = true) => {
    pendingSave.current = publish;
    onChange(next.map((item, i) => ({ ...item, order: i + 1 })));
  };
  const set = values => setDraft(old => ({ ...old, ...values }));

  function submit() {
    if (!draft.title.trim()) { setError("Service title is required."); return; }
    const href = (draft.href || "").trim();
    if (href && !/^(https?:\/\/|\/(?!\/)|#)/i.test(href)) { setError("Learn more link must start with https://, / or #."); return; }
    setError("");
    const item = { ...draft, title: draft.title.trim(), href };
    commit(editingId ? list.map(s => s.id === editingId ? item : s) : [...list, item]);
    setDraft(blank()); setEditingId(null);
  }
  function edit(item) {
    setDraft({ ...blank(), ...item, media: { kind: "image", source: "url", url: "", ...(item.media || {}) } });
    setEditingId(item.id); setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function cancelEdit() { setDraft(blank()); setEditingId(null); setError(""); }
  function remove(item) {
    if (!window.confirm(`Delete "${item.title}"? This is published immediately.`)) return;
    if (editingId === item.id) cancelEdit();
    commit(list.filter(s => s.id !== item.id));
  }
  function toggle(item) { commit(list.map(s => s.id === item.id ? { ...s, showOnWebsite: s.showOnWebsite === false } : s)); }
  function renumber(item, index) {
    const raw = numbers[item.id];
    setNumbers(old => { const { [item.id]: _drop, ...rest } = old; return rest; });
    const target = Math.max(1, Math.min(list.length, parseInt(raw, 10) || index + 1)) - 1;
    if (raw === undefined || target === index) return;
    const next = list.slice(); const [moved] = next.splice(index, 1); next.splice(target, 0, moved); commit(next);
  }

  return <div className="space-y-6">
    <div ref={formRef} className="scroll-mt-24 rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editingId ? "EDIT SERVICE" : "ADD A SERVICE"}</p>
          <p className="mt-1 max-w-xl text-[11px] leading-5 text-pg-muted">One form for every service. Click <b>Save service</b> and it is published and appears in the list below. The website shows 4 cards per row.</p>
        </div>
        {editingId && <button type="button" onClick={cancelEdit} className="inline-flex items-center gap-1.5 rounded-xl border border-pg-primary/15 px-3 py-2 text-[11px] font-bold text-pg-primary"><X size={13} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className={label}>Service title *<input value={draft.title} maxLength={140} onChange={e => set({ title: e.target.value })} className={input} /></label>
        <label className={label}>Small tag line<input value={draft.tag} maxLength={80} onChange={e => set({ tag: e.target.value })} className={input} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>Icon<select value={draft.icon} onChange={e => set({ icon: e.target.value })} className={input}>{Object.keys(SERVICE_ICONS).map(n => <option key={n}>{n}</option>)}</select></label>
          <label className={label}>Colour<select value={draft.tone} onChange={e => set({ tone: e.target.value })} className={input}>{SERVICE_TONES.map(n => <option key={n}>{n}</option>)}</select></label>
        </div>
        <label className={label}>Show on website<select value={draft.showOnWebsite === false ? "no" : "yes"} onChange={e => set({ showOnWebsite: e.target.value === "yes" })} className={input}><option value="yes">Yes, show it</option><option value="no">No, keep hidden</option></select></label>
      </div>
      <label className={`${label} mt-3`}>Description<textarea rows={3} value={draft.description} maxLength={600} onChange={e => set({ description: e.target.value })} className={`${input} resize-y leading-6`} /></label>

      <div className="mt-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3 sm:p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-pg-primary"><Link2 size={13} />“Learn more” button link</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_1.4fr]">
          <label className={label}>Pick a PIXELGenix page
            <select value={PAGE_LINKS.some(([v]) => v === draft.href) ? draft.href : ""} onChange={e => e.target.value && set({ href: e.target.value })} className={input}>
              <option value="">Choose a page…</option>
              {PAGE_LINKS.map(([value, name]) => <option key={value} value={value}>{name} ({value})</option>)}
            </select>
          </label>
          <label className={label}>…or type any link<input value={draft.href} placeholder="/services/seo  or  https://pixelgenix.com/…" onChange={e => set({ href: e.target.value })} className={input} /></label>
        </div>
        <p className="mt-2 text-[10px] leading-5 text-pg-muted">Clicking the button on the website opens this link. Leave empty to scroll to the growth audit form.</p>
      </div>

      <div className="mt-3"><MediaField label="Card image or video (optional)" media={draft.media} token={token} onChange={media => set({ media })} /></div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-[#fff0ef] px-3 py-2 text-[11px] text-[#b13d32]">{error}</p>}
      <div className="mt-4 flex justify-end">
        <button type="button" onClick={submit} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-primary px-5 py-2.5 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark disabled:opacity-60">{editingId ? <Save size={14} /> : <Plus size={14} />}{saving ? "Saving…" : editingId ? "Update service" : "Save service"}</button>
      </div>
    </div>

    <div>
      <div className="mb-3 flex items-end justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">SAVED SERVICES · {list.length}</p><p className="mt-1 text-[11px] text-pg-muted">Change the number to move a service to that position on the website.</p></div>
      </div>
      {list.length ? <div className="space-y-2.5">
        {list.map((item, i) => {
          const Icon = serviceIcon(item.icon);
          return <article key={item.id} className={`flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm sm:flex-nowrap sm:p-4 ${editingId === item.id ? "border-pg-secondary ring-4 ring-pg-secondary/10" : "border-pg-primary/10"} ${item.showOnWebsite === false ? "opacity-60" : ""}`}>
            <label className="shrink-0 text-center text-[8px] font-bold uppercase tracking-wider text-pg-muted">No.
              <input type="number" min={1} max={list.length} value={numbers[item.id] ?? i + 1} aria-label={`Position of ${item.title}`}
                onChange={e => setNumbers(old => ({ ...old, [item.id]: e.target.value }))} onBlur={() => renumber(item, i)} onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()}
                className="mt-1 block w-14 rounded-lg border border-pg-primary/15 px-2 py-1.5 text-center text-xs font-bold text-pg-primary outline-none focus:border-pg-secondary" />
            </label>
            <span className={`dm-service-icon dm-tone-${item.tone} grid h-11 w-11 shrink-0 place-items-center rounded-xl`}><Icon size={19} /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-pg-primary">{item.title}{item.showOnWebsite === false && <span className="ml-2 text-[9px] font-semibold text-pg-muted">(hidden)</span>}</p>
              <p className="truncate text-[10px] text-pg-muted">{item.tag || item.description}</p>
              <p className="mt-0.5 truncate font-mono text-[9px] text-pg-secondary-ink">→ {item.href || "growth audit form"}</p>
            </div>
            {item.media?.url && (item.media.kind === "video" ? <video src={item.media.url} muted className="hidden h-12 w-16 shrink-0 rounded-lg object-cover sm:block" /> : <img src={item.media.url} alt="" className="hidden h-12 w-16 shrink-0 rounded-lg object-cover sm:block" />)}
            <div className="flex shrink-0 items-center gap-1.5">
              <button type="button" aria-label="Edit service" title="Edit" onClick={() => edit(item)} className="rounded-lg border border-pg-primary/10 p-2 text-pg-primary hover:border-pg-secondary"><Pencil size={14} /></button>
              <button type="button" aria-label="Show or hide" title={item.showOnWebsite === false ? "Show on website" : "Hide from website"} onClick={() => toggle(item)} className="rounded-lg border border-pg-primary/10 p-2 text-pg-primary">{item.showOnWebsite === false ? <EyeOff size={14} /> : <Eye size={14} />}</button>
              <button type="button" aria-label="Delete service" title="Delete" onClick={() => remove(item)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"><Trash2 size={14} /></button>
            </div>
          </article>;
        })}
      </div> : <div className="rounded-xl border border-dashed border-pg-primary/20 bg-pg-bg-soft px-5 py-10 text-center text-xs text-pg-muted">No services yet. Fill the form above and click Save service.</div>}
    </div>
  </div>;
}