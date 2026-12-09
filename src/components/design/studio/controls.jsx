"use client";
export const inputCls = "mt-1 w-full rounded-lg border border-pg-primary/15 bg-white px-2.5 py-2 text-[11px] text-pg-primary outline-none focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const caption = "block text-[10px] font-semibold text-pg-muted";
const pair = option => (Array.isArray(option) ? option : [option, option]);

export const TextField = ({ label, value, onChange, placeholder }) => <label className={caption}>{label}<input value={value ?? ""} placeholder={placeholder} onChange={e => onChange(e.target.value)} className={inputCls} /></label>;
export const TextArea = ({ label, value, onChange, rows = 4 }) => <label className={caption}>{label}<textarea rows={rows} value={value ?? ""} onChange={e => onChange(e.target.value)} className={`${inputCls} resize-y leading-5`} /></label>;
export const Select = ({ label, value, onChange, options }) => <label className={caption}>{label}<select value={value} onChange={e => onChange(e.target.value)} className={inputCls}>{options.map(o => <option key={pair(o)[0]} value={pair(o)[0]}>{pair(o)[1]}</option>)}</select></label>;
export const Check = ({ label, value, onChange }) => <label className="flex items-center gap-2 text-[10px] font-semibold text-pg-muted"><input type="checkbox" checked={Boolean(value)} onChange={e => onChange(e.target.checked)} />{label}</label>;

export function Range({ label, value, min, max, step = 1, onChange, unit = "" }) {
  return <label className={caption}><span className="flex justify-between"><span>{label}</span><span className="font-mono text-pg-secondary-ink">{value}{unit}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="mt-1.5 w-full accent-pg-primary-dark" /></label>;
}

export function Seg({ label, value, onChange, options }) {
  return <div><span className={caption}>{label}</span>
    <div className="mt-1 flex rounded-lg bg-pg-bg p-1">{options.map(o => <button key={pair(o)[0]} type="button" onClick={() => onChange(pair(o)[0])} className={`flex-1 rounded-md px-2 py-1.5 text-[10px] font-bold transition ${String(value) === String(pair(o)[0]) ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted"}`}>{pair(o)[1]}</button>)}</div></div>;
}

export function ColorField({ label, value, onChange, empty = "Theme color", clear = "Reset to theme" }) {
  return <div><span className={caption}>{label}</span><div className="mt-1 flex items-center gap-2">
    <input type="color" value={value || "#0b3d91"} onChange={e => onChange(e.target.value)} className={`h-9 w-12 cursor-pointer rounded-lg border border-pg-primary/15 bg-white p-1 ${value ? "" : "opacity-40"}`} />
    <button type="button" onClick={() => onChange("")} className="rounded-lg border border-pg-primary/15 px-3 py-2 text-[10px] font-bold text-pg-muted hover:bg-pg-bg-soft">{value ? clear : empty}</button></div></div>;
}

export const Tabs = ({ tabs, value, onChange }) => <div className="flex border-b border-pg-primary/10">{tabs.map(([id, label]) => <button key={id} onClick={() => onChange(id)} className={`flex-1 px-2 py-3 text-[10px] font-bold uppercase tracking-wider transition ${value === id ? "border-b-2 border-pg-secondary text-pg-secondary-ink" : "text-pg-muted hover:text-pg-primary"}`}>{label}</button>)}</div>;
