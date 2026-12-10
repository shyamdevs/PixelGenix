"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, Menu as MenuIcon, Search, X } from "lucide-react";
import Tilt from "../motion/Tilt";
import GlassSidebar from "./GlassSidebar";
import FreelancerSearch from "./FreelancerSearch";
import FreelancerPortfolio from "./FreelancerPortfolio";
import PageRevealSheet from "./PageRevealSheet";
import { FREELANCER_PREVIEW_COUNT, freelancerSettings, freelancersOf, initialsOf, searchFreelancerMenus, searchFreelancers } from "./freelancerConfig";
import { menuIconOf } from "./videoIcons";
import { playClick } from "./clickSound";
import { VIDEO_THEME_CSS } from "./videoTheme";

/* Freelancer page. Same structure as the Videos page: glass sidebar with the sections made in the admin ("Digital Marketing", "Website", ...)
   and a search box on the left, the freelancers of the chosen section on the right - 4 cards per row, every card tilts towards the pointer.
   A click opens the freelancer's full portfolio: a page that rises from the bottom with a curved "hill" edge (see PageRevealSheet). */
const CSS = `
.fl-panel{container-type:inline-size}
.fl-grid{display:grid;gap:20px;grid-template-columns:repeat(4,minmax(0,1fr))}
@container (max-width:760px){.fl-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container (max-width:560px){.fl-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}
@container (max-width:340px){.fl-grid{grid-template-columns:minmax(0,1fr)}}
.fl-cell{animation:fl-in .7s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i,0) * 55ms);perspective:900px}
.fl-card{display:flex;flex-direction:column;width:100%;height:100%;text-align:left;padding:10px 10px 16px;border-radius:24px;background:#fff;border:1px solid #D8EAF7;
  box-shadow:0 10px 30px rgba(11,61,145,.08);transition:box-shadow .35s,border-color .3s;transform:translateZ(0)}
.fl-cell:hover .fl-card{box-shadow:0 28px 60px rgba(11,61,145,.2);border-color:rgba(59,167,242,.7)}
.fl-ph{position:relative;aspect-ratio:1/1.06;overflow:hidden;border-radius:16px;background:linear-gradient(135deg,#0B3D91,#3BA7F2)}
.fl-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.22,1,.36,1)}
.fl-cell:hover .fl-ph img{transform:scale(1.07)}
.fl-ph b{position:absolute;inset:0;display:grid;place-items:center;font:800 clamp(40px,6cqw,64px)/1 var(--font-display,Manrope,sans-serif);letter-spacing:-.05em;color:rgba(255,255,255,.9)}
.fl-ph::after{content:"";position:absolute;inset:auto 0 0 0;height:45%;background:linear-gradient(to top,rgba(6,18,43,.55),transparent);pointer-events:none}
.fl-sec{position:absolute;left:10px;top:10px;z-index:2;max-width:calc(100% - 20px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.92);backdrop-filter:blur(6px);font-size:9.5px;font-weight:800;color:#C2410C}
.fl-body{display:flex;flex:1;flex-direction:column;padding:14px 8px 0}
.fl-role{font:700 9.5px/1.3 var(--font-mono,"DM Mono",monospace);letter-spacing:.16em;text-transform:uppercase;color:#C2410C}
.fl-name{margin-top:6px;font:800 clamp(16px,2.2cqw,20px)/1.15 var(--font-display,Manrope,sans-serif);letter-spacing:-.03em;color:#0B3D91}
.fl-skills{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.fl-skills span{padding:4px 9px;border-radius:999px;background:#EEF7FF;border:1px solid #D8EAF7;font:500 10px/1.2 var(--font-mono,"DM Mono",monospace);color:#0B3D91}
.fl-skills span.more{background:rgba(255,100,40,.1);border-color:transparent;color:#C2410C;font-weight:700}
.fl-intro{margin-top:12px;font-size:12px;line-height:1.65;color:#64748B;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.fl-go{display:inline-flex;align-items:center;gap:6px;margin-top:auto;padding-top:14px;font-size:11.5px;font-weight:800;color:#0B3D91;transition:gap .25s,color .25s}
.fl-cell:hover .fl-go{gap:10px;color:#C2410C}
@keyframes fl-in{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.fl-cell{animation:none}}
`;

function FreelancerCard({ item, sectionLabel, onOpen, index }) {
  const skills = item.skills || [];
  return <div className="fl-cell" style={{ "--i": index }}>
    <Tilt radius={24} max={7} className="h-full">
      <button type="button" onClick={() => onOpen(item)} className="fl-card" aria-label={`Open ${item.name}'s portfolio`}>
        <div className="fl-ph">
          {item.photo?.url ? <img src={item.photo.url} alt={item.name} loading="lazy" /> : <b aria-hidden="true">{initialsOf(item.name)}</b>}
          {sectionLabel && <span className="fl-sec">{sectionLabel}</span>}
        </div>
        <div className="fl-body">
          {item.role && <p className="fl-role">{item.role}</p>}
          <h4 className="fl-name">{item.name}</h4>
          {skills.length > 0 && <div className="fl-skills">{skills.slice(0, 3).map(skill => <span key={skill}>{skill}</span>)}{skills.length > 3 && <span className="more">+{skills.length - 3}</span>}</div>}
          {item.intro && <p className="fl-intro">{item.intro}</p>}
          <span className="fl-go">View portfolio<ArrowUpRight size={14} /></span>
        </div>
      </button>
    </Tilt>
  </div>;
}

export default function FreelancerShowcase({ menus = [], freelancers = [], settings: savedSettings = {}, title = "Freelancers", showHeader = true, preview = false }) {
  const [active, setActive] = useState("all");
  const [drawer, setDrawer] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef(null);
  const settings = useMemo(() => freelancerSettings(savedSettings), [savedSettings]);
  const menuList = useMemo(() => menus.filter(menu => menu.label), [menus]);
  const activeMenu = menuList.find(menu => menu.id === active);
  useEffect(() => { if (active !== "all" && !activeMenu) setActive("all"); }, [active, activeMenu]);
  const total = menuList.reduce((sum, menu) => sum + freelancersOf(freelancers, menu.id).length, 0);
  const labelOf = id => menuList.find(menu => menu.id === id)?.label || "";
  const pick = id => { setActive(id); setQuery(""); setDrawer(false); };
  const openSearch = () => { setDrawer(false); setSearchOpen(true); };
  const submitSearch = text => { const q = text.trim(); setSearchOpen(false); if (q) { setQuery(q); setDrawer(false); window.scrollTo?.({ top: 0, behavior: "smooth" }); } };
  const hits = useMemo(() => (query ? searchFreelancers(freelancers, menuList, query) : []), [freelancers, menuList, query]);
  const menuHits = useMemo(() => (query ? searchFreelancerMenus(menuList, query) : []), [menuList, query]);
  const pickFromSidebar = id => { if (!preview) playClick({ enabled: settings.clickSoundEnabled, url: settings.clickSoundUrl, volume: settings.clickSoundVolume }); pick(id); };
  const items = useMemo(() => [{ id: "all", label: "All Freelancers", count: total }, ...menuList.map((menu, index) => ({ id: menu.id, label: menu.label, count: freelancersOf(freelancers, menu.id).length, icon: menuIconOf(menu, index + 1), iconImage: menu.iconImage?.url || "" }))], [menuList, freelancers, total]);
  useEffect(() => { const id = setTimeout(() => window.lenis?.resize?.(), 150); return () => clearTimeout(id); }, [active, total, query]);

  // a profile can be opened from a link (…#fl-<id>) and the address follows the opened profile
  const opened = freelancers.find(item => item.id === openId) || null;
  useEffect(() => {
    if (preview) return;
    const match = /^#fl-(.+)$/.exec(window.location.hash || "");
    if (match && freelancers.some(item => item.id === match[1])) setOpenId(match[1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const open = item => { if (preview) return; setOpenId(item.id); try { window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#fl-${item.id}`); } catch { /* ignore */ } };
  const closed = useCallback(() => { setOpenId(null); try { window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`); } catch { /* ignore */ } }, []);
  // the page behind the rising sheet moves up a little and fades (parallax)
  const parallax = useCallback(p => { const node = root.current; if (!node) return; if (p <= 0.001) { node.style.transform = ""; node.style.opacity = ""; node.style.transformOrigin = ""; } else { node.style.transformOrigin = "50% 0"; node.style.transform = `translate3d(0,${(-p * 7).toFixed(2)}vh,0) scale(${(1 - 0.035 * p).toFixed(4)})`; node.style.opacity = String((1 - 0.35 * p).toFixed(3)); } }, []);

  const grid = list => <div className="fl-grid">{list.map((item, index) => <FreelancerCard key={item.id} item={item} index={index} sectionLabel={labelOf(item.menuId)} onOpen={open} />)}</div>;
  const empty = text => <p className="rounded-2xl border border-dashed border-pg-primary/20 p-12 text-center text-sm text-pg-muted">{text}</p>;
  const count = list => `${list.length} freelancer${list.length === 1 ? "" : "s"}`;

  return <section ref={root} className={preview ? "vd-theme relative" : "vd-theme relative min-h-[70vh]"} aria-label="Freelancers">
    <style>{VIDEO_THEME_CSS}</style><style>{CSS}</style>
    {showHeader && <header className="mx-auto max-w-[1500px] px-4 pb-2 pt-10 sm:px-8"><h1 className="text-[clamp(32px,5vw,56px)] font-extrabold leading-[1.05] tracking-[-.04em] text-pg-primary">{settings.heroTitle || title}</h1>{settings.heroText && <p className="mt-3 max-w-3xl text-[15px] leading-7 text-pg-muted">{settings.heroText}</p>}</header>}
    <div className="gs-wrap mx-auto max-w-[1500px] px-4 py-8 sm:px-8">
      <div className="flex items-stretch">
        <div className="flex shrink-0">
          <GlassSidebar items={items} active={query ? "" : active} onSelect={pickFromSidebar} onSearch={openSearch} open={drawer} onClose={() => setDrawer(false)} title="Browse freelancers" logo={settings.logoUrl || undefined} ariaLabel="Freelancer sections" sticky={!preview} emptyText="No section yet. Add one from the admin page." />
        </div>
        <div className="fl-panel min-w-0 flex-1 rounded-r-[28px] max-lg:rounded-[28px] bg-white px-4 py-8 shadow-[0_24px_60px_rgba(11,61,145,.1)] ring-1 ring-pg-primary/10 sm:px-8 lg:px-10">
          <div className="mb-6 flex items-center gap-3 lg:hidden"><button type="button" onClick={() => setDrawer(true)} className="inline-flex items-center gap-2 rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-primary"><MenuIcon size={16} />Sections</button><button type="button" onClick={openSearch} aria-label="Search freelancers" className="inline-flex items-center gap-2 rounded-xl border border-pg-primary/15 bg-white px-3.5 py-2.5 text-xs font-bold text-pg-primary"><Search size={16} /></button><span className="text-xs font-semibold text-pg-muted">{query ? "Search results" : activeMenu ? activeMenu.label : "All Freelancers"}</span></div>
          <div key={query ? `q-${query}` : active}>
            {query ? <section aria-live="polite">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">Results for “{query}”</h2><p className="mt-1 text-[11px] text-pg-muted">{count(hits)} found</p></div>
                <div className="flex gap-2">
                  <button type="button" onClick={openSearch} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary"><Search size={13} />Search again</button>
                  <button type="button" onClick={() => setQuery("")} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary"><X size={13} />Clear</button>
                </div>
              </div>
              {menuHits.length > 0 && <div className="mb-6 flex flex-wrap items-center gap-2"><span className="text-[11px] font-semibold text-pg-muted">Sections:</span>{menuHits.map(menu => <button key={menu.id} type="button" onClick={() => pick(menu.id)} className="rounded-full border border-pg-primary/15 bg-white px-3.5 py-1.5 text-[11px] font-bold text-pg-primary transition hover:border-pg-accent hover:text-pg-accent-ink">{menu.label} · {freelancersOf(freelancers, menu.id).length}</button>)}</div>}
              {hits.length ? grid(hits) : empty(`No freelancers found for “${query}”. Try a different name, role or tech skill.`)}
            </section>
            : active === "all" ? (menuList.length === 0 || total === 0
              ? empty("No freelancers added yet.")
              : <div className="space-y-12">{menuList.map(menu => {
                const list = freelancersOf(freelancers, menu.id);
                if (!list.length) return null;
                return <section key={menu.id} id={`fl-sec-${menu.id}`} className="scroll-mt-28">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{menu.label}</h2><p className="mt-1 text-[11px] text-pg-muted">{count(list)}</p></div>
                    {list.length > FREELANCER_PREVIEW_COUNT && <button type="button" onClick={() => pick(menu.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-secondary-ink ring-1 ring-pg-primary/10 transition hover:bg-pg-accent hover:text-white hover:ring-pg-accent">View all {list.length}<ArrowRight size={13} /></button>}
                  </div>
                  {grid(list.slice(0, FREELANCER_PREVIEW_COUNT))}
                </section>;
              })}</div>)
              : <section>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{activeMenu?.label}</h2><p className="mt-1 text-[11px] text-pg-muted">{count(freelancersOf(freelancers, active))}</p></div>
                  <button type="button" onClick={() => pick("all")} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary"><ChevronLeft size={13} />All freelancers</button>
                </div>
                {freelancersOf(freelancers, active).length ? grid(freelancersOf(freelancers, active)) : empty("No freelancers in this section yet.")}
              </section>}
          </div>
        </div>
      </div>
    </div>
    {searchOpen && <FreelancerSearch freelancers={freelancers} menus={menuList} initial={query} onSubmit={submitSearch} onPickMenu={id => { setSearchOpen(false); pick(id); }} onClose={() => setSearchOpen(false)} />}
    {opened && <PageRevealSheet key={opened.id} label={`${opened.name} portfolio`} onClose={closed} onProgress={parallax}>
      {({ close, ready }) => <FreelancerPortfolio item={opened} sectionLabel={labelOf(opened.menuId)} settings={settings} ready={ready} onClose={close} pagePath={typeof window === "undefined" ? "" : window.location.pathname} />}
    </PageRevealSheet>}
  </section>;
}
