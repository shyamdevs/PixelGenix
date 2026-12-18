"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, LayoutGrid, Search, X } from "lucide-react";
import SidebarLogo from "../SidebarLogo";
import { menuIconOf } from "../videoIcons";
import "./inletNav.css";

/* "Inlet" navbar of the Projects page (see inletNav.css). Everything it shows is dynamic:
   - items: "All projects" + the menus (categories) the admin created, each with its project count
   - featured: projects the admin marked as featured (click = open the project)
   - the brand, search text and group titles come from the admin page too.
   - Typing in the navbar search filters live; Ctrl / Cmd + K opens the big search box (onOpenSearch), like the Freelancers page.
   The white rail on the right shows the active menu (icon + vertical name) and steps to the previous / next menu. */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const EXPANDED = 312;
const MINI = 86;
const DOTS = ["var(--pg-accent,#FF692A)", "var(--pg-secondary,#3BA7F2)", "#6EE7B7", "#FDE68A", "#F9A8D4"];

export default function InletNav({ items = [], active, onSelect, query = "", onQuery, featured = [], onFeatured, brand = {}, labels = {}, logo, onOpenSearch, open = false, onClose, sticky = true, ariaLabel = "Project categories" }) {
  const [mini, setMini] = useState(false);
  const isMini = mini && !open;
  const listRef = useRef(null), tabRef = useRef(null), searchRef = useRef(null), btnRefs = useRef({});

  const placeTab = () => {
    const tab = tabRef.current, btn = btnRefs.current[active];
    if (!tab || !listRef.current) return;
    if (!btn) { tab.style.opacity = "0"; return; }
    const li = btn.parentElement;
    tab.style.opacity = "1";
    tab.style.height = `${li.offsetHeight}px`;
    tab.style.transform = `translateY(${li.offsetTop}px)`;
  };
  useIsoLayoutEffect(placeTab, [active, isMini, items.length, open]);
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(placeTab); ro.observe(list);
    const id = setTimeout(placeTab, 600); // fonts / the collapse animation can still move things once
    return () => { ro.disconnect(); clearTimeout(id); };
  }, [active, items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ctrl / Cmd + K opens the search box (the same pop-up as on the Freelancers page)
  const openRef = useRef(onOpenSearch);
  openRef.current = onOpenSearch;
  useEffect(() => {
    const onKey = event => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); if (openRef.current) openRef.current(); else focusSearch(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const focusSearch = () => { setMini(false); setTimeout(() => searchRef.current?.focus(), 60); };

  /* collapsed rail: put the (fixed) tooltip next to the hovered icon */
  const tipAt = event => { const el = event.currentTarget, box = el.getBoundingClientRect(); el.style.setProperty("--tx", `${box.right + 12}px`); el.style.setProperty("--ty", `${box.top + box.height / 2}px`); };
  const index = items.findIndex(item => item.id === active);
  const current = items[index];
  const step = dir => { const next = items[index + dir]; if (next) onSelect?.(next.id); };
  const Icon = current ? (current.iconImage ? null : current.icon || LayoutGrid) : Search;

  return <aside data-no-motion aria-label={ariaLabel} style={{ width: isMini ? MINI : EXPANDED }} className={`in ${isMini ? "in-mini" : ""} ${open ? "in-open" : ""} ${sticky ? "in-sticky" : ""}`}>
    <div className="in-col">
      <div className="in-head">
        <SidebarLogo src={logo} />
        <span className="in-brand"><b>{brand.name}</b><span>{brand.tagline}</span></span>
        <button type="button" onClick={() => setMini(value => !value)} aria-label={isMini ? "Expand sidebar" : "Collapse sidebar"} className="in-ico-btn in-toggle">{isMini ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}</button>
        <button type="button" onClick={onClose} aria-label="Close menu" className="in-ico-btn in-close"><X size={15} /></button>
      </div>

      <label className={`in-search ${query ? "has-text" : ""}`} onClick={() => { if (isMini) focusSearch(); }}>
        <Search size={16} />
        <input ref={searchRef} value={query} onChange={event => onQuery?.(event.target.value)} onKeyDown={event => { if (event.key === "Escape") { onQuery?.(""); event.currentTarget.blur(); } }} placeholder={labels.search} aria-label={labels.search} type="search" autoComplete="off" spellCheck={false} />
        <kbd className="in-kbd">Ctrl K</kbd>
        <button type="button" className="in-x" aria-label="Clear search" onClick={event => { event.preventDefault(); onQuery?.(""); searchRef.current?.focus(); }}><X size={12} /></button>
      </label>

      <nav className="in-scroll">
        <ul ref={listRef} className="in-list">
          <li ref={tabRef} className="in-tab" aria-hidden="true" />
          {items.map((item, at) => {
            const ItemIcon = item.icon || (item.id === "all" ? LayoutGrid : menuIconOf(item, at));
            const on = item.id === active;
            return <li key={item.id} className="in-item">
              <button ref={el => { btnRefs.current[item.id] = el; }} type="button" onMouseEnter={isMini ? tipAt : undefined} onFocus={isMini ? tipAt : undefined} onClick={() => onSelect?.(item.id)} aria-current={on ? "true" : undefined} className={`in-btn ${on ? "on" : ""}`}>
                {item.iconImage ? <img src={item.iconImage} alt="" className="in-ico-img" /> : <ItemIcon size={isMini ? 20 : 17} className="in-ico" />}
                <span className="in-label">{item.label}</span>
                {item.count !== undefined && <span className="in-count">{item.count}</span>}
                {isMini && <span className="in-tip max-lg:hidden">{item.label}{item.count !== undefined ? ` · ${item.count}` : ""}</span>}
              </button>
            </li>;
          })}
        </ul>
        {items.length <= 1 && !isMini && <p style={{ margin: "10px 14px 0 16px", padding: 14, borderRadius: 16, border: "1px dashed rgba(255,255,255,.3)", fontSize: 11, lineHeight: 1.6, color: "rgba(255,255,255,.75)" }}>{labels.empty}</p>}

        {featured.length > 0 && <>
          <p className="in-group"><span>{labels.featured}</span><i>{featured.length}</i></p>
          <ul className="in-feat">
            {featured.map((project, at) => <li key={project.id}>
              <button type="button" className="in-frow" onMouseEnter={isMini ? tipAt : undefined} onFocus={isMini ? tipAt : undefined} onClick={() => onFeatured?.(project)} style={{ "--dot": DOTS[at % DOTS.length] }}>
                <i className="in-dot" />
                <span className="in-label">{project.title}</span>
                {(project.year || project.category) && <span className="in-badge">{project.year || project.category}</span>}
                {isMini && <span className="in-tip max-lg:hidden">{project.title}</span>}
              </button>
            </li>)}
          </ul>
        </>}
      </nav>

    </div>

    <div className="in-rail" aria-hidden={isMini ? "true" : undefined}>
      <span key={active || "none"} className="in-rail-main">{current?.iconImage ? <img src={current.iconImage} alt="" style={{ width: 18, height: 18, objectFit: "contain" }} /> : Icon && <Icon size={17} />}</span>
      <button type="button" className="in-rail-act" onClick={() => step(-1)} disabled={index <= 0} aria-label="Previous category" title="Previous category"><ChevronUp size={16} /></button>
      <button type="button" className="in-rail-act" onClick={() => step(1)} disabled={index < 0 || index >= items.length - 1} aria-label="Next category" title="Next category"><ChevronDown size={16} /></button>
      <button type="button" className="in-rail-act" onClick={focusSearch} aria-label="Search projects" title="Search projects"><Search size={15} /></button>
      <span className="in-rail-label">{query ? labels.results : current?.label}</span>
    </div>
  </aside>;
}
