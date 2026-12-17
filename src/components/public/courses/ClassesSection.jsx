"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, Clapperboard, FolderOpen, Gift, Globe, Lock, Menu as MenuIcon, Play, Tag, Type, X } from "lucide-react";
import InletNav from "../projects/InletNav";
import ProjectFolder from "../projects/ProjectFolder";
import FreelancerSearch from "../FreelancerSearch";
import { menuIconOf } from "../videoIcons";
import { classSuggestions, searchClassMenus, searchClasses } from "./classesConfig";

/* "Classes" on the Courses page, built like the Projects page: the "inlet" navbar on the left (menus + search), and on the right
   - "All classes": one folder per menu (its classes peek out of the folder and fan out on hover),
   - a menu: two dropdowns, "Free classes" and "Paid classes", each with the classes of that menu,
   - search: every class that matches (also opens with Ctrl K). Menus and classes come from Admin > Courses page > Classes. */
const CSS = `
.cl-panel{container-type:inline-size}
.cl-grid{display:grid;gap:22px;grid-template-columns:repeat(2,minmax(0,1fr))}
@container (max-width:520px){.cl-grid{grid-template-columns:minmax(0,1fr);gap:16px}}
.cl-cell{animation:cl-in .6s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i,0) * 50ms)}
.cl-card{display:flex;flex-direction:column;height:100%;padding:10px 10px 16px;border-radius:22px;background:#fff;border:1px solid rgb(var(--pg-border-rgb,216 234 247));box-shadow:0 10px 30px rgba(var(--pg-primary-rgb)/.08);transition:box-shadow .35s,border-color .3s,transform .35s}
.cl-cell:hover .cl-card{box-shadow:0 24px 50px rgba(var(--pg-primary-rgb)/.18);border-color:rgba(var(--pg-secondary-rgb)/.7);transform:translateY(-3px)}
.cl-ph{position:relative;aspect-ratio:16/10;overflow:hidden;border-radius:14px;background:linear-gradient(135deg,rgb(var(--pg-primary-rgb)),rgb(var(--pg-secondary-rgb)))}
.cl-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.22,1,.36,1)}
.cl-cell:hover .cl-ph img{transform:scale(1.05)}
.cl-ph b{position:absolute;inset:0;display:grid;place-items:center;font:800 40px/1 var(--font-display,Manrope,sans-serif);color:rgba(255,255,255,.9)}
.cl-chip{position:absolute;left:10px;top:10px;z-index:2;max-width:calc(100% - 90px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.92);font-size:9.5px;font-weight:800;color:rgb(var(--pg-accent-ink-rgb,194 65 12))}
.cl-tag{position:absolute;right:10px;top:10px;z-index:2;padding:5px 10px;border-radius:999px;font-size:10px;font-weight:800;color:#fff;background:#16a34a}
.cl-tag.paid{background:rgb(var(--pg-accent-rgb,255 105 42))}
.cl-body{display:flex;flex:1;flex-direction:column;padding:14px 8px 0}
.cl-meta{font:700 9.5px/1.3 var(--font-mono,"DM Mono",monospace);letter-spacing:.14em;text-transform:uppercase;color:rgb(var(--pg-accent-ink-rgb,194 65 12))}
.cl-name{margin-top:6px;font:800 17px/1.2 var(--font-display,Manrope,sans-serif);letter-spacing:-.02em;color:rgb(var(--pg-primary-rgb))}
.cl-sum{margin-top:10px;font-size:12px;line-height:1.65;color:rgb(var(--pg-muted-rgb,100 116 139));display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.cl-act{margin-top:auto;padding-top:14px}
.cl-btn{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:12px;font-size:12px;font-weight:800;border:1px solid rgb(var(--pg-primary-rgb)/.2);color:rgb(var(--pg-primary-rgb));background:#fff;transition:background .2s,color .2s,border-color .2s}
.cl-btn:hover{background:rgb(var(--pg-primary-rgb));color:#fff}
.cl-btn.buy{background:rgb(var(--pg-primary-rgb));color:#fff;border-color:transparent}
.cl-btn.buy:hover{background:rgb(var(--pg-accent-rgb,255 105 42))}
.cl-seg{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:22px}
.cl-seg button{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;border:1.5px solid rgb(var(--pg-primary-rgb)/.15);background:#fff;font-size:12px;font-weight:800;color:rgb(var(--pg-primary-rgb));transition:background .25s,color .25s,border-color .25s,transform .25s}
.cl-seg button:hover{border-color:rgb(var(--pg-secondary-rgb));transform:translateY(-1px)}
.cl-seg button .n{padding:2px 8px;border-radius:999px;background:rgb(var(--pg-primary-rgb)/.09);font-size:10.5px}
.cl-seg button[aria-pressed="true"]{background:#16a34a;border-color:transparent;color:#fff}
.cl-seg button.paid[aria-pressed="true"]{background:rgb(var(--pg-accent-rgb,255 105 42))}
.cl-seg button[aria-pressed="true"] .n{background:rgba(255,255,255,.25)}
@keyframes cl-in{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.cl-cell{animation:none}.cl-card,.cl-seg button{transition:none}}
`;
const SEARCH_ICONS = { menu: FolderOpen, title: Type, language: Globe, tag: Tag };
const SEARCH_KINDS = { menu: "Menu", title: "Class", language: "Language", tag: "Tag" };
const OTHER = "__other";
const initialsOf = text => String(text || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || "").join("") || "?";

import SaveButton from "./SaveButton";

function ClassCard({ video, menuLabel, until, onWatch, onBuy, index }) {
  const free = video.access === "free", owned = Boolean(until), playable = free || owned;
  return <div className="cl-cell" style={{ "--i": index }}>
    <article className="cl-card">
      <div className="cl-ph">
        {video.poster ? <img src={video.poster} alt={video.title} loading="lazy" /> : <b aria-hidden="true">{initialsOf(video.title)}</b>}
        {menuLabel && <span className="cl-chip">{menuLabel}</span>}
        <span className={`cl-tag ${free ? "" : "paid"}`}>{free ? "Free" : owned ? "Unlocked" : `₹${video.price}`}</span>
      </div>
      <div className="cl-body">
        <p className="cl-meta">{[video.language, owned && `Access until ${new Date(until).toLocaleDateString("en-IN")}`].filter(Boolean).join(" · ")}</p>
        <h4 className="cl-name">{video.title}</h4>
        {video.description && <p className="cl-sum">{video.description}</p>}
        <div className="cl-act">{playable
          ? <button type="button" className="cl-btn" onClick={() => onWatch(video._id)}><Play size={13} fill="currentColor" />{free ? "Watch free" : "Watch"}</button>
          : <button type="button" className="cl-btn buy" onClick={() => onBuy(video)}><Lock size={13} />Buy ₹{video.price} for {video.accessDays} days</button>}{playable && <SaveButton id={video._id} />}</div>
      </div>
    </article>
  </div>;
}

export default function ClassesSection({ menus: savedMenus = [], videos = [], mine = {}, onWatch, onBuy }) {
  const [active, setActive] = useState("all");
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [kind, setKind] = useState(""); // "" = free and paid mixed | "free" | "paid"

  // menus: the ones from the admin (+ "Other classes" for older classes that have no menu yet)
  const menuList = useMemo(() => {
    const list = savedMenus.filter(menu => menu.label).map(menu => ({ id: menu._id, label: menu.label, icon: menu.icon }));
    const known = new Set(list.map(menu => menu.id));
    if (videos.some(video => !known.has(video.menuId))) list.push({ id: OTHER, label: "Other classes" });
    return list;
  }, [savedMenus, videos]);
  const inMenu = useCallback((id, list = videos) => list.filter(video => (id === OTHER ? !menuList.some(menu => menu.id === video.menuId && menu.id !== OTHER) : video.menuId === id)), [videos, menuList]);
  const activeMenu = menuList.find(menu => menu.id === active);
  useEffect(() => { if (active !== "all" && !activeMenu) setActive("all"); }, [active, activeMenu]);
  const labelOf = id => menuList.find(menu => menu.id === id)?.label || (id ? "" : "Other classes");
  const text = query.trim();
  const hits = useMemo(() => (text ? searchClasses(videos, menuList, text) : []), [videos, menuList, text]);
  const menuHits = useMemo(() => (text ? searchClassMenus(menuList, text) : []), [menuList, text]);
  const suggest = useCallback(value => classSuggestions(videos, menuList, value), [videos, menuList]);
  const pick = id => { setActive(id); setKind(""); setQuery(""); setDrawer(false); };
  const submitSearch = value => { const q = value.trim(); setSearchOpen(false); if (q) { setQuery(q); setDrawer(false); } };
  const items = useMemo(() => [{ id: "all", label: "All classes", count: videos.length }, ...menuList.map((menu, index) => ({ id: menu.id, label: menu.label, count: inMenu(menu.id).length, icon: menuIconOf(menu, index + 1) }))], [menuList, videos, inMenu]);
  useEffect(() => { const id = setTimeout(() => window.lenis?.resize?.(), 150); return () => clearTimeout(id); }, [active, videos.length, text]);

  const count = list => `${list.length} class${list.length === 1 ? "" : "es"}`;
  const cards = list => <div className="cl-grid">{list.map((video, index) => <ClassCard key={video._id} video={video} index={index} menuLabel={labelOf(video.menuId)} until={mine[video._id]} onWatch={onWatch} onBuy={onBuy} />)}</div>;
  const empty = (message, icon = true) => <div className="rounded-2xl border border-dashed border-pg-primary/20 p-12 text-center">{icon && <Clapperboard size={22} className="mx-auto mb-3 text-pg-secondary" />}<p className="text-sm text-pg-muted">{message}</p></div>;
  const heading = (title, sub, actions) => <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{title}</h3><p className="mt-1 text-[11px] text-pg-muted">{sub}</p></div>{actions}</div>;
  const soft = "inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary";
  const here = active === "all" ? [] : inMenu(active);
  const freeHere = here.filter(video => video.access !== "paid"), paidHere = here.filter(video => video.access === "paid");
  const shownHere = kind === "free" ? freeHere : kind === "paid" ? paidHere : here;

  return <section className="mb-16" aria-label="Classes">
    <style>{CSS}</style>
    <h2 className="mb-6 text-3xl font-extrabold text-pg-primary">Classes</h2>
    {!videos.length && !menuList.length ? <p className="text-sm text-pg-muted">Coming soon.</p>
      : <div className="in-wrap flex items-start gap-5 lg:gap-6">
        <InletNav items={items} active={text ? "" : active} onSelect={pick} query={query} onQuery={setQuery} brand={{ name: "PIXELGenix", tagline: "Classes" }} open={drawer} onClose={() => setDrawer(false)}
          onOpenSearch={() => { setDrawer(false); setSearchOpen(true); }} ariaLabel="Class menus"
          labels={{ search: "Search classes…", results: "Search results", empty: "No class menu yet. Add one from the admin page." }} />
        {drawer && <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="fixed inset-0 z-[55] bg-pg-night/50 backdrop-blur-[2px] lg:hidden" />}
        <div className="cl-panel min-w-0 flex-1 rounded-[28px] bg-white px-4 py-8 shadow-[0_24px_60px_rgba(11,61,145,.1)] ring-1 ring-pg-primary/10 sm:px-8">
          <div className="mb-6 flex items-center gap-3 lg:hidden"><button type="button" onClick={() => setDrawer(true)} className="inline-flex items-center gap-2 rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-primary"><MenuIcon size={16} />Browse</button><span className="text-xs font-semibold text-pg-muted">{text ? "Search results" : activeMenu ? activeMenu.label : "All classes"}</span></div>
          <div key={text ? `q-${text}` : active}>
            {text ? <section aria-live="polite">
              {heading(<>Results for “{text}”</>, `${count(hits)} found`, <button type="button" onClick={() => setQuery("")} className={soft}><X size={13} />Clear</button>)}
              {menuHits.length > 0 && <div className="mb-6 flex flex-wrap items-center gap-2"><span className="text-[11px] font-semibold text-pg-muted">Menus:</span>{menuHits.map(menu => <button key={menu.id} type="button" onClick={() => pick(menu.id)} className="rounded-full border border-pg-primary/15 bg-white px-3.5 py-1.5 text-[11px] font-bold text-pg-primary transition hover:border-pg-accent hover:text-pg-accent-ink">{menu.label} · {inMenu(menu.id).length}</button>)}</div>}
              {hits.length ? cards(hits) : empty(`No classes found for “${text}”. Try a different title, language, tag or menu.`, false)}
            </section>
            : active === "all" ? (!videos.length ? empty("No classes added yet. Add menus and classes from Admin → Courses page → Classes.")
              : <section>
                {heading("All classes", `${menuList.length} folder${menuList.length === 1 ? "" : "s"} · ${count(videos)}`)}
                <div className="fd-grid">{menuList.map((menu, index) => <ProjectFolder key={menu.id} menu={menu} tone={index} nouns={["class", "classes"]} onOpen={pick}
                  items={inMenu(menu.id).map(video => ({ id: video._id, title: video.title, media: video.poster ? [{ kind: "image", url: video.poster }] : [] }))} />)}</div>
              </section>)
              : <section>
                {heading(activeMenu?.label, count(here), <button type="button" onClick={() => pick("all")} className={soft}><ChevronLeft size={13} />All classes</button>)}
                {here.length ? <>
                  <div className="cl-seg" role="group" aria-label="Free or paid classes">
                    <button type="button" aria-pressed={kind === "free"} onClick={() => setKind(kind === "free" ? "" : "free")}><Gift size={15} />Free<span className="n">{freeHere.length}</span></button>
                    <button type="button" className="paid" aria-pressed={kind === "paid"} onClick={() => setKind(kind === "paid" ? "" : "paid")}><Lock size={15} />Paid<span className="n">{paidHere.length}</span></button>
                  </div>
                  {shownHere.length ? cards(shownHere) : empty(`No ${kind} classes in this menu yet.`, false)}
                </> : empty("No classes in this menu yet.")}
              </section>}
          </div>
        </div>
      </div>}
    {searchOpen && <FreelancerSearch initial={query} suggest={suggest} icons={SEARCH_ICONS} kinds={SEARCH_KINDS} label="Search classes" placeholder="Search by class, language, menu or tag…"
      hint="Type a class name, a language, a menu or a tag (e.g. free), then press Enter to see every class that matches." onSubmit={submitSearch} onPickMenu={id => { setSearchOpen(false); pick(id); }} onClose={() => setSearchOpen(false)} />}
  </section>;
}
