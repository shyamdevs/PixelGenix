"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, ImageIcon, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { DEFAULT_MENU_ICONS, VIDEO_ICONS, VIDEO_ICON_KEYS, menuIconOf } from "../public/videoIcons";
import { videosOf } from "../public/videoConfig";

const NO_IMAGE = { kind: "image", source: "url", url: "" };
/** Key of the icon a menu really shows: the one picked, else the default that rotates with its position (same rule as the page). */
const shownKey = (menu, index) => menu.icon || DEFAULT_MENU_ICONS[(index + 1) % DEFAULT_MENU_ICONS.length];

/** Icon of one sidebar menu as it will look on the page: the uploaded image, else the picked / default icon. */
function Glyph({ menu, index }) {
  const Icon = menuIconOf(menu, index + 1);
  return menu.iconImage?.url ? <img src={menu.iconImage.url} alt="" className="h-5 w-5 rounded object-contain" /> : <Icon size={16} />;
}

/** Icon chooser for ONE menu, shown full width under the list (so no row grows and the two columns stay level):
 *  pick a ready-made icon, or upload / link an image of your own (an image wins over the icon). */
function IconPanel({ menu, active, token, onPatch, onClose }) {
  const hasImage = Boolean(menu.iconImage?.url);
  const tile = on => `grid h-10 w-10 place-items-center rounded-xl border transition ${on ? "border-pg-accent bg-pg-accent/10 text-pg-accent shadow-[0_0_0_3px_rgba(255,100,40,.15)]" : "border-pg-primary/10 bg-white text-pg-primary hover:border-pg-secondary"}`;
  return <div className="mt-4 rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <p className="text-[11px] font-bold text-pg-ink">Icon for “{menu.label || "this menu"}”</p>
      <button type="button" onClick={onClose} aria-label="Close icon options" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary"><X size={14} /></button>
    </div>
    <div className="mt-4 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
      <div>
        <p className="text-[10px] font-semibold text-pg-muted">Pick an icon</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {VIDEO_ICON_KEYS.map(key => { const Icon = VIDEO_ICONS[key]; const on = !hasImage && active === key; return <button key={key} type="button" title={key} aria-label={key} aria-pressed={on} onClick={() => onPatch({ icon: key, iconImage: NO_IMAGE })} className={tile(on)}><Icon size={17} /></button>; })}
        </div>
      </div>
      <MediaField label="…or use your own image (square PNG, JPG or WebP works best)" imageOnly media={menu.iconImage || NO_IMAGE} token={token} onChange={media => onPatch({ iconImage: { ...media, kind: "image" } })} />
    </div>
    <button type="button" onClick={() => onPatch({ icon: "", iconImage: NO_IMAGE })} className="mt-4 text-[11px] font-bold text-pg-secondary-ink hover:text-pg-accent">Use the default icon</button>
  </div>;
}

/** The list of sidebar menus: rename, change icon, reorder, delete. */
export default function VideoMenuRows({ menus, videos, token, onChange, onRemove }) {
  const [openId, setOpenId] = useState("");
  const patch = (id, change) => onChange(menus.map(menu => (menu.id === id ? { ...menu, ...change } : menu)));
  const move = (index, step) => {
    const next = [...menus]; const target = index + step;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const toggle = id => setOpenId(current => (current === id ? "" : id));
  const openIndex = menus.findIndex(menu => menu.id === openId);
  const btn = "grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary disabled:opacity-30";
  return <div>
    <ul className="mt-5 grid items-start gap-2 sm:grid-cols-2">
      {menus.map((menu, index) => <li key={menu.id} className={`flex items-center gap-2 rounded-xl border bg-pg-bg-soft p-2 transition ${openId === menu.id ? "border-pg-accent/60 ring-2 ring-pg-accent/15" : "border-pg-primary/10"}`}>
        <button type="button" onClick={() => toggle(menu.id)} aria-expanded={openId === menu.id} aria-label={`Change icon of ${menu.label}`} title="Change icon" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pg-primary text-white transition hover:bg-pg-accent"><Glyph menu={menu} index={index} /></button>
        <input value={menu.label} maxLength={80} onChange={event => patch(menu.id, { label: event.target.value })} aria-label="Menu name" className="min-w-0 flex-1 rounded-lg border border-transparent bg-white px-3 py-2 text-xs font-semibold text-pg-primary outline-none focus:border-pg-secondary" />
        <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-pg-muted">{videosOf(videos, menu.id).length}</span>
        <button type="button" onClick={() => toggle(menu.id)} aria-label="Icon options" className={btn}><ImageIcon size={14} /></button>
        <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className={btn}><ArrowUp size={14} /></button>
        <button type="button" onClick={() => move(index, 1)} disabled={index === menus.length - 1} aria-label="Move down" className={btn}><ArrowDown size={14} /></button>
        <button type="button" onClick={() => onRemove(menu)} aria-label="Delete menu" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#b13d32]"><Trash2 size={14} /></button>
      </li>)}
    </ul>
    {openIndex >= 0 && <IconPanel key={openId} menu={menus[openIndex]} active={shownKey(menus[openIndex], openIndex)} token={token} onPatch={change => patch(openId, change)} onClose={() => setOpenId("")} />}
  </div>;
}