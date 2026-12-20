"use client";
import { DEFAULT_FEATURED } from "../public/webdev/featuredConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const FIELDS = [
  ["line1", "Headline - line 1", 60], ["line2", "Headline - line 2 (last word is highlighted)", 60], ["intro", "Small text under the headline", 240],
  ["gridLabel", "Grid title", 60], ["ctaText", "Button text", 30], ["ctaLink", "Button link (e.g. /web-projects/all)", 300],
  ["nightText", "Night section text (first line is highlighted)", 400], ["nightNote", "Night section small note", 200],
];
/** Texts of the Web Development scroll showcase. Empty field = the default text (shown as placeholder). */
export default function FeaturedSettingsForm({ settings = {}, onChange }) {
  return <div className="space-y-4">
    <label className="flex items-center gap-2 text-[11px] font-bold text-pg-ink"><input type="checkbox" checked={settings.enabled !== false} onChange={event => onChange({ ...settings, enabled: event.target.checked })} />Show this section on the page</label>
    <div className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map(([key, label, max]) => <label key={key} className={`block text-[11px] font-semibold text-pg-ink ${key === "nightText" || key === "intro" ? "sm:col-span-2" : ""}`}>{label}
        {key === "nightText" || key === "intro"
          ? <textarea rows={2} maxLength={max} value={settings[key] || ""} placeholder={DEFAULT_FEATURED[key]} onChange={event => onChange({ ...settings, [key]: event.target.value })} className={field} />
          : <input maxLength={max} value={settings[key] || ""} placeholder={DEFAULT_FEATURED[key]} onChange={event => onChange({ ...settings, [key]: event.target.value })} className={field} />}</label>)}
    </div>
  </div>;
}
