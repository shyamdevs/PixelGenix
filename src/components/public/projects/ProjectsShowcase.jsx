"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronLeft, Clapperboard, FolderOpen, Menu as MenuIcon, Play, Tag, Type, User, X } from "lucide-react";
import Tilt from "../../motion/Tilt";
import ProjectModal from "../ProjectModal";
import InletNav from "./InletNav";
import ProjectFolder from "./ProjectFolder";
import FreelancerSearch from "../FreelancerSearch";
import { coverOf, projectSettings, projectSuggestions, projectsOf, searchProjectMenus, searchProjects } from "../projectsConfig";
import { menuIconOf } from "../videoIcons";
import { playClick } from "../clickSound";

/* Projects page, below the hero: the "inlet" navbar on the left (categories, featured projects, search) and the projects of the chosen
   category on the right - 2 cards per row. "All projects" shows one folder per category (see ProjectFolder); a click on a folder opens that
   category and lists all of its projects. A click on a project opens its detail pop-up.
   Categories, projects, texts and the logo all come from the admin page (Projects page > "Menus & projects"). */
const CSS = `
.pj-panel{container-type:inline-size}
.pj-grid{display:grid;gap:24px;grid-template-columns:repeat(2,minmax(0,1fr))}
@container (max-width:460px){.pj-grid{grid-template-columns:minmax(0,1fr);gap:16px}}
.pj-cell{animation:pj-in .8s cubic-bezier(.22,1,.36,1) backwards;animation-delay:calc(min(var(--i,0),8) * 60ms)}
.pj-head{animation:pj-in .8s cubic-bezier(.22,1,.36,1) backwards}
.pj-card{display:flex;flex-direction:column;width:100%;height:100%;text-align:left;padding:10px 10px 16px;border-radius:24px;background:#fff;border:1px solid rgb(var(--pg-border-rgb,216 234 247));box-shadow:0 10px 30px rgba(var(--pg-primary-rgb)/.08);transition:box-shadow .35s,border-color .3s;cursor:pointer}
.pj-cell:hover .pj-card{box-shadow:0 28px 60px rgba(var(--pg-primary-rgb)/.2);border-color:rgba(var(--pg-secondary-rgb)/.7)}
.pj-ph{position:relative;aspect-ratio:16/10;overflow:hidden;border-radius:16px;background:linear-gradient(135deg,rgb(var(--pg-primary-rgb)),rgb(var(--pg-secondary-rgb)))}
.pj-ph img,.pj-ph video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.22,1,.36,1)}
.pj-cell:hover .pj-ph img,.pj-cell:hover .pj-ph video{transform:scale(1.05)}
.pj-ph b{position:absolute;inset:0;display:grid;place-items:center;font:800 clamp(34px,6cqw,56px)/1 var(--font-display,Manrope,sans-serif);letter-spacing:-.05em;color:rgba(255,255,255,.9)}
.pj-chip{position:absolute;left:10px;top:10px;z-index:2;max-width:calc(100% - 20px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.94);font-size:9.5px;font-weight:800;color:rgb(var(--pg-accent-ink-rgb,194 65 12))}
.pj-play{position:absolute;right:10px;bottom:10px;z-index:2;display:grid;place-items:center;width:34px;height:34px;border-radius:999px;background:rgba(255,255,255,.92);color:rgb(var(--pg-primary-rgb))}
.pj-body{display:flex;flex:1;flex-direction:column;padding:14px 8px 0}
.pj-meta{font:700 9.5px/1.3 var(--font-mono,"DM Mono",monospace);letter-spacing:.16em;text-transform:uppercase;color:rgb(var(--pg-accent-ink-rgb,194 65 12))}
.pj-name{margin-top:6px;font:800 clamp(16px,2.2cqw,20px)/1.15 var(--font-display,Manrope,sans-serif);letter-spacing:-.03em;color:rgb(var(--pg-primary-rgb))}
.pj-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.pj-tags span{padding:4px 9px;border-radius:999px;background:rgb(var(--pg-bg-rgb,232 246 255));border:1px solid rgb(var(--pg-border-rgb,216 234 247));font:500 10px/1.2 var(--font-mono,"DM Mono",monospace);color:rgb(var(--pg-primary-rgb))}
.pj-tags span.more{background:rgba(var(--pg-accent-rgb)/.1);border-color:transparent;color:rgb(var(--pg-accent-ink-rgb,194 65 12));font-weight:700}
.pj-sum{margin-top:12px;font-size:12px;line-height:1.65;color:rgb(var(--pg-muted-rgb,100 116 139));display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.pj-go{display:inline-flex;align-items:center;gap:6px;margin-top:auto;padding-top:14px;font-size:11.5px;font-weight:800;color:rgb(var(--pg-primary-rgb));transition:gap .25s,color .25s}
.pj-cell:hover .pj-go{gap:10px;color:rgb(var(--pg-accent-ink-rgb,194 65 12))}
@keyframes pj-in{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pj-cell{animation:none}}
`;
const SEARCH_ICONS = { menu: FolderOpen, title: Type, client: User, tag: Tag };
const SEARCH_KINDS = { menu: "Category", title: "Project", client: "Client", tag: "Tag" };
const initialsOf = text => String(text || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || "").join("") || "?";

function ProjectCard({ item, menuLabel, onOpen, index }) {
  const cover = coverOf(item), tags = item.tags || [];
  const sub = [item.client, item.year].filter(Boolean).join(" · ");
  return <div className="pj-cell" style={{ "--i": index }}>
    <Tilt radius={24} max={6} className="h-full">
      <button type="button" onClick={() => onOpen(item)} className="pj-card" aria-label={`Open project ${item.title}`}>
        <div className="pj-ph">
          {cover ? (cover.kind === "video" ? <video src={`${cover.url}#t=0.5`} muted playsInline preload="metadata" /> : <img src={cover.url} alt={item.title} loading="lazy" />) : <b aria-hidden="true">{initialsOf(item.title)}</b>}
          {(item.category || menuLabel) && <span className="pj-chip">{item.category || menuLabel}</span>}
          {cover?.kind === "video" && <span className="pj-play"><Play size={14} fill="currentColor" /></span>}
        </div>
        <div className="pj-body">
          {sub && <p className="pj-meta">{sub}</p>}
          <h4 className="pj-name">{item.title}</h4>
          {tags.length > 0 && <div className="pj-tags">{tags.slice(0, 3).map(tag => <span key={tag}>{tag}</span>)}{tags.length > 3 && <span className="more">+{tags.length - 3}</span>}</div>}
          {item.summary && <p className="pj-sum">{item.summary}</p>}
          <span className="pj-go">View project<ArrowUpRight size={14} /></span>
        </div>
      </button>
    </Tilt>
  </div>;
}

export default function ProjectsShowcase({ menus = [], projects = [], settings: savedSettings = {}, preview = false }) {
  const [active, setActive] = useState("all");
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const settings = useMemo(() => projectSettings(savedSettings), [savedSettings]);
  const menuList = useMemo(() => menus.filter(menu => menu.label), [menus]);
  const activeMenu = menuList.find(menu => menu.id === active);
  useEffect(() => { if (active !== "all" && !activeMenu) setActive("all"); }, [active, activeMenu]);
  const total = menuList.reduce((sum, menu) => sum + projectsOf(projects, menu.id).length, 0);
  const labelOf = id => menuList.find(menu => menu.id === id)?.label || "";
  const text = query.trim();
  const hits = useMemo(() => (text ? searchProjects(projects, menuList, text) : []), [projects, menuList, text]);
  const menuHits = useMemo(() => (text ? searchProjectMenus(menuList, text) : []), [menuList, text]);
  const pick = id => { setActive(id); setQuery(""); setDrawer(false); };
  const suggest = useCallback(value => projectSuggestions(projects, menuList, value), [projects, menuList]);
  const submitSearch = value => { const q = value.trim(); setSearchOpen(false); if (q) { setQuery(q); setDrawer(false); } };
  const pickFromNav = id => { if (!preview) playClick({ enabled: settings.clickSoundEnabled, url: settings.clickSoundUrl, volume: settings.clickSoundVolume }); pick(id); };

  const items = useMemo(() => [{ id: "all", label: "All projects", count: total }, ...menuList.map((menu, index) => ({ id: menu.id, label: menu.label, count: projectsOf(projects, menu.id).length, icon: menuIconOf(menu, index + 1), iconImage: menu.iconImage?.url || "" }))], [menuList, projects, total]);
  const featured = useMemo(() => projects.filter(item => item.featured && menuList.some(menu => menu.id === item.menuId)).slice(0, 4), [projects, menuList]);
  useEffect(() => { const id = setTimeout(() => window.lenis?.resize?.(), 150); return () => clearTimeout(id); }, [active, total, text]);

  // a project can be opened from a link (…#pj-<id>) and the address follows the opened project
  const opened = projects.find(item => item.id === openId) || null;
  useEffect(() => {
    if (preview) return;
    const match = /^#pj-(.+)$/.exec(window.location.hash || "");
    if (match && projects.some(item => item.id === match[1])) setOpenId(match[1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const open = item => { if (preview) return; setOpenId(item.id); setDrawer(false); try { window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#pj-${item.id}`); } catch { /* ignore */ } };
  const close = useCallback(() => { setOpenId(null); try { window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`); } catch { /* ignore */ } }, []);

  const count = list => `${list.length} project${list.length === 1 ? "" : "s"}`;
  const grid = list => <div className="pj-grid">{list.map((item, index) => <ProjectCard key={item.id} item={item} index={index} menuLabel={labelOf(item.menuId)} onOpen={open} />)}</div>;
  const empty = (message, icon = true) => <div className="rounded-2xl border border-dashed border-pg-primary/20 p-12 text-center">{icon && <Clapperboard size={22} className="mx-auto mb-3 text-pg-secondary" />}<p className="text-sm text-pg-muted">{message}</p></div>;
  const heading = (title, sub, actions) => <div className="pj-head mb-5 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{title}</h2><p className="mt-1 text-[11px] text-pg-muted">{sub}</p></div>{actions}</div>;
  const soft = "inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary";

  return <section id="projects-archive" className={preview ? "relative" : "relative min-h-[70vh]"} aria-label="Projects">
    <style>{CSS}</style>
    <div className="in-wrap mx-auto max-w-[1500px] px-4 py-10 sm:px-8 lg:pb-20 lg:pt-14">
      <div className="flex items-start gap-5 lg:gap-6">
        <InletNav items={items} active={text ? "" : active} onSelect={pickFromNav} query={query} onQuery={setQuery} featured={featured} onFeatured={open}
          brand={{ name: settings.brandName, tagline: settings.brandTagline }} logo={settings.logoUrl || undefined} sticky={!preview} open={drawer} onClose={() => setDrawer(false)}
          onOpenSearch={preview ? undefined : () => { setDrawer(false); setSearchOpen(true); }}
          labels={{ search: settings.searchPlaceholder, featured: settings.featuredTitle, results: "Search results", empty: "No category yet. Add one from the admin page." }} />
        {drawer && <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="fixed inset-0 z-[55] bg-pg-night/50 backdrop-blur-[2px] lg:hidden" />}
        <div data-no-motion className="pj-panel min-w-0 flex-1 rounded-[28px] bg-white px-4 py-8 shadow-[0_24px_60px_rgba(11,61,145,.1)] ring-1 ring-pg-primary/10 sm:px-8 lg:px-10">
          <div className="mb-6 flex items-center gap-3 lg:hidden"><button type="button" onClick={() => setDrawer(true)} className="inline-flex items-center gap-2 rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-primary"><MenuIcon size={16} />{settings.groupTitle}</button><span className="text-xs font-semibold text-pg-muted">{text ? "Search results" : activeMenu ? activeMenu.label : "All projects"}</span></div>
          <div key={text ? `q-${text}` : active}>
            {text ? <section aria-live="polite">
              {heading(<>Results for “{text}”</>, `${count(hits)} found`, <button type="button" onClick={() => setQuery("")} className={soft}><X size={13} />Clear</button>)}
              {menuHits.length > 0 && <div className="mb-6 flex flex-wrap items-center gap-2"><span className="text-[11px] font-semibold text-pg-muted">Categories:</span>{menuHits.map(menu => <button key={menu.id} type="button" onClick={() => pick(menu.id)} className="rounded-full border border-pg-primary/15 bg-white px-3.5 py-1.5 text-[11px] font-bold text-pg-primary transition hover:border-pg-accent hover:text-pg-accent-ink">{menu.label} · {projectsOf(projects, menu.id).length}</button>)}</div>}
              {hits.length ? grid(hits) : empty(`No projects found for “${text}”. Try a different title, client, tag or category.`, false)}
            </section>
            : active === "all" ? (menuList.length === 0 || total === 0
              ? empty("No projects added yet. Add categories and projects from Admin → Projects page → Menus & projects.")
              : <section>
                {heading("All projects", `${menuList.length} folder${menuList.length === 1 ? "" : "s"} · ${count(projects.filter(item => menuList.some(menu => menu.id === item.menuId)))}`)}
                <div className="fd-grid">{menuList.map((menu, index) => <ProjectFolder key={menu.id} menu={menu} items={projectsOf(projects, menu.id)} tone={index} onOpen={pickFromNav} />)}</div>
              </section>)
              : <section>
                {heading(activeMenu?.label, count(projectsOf(projects, active)), <button type="button" onClick={() => pick("all")} className={soft}><ChevronLeft size={13} />All projects</button>)}
                {projectsOf(projects, active).length ? grid(projectsOf(projects, active)) : empty("No projects in this category yet.")}
              </section>}
          </div>
        </div>
      </div>
    </div>
    {searchOpen && <FreelancerSearch initial={query} suggest={suggest} icons={SEARCH_ICONS} kinds={SEARCH_KINDS} label="Search projects" placeholder="Search by project, client, category or tag…"
      hint="Type a project name, a client, a category or a tag (e.g. React), then press Enter to see every project that matches." onSubmit={submitSearch} onPickMenu={id => { setSearchOpen(false); pick(id); }} onClose={() => setSearchOpen(false)} />}
    {opened && <ProjectModal key={opened.id} project={opened} onClose={close} />}
  </section>;
}