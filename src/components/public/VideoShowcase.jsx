"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, Menu as MenuIcon, Play, Search, X } from "lucide-react";
import VideoModal from "./VideoModal";
import VideoSearch from "./VideoSearch";
import GlassSidebar from "./GlassSidebar";
import { VIDEO_PREVIEW_COUNT, embedOf, searchMenus, searchVideos, videoSettings, videosOf } from "./videoConfig";
import { menuIconOf } from "./videoIcons";
import { playClick } from "./clickSound";
import { VIDEO_THEME_CSS } from "./videoTheme";

/* Videos page: the glass sidebar (menus come from the admin page) on the left, the videos of the chosen menu on the right.
   "All videos" shows the first VIDEO_PREVIEW_COUNT videos of every menu; a menu shows all of its videos. Click a video to play it. */

function VideoCard({ item, menuLabel, onOpen }) {
  const embed = embedOf(item.video?.url);
  const poster = item.poster?.url || embed.thumb;
  const [hover, setHover] = useState(false);
  const videoRef = useRef(null);
  // Hover preview: the video plays silently in a loop while the cursor is on the card, and stops (back to the thumbnail) when it leaves.
  // Only for real mouse / pen hover - touch screens keep the normal tap-to-open behaviour.
  const start = event => { if (event.pointerType === "touch") return; setHover(true); };
  const stop = () => setHover(false);
  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    if (hover) { node.muted = true; node.loop = true; node.currentTime = 0; node.play().catch(() => {}); }
    else { node.pause(); }
  }, [hover]);
  const canPreview = embed.kind === "file" ? Boolean(embed.src) : Boolean(embed.preview);
  return <button type="button" data-motion-card onClick={() => onOpen(item)} onPointerEnter={start} onPointerLeave={stop} onFocus={() => setHover(true)} onBlur={stop} className="group block text-left">
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-pg-night shadow-[0_10px_34px_rgba(11,61,145,.1)] ring-1 ring-pg-primary/10 transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_26px_56px_rgba(11,61,145,.2)] group-hover:ring-pg-secondary/50">
      {poster
        ? <img src={poster} alt={item.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        : embed.kind === "file" && embed.src
          ? <video src={`${embed.src}#t=0.5`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
          : <div className="grid h-full place-items-center text-xs text-white/50">No preview</div>}
      {hover && canPreview && (embed.kind === "file"
        ? <video ref={videoRef} src={embed.src} muted loop playsInline autoPlay preload="auto" aria-hidden="true" tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
        : <iframe src={embed.preview} title="" aria-hidden="true" tabIndex={-1} allow="autoplay" className="pointer-events-none absolute inset-0 h-full w-full scale-[1.35] border-0" />)}
      <span className={`absolute inset-0 grid place-items-center bg-gradient-to-t from-pg-night/55 via-transparent to-transparent transition-opacity duration-300 ${hover && canPreview ? "opacity-0" : "opacity-100"}`}>
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white/90 text-pg-primary shadow-lg backdrop-blur transition duration-300 group-hover:scale-110 group-hover:bg-pg-accent group-hover:text-white group-hover:shadow-pg-accent"><Play size={22} fill="currentColor" className="ml-0.5" /></span>
      </span>
    </div>
    <div className="px-1 pt-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="line-clamp-1 text-sm font-extrabold text-pg-primary transition-colors group-hover:text-pg-secondary-ink">{item.title}</h4>
        {menuLabel && <span className="shrink-0 rounded-full bg-pg-accent/10 px-2.5 py-1 text-[10px] font-bold text-pg-accent-ink">{menuLabel}</span>}
      </div>
      {item.description && <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-pg-muted">{item.description}</p>}
    </div>
  </button>;
}

export default function VideoShowcase({ menus = [], videos = [], settings: savedSettings = {}, title = "Videos", showHeader = true, preview = false }) {
  const [active, setActive] = useState("all");
  const [drawer, setDrawer] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState(""); // submitted search text: when set, the page shows the matching videos
  const settings = useMemo(() => videoSettings(savedSettings), [savedSettings]);
  const menuList = useMemo(() => menus.filter(menu => menu.label), [menus]);
  const activeMenu = menuList.find(menu => menu.id === active);
  useEffect(() => { if (active !== "all" && !activeMenu) setActive("all"); }, [active, activeMenu]);
  const total = menuList.reduce((sum, menu) => sum + videosOf(videos, menu.id).length, 0);
  const pick = id => { setActive(id); setQuery(""); setDrawer(false); };
  const openSearch = () => { setDrawer(false); setSearchOpen(true); };
  const submitSearch = text => { const q = text.trim(); setSearchOpen(false); if (q) { setQuery(q); setDrawer(false); window.scrollTo?.({ top: 0, behavior: "smooth" }); } };
  const hits = useMemo(() => (query ? searchVideos(videos, menuList, query) : []), [videos, menuList, query]);
  const menuHits = useMemo(() => (query ? searchMenus(menuList, query) : []), [menuList, query]);
  // only a click on a sidebar menu makes the sound (sound + volume are set from the admin page)
  const pickFromSidebar = id => { if (!preview) playClick({ enabled: settings.clickSoundEnabled, url: settings.clickSoundUrl, volume: settings.clickSoundVolume }); pick(id); };
  const items = useMemo(() => [{ id: "all", label: "All Videos", count: total }, ...menuList.map((menu, index) => ({ id: menu.id, label: menu.label, count: videosOf(videos, menu.id).length, icon: menuIconOf(menu, index + 1), iconImage: menu.iconImage?.url || "" }))], [menuList, videos, total]);
  const labelOf = id => menuList.find(menu => menu.id === id)?.label || "";
  // the popup steps through all videos of the opened video's menu
  const openList = useMemo(() => { const hit = videos.find(item => item.id === openId); return hit ? videosOf(videos, hit.menuId) : []; }, [videos, openId]);
  const openIndex = openList.findIndex(item => item.id === openId);
  useEffect(() => { const id = setTimeout(() => window.lenis?.resize?.(), 150); return () => clearTimeout(id); }, [active, total, query]);

  const grid = list => <div data-pgx-stagger className="grid gap-x-6 gap-y-9 sm:grid-cols-2">{list.map(item => <VideoCard key={item.id} item={item} menuLabel={labelOf(item.menuId)} onOpen={entry => { if (!preview) setOpenId(entry.id); }} />)}</div>;
  const empty = text => <p className="rounded-2xl border border-dashed border-pg-primary/20 p-12 text-center text-sm text-pg-muted">{text}</p>;

  return <section className={preview ? "vd-theme relative" : "vd-theme relative min-h-[70vh]"} aria-label="Videos">
    <style>{VIDEO_THEME_CSS}</style>
    {showHeader && <header className="mx-auto max-w-[1500px] px-4 pb-2 pt-10 sm:px-8"><h1 className="text-[clamp(32px,5vw,56px)] font-extrabold leading-[1.05] tracking-[-.04em] text-pg-primary">{settings.heroTitle || title}</h1>{settings.heroText && <p className="mt-3 max-w-3xl text-[15px] leading-7 text-pg-muted">{settings.heroText}</p>}</header>}
    <div className="gs-wrap mx-auto max-w-[1500px] px-4 py-8 sm:px-8">
      <div className="flex items-stretch">
        <div className="flex shrink-0">
          <GlassSidebar items={items} active={query ? "" : active} onSelect={pickFromSidebar} onSearch={openSearch} open={drawer} onClose={() => setDrawer(false)} title="Browse videos" logo={settings.logoUrl || undefined} ariaLabel="Video menu" sticky={!preview} emptyText="No sidebar menu yet. Add one from the admin page." />
        </div>
        <div className="min-w-0 flex-1 rounded-r-[28px] max-lg:rounded-[28px] bg-white px-4 py-8 shadow-[0_24px_60px_rgba(11,61,145,.1)] ring-1 ring-pg-primary/10 sm:px-8 lg:px-10">
          <div className="mb-6 flex items-center gap-3 lg:hidden"><button type="button" onClick={() => setDrawer(true)} className="inline-flex items-center gap-2 rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-primary"><MenuIcon size={16} />Menu</button><button type="button" onClick={openSearch} aria-label="Search videos" className="inline-flex items-center gap-2 rounded-xl border border-pg-primary/15 bg-white px-3.5 py-2.5 text-xs font-bold text-pg-primary"><Search size={16} /></button><span className="text-xs font-semibold text-pg-muted">{query ? "Search results" : activeMenu ? activeMenu.label : "All Videos"}</span></div>
          <div key={query ? `q-${query}` : active}>
            {query ? <section aria-live="polite">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">Results for “{query}”</h2><p className="mt-1 text-[11px] text-pg-muted">{hits.length} video{hits.length === 1 ? "" : "s"} found</p></div>
                <div className="flex gap-2">
                  <button type="button" onClick={openSearch} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary"><Search size={13} />Search again</button>
                  <button type="button" onClick={() => setQuery("")} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary"><X size={13} />Clear</button>
                </div>
              </div>
              {menuHits.length > 0 && <div className="mb-6 flex flex-wrap items-center gap-2"><span className="text-[11px] font-semibold text-pg-muted">Menus:</span>{menuHits.map(menu => <button key={menu.id} type="button" onClick={() => pick(menu.id)} className="rounded-full border border-pg-primary/15 bg-white px-3.5 py-1.5 text-[11px] font-bold text-pg-primary transition hover:border-pg-accent hover:text-pg-accent-ink">{menu.label} · {videosOf(videos, menu.id).length}</button>)}</div>}
              {hits.length ? grid(hits) : empty(`No videos found for “${query}”. Try a different title, tag or menu name.`)}
            </section>
            : active === "all" ? (menuList.length === 0 || total === 0
              ? empty("No videos added yet.")
              : <div className="space-y-12">{menuList.map(menu => {
                const list = videosOf(videos, menu.id);
                if (!list.length) return null;
                return <section key={menu.id} id={`vid-sec-${menu.id}`} className="scroll-mt-28">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{menu.label}</h2><p className="mt-1 text-[11px] text-pg-muted">{list.length} video{list.length === 1 ? "" : "s"}</p></div>
                    {list.length > VIDEO_PREVIEW_COUNT && <button type="button" onClick={() => pick(menu.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-secondary-ink ring-1 ring-pg-primary/10 transition hover:bg-pg-accent hover:text-white hover:ring-pg-accent">View all {list.length}<ArrowRight size={13} /></button>}
                  </div>
                  {grid(list.slice(0, VIDEO_PREVIEW_COUNT))}
                </section>;
              })}</div>)
              : <section>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{activeMenu?.label}</h2><p className="mt-1 text-[11px] text-pg-muted">{videosOf(videos, active).length} video{videosOf(videos, active).length === 1 ? "" : "s"}</p></div>
                  <button type="button" onClick={() => pick("all")} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg-soft px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary"><ChevronLeft size={13} />All videos</button>
                </div>
                {videosOf(videos, active).length ? grid(videosOf(videos, active)) : empty("No videos in this menu yet.")}
              </section>}
          </div>
        </div>
      </div>
    </div>
    {searchOpen && <VideoSearch videos={videos} menus={menuList} initial={query} onSubmit={submitSearch} onPickMenu={id => { setSearchOpen(false); pick(id); }} onClose={() => setSearchOpen(false)} />}
    {openIndex >= 0 && <VideoModal items={openList} index={openIndex} onIndex={next => setOpenId(openList[next].id)} onClose={() => setOpenId(null)} labelOf={labelOf} />}
  </section>;
}
