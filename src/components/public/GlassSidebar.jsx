"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, Search, X } from "lucide-react";
import { SIDEBAR_CSS } from "./glassSidebarCss";
import { menuIconOf } from "./videoIcons";
import SidebarLogo from "./SidebarLogo";

/* Glass sidebar (modelled on the "Glass Sidebar" reference video, coloured with the site's own theme):
   - frosted-glass panel with a soft gradient, glass pill buttons with icon + label,
   - the active item is a "tab" in the page colour that SLIDES between items and melts into the content panel
     through two concave corners,
   - a round button collapses the bar to icons only (labels appear as fly-outs),
   - on phones it becomes an off-canvas drawer.
   The tab / content colour comes from --gs-panel (white in light mode, the surface colour in dark mode),
   so it always matches the content card next to it. Items are fully dynamic: pass whatever menus the admin created. */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const EXPANDED = 248;
const MINI = 78;
const PAD = 14;


export default function GlassSidebar({ items = [], active, onSelect, onSearch, open = false, onClose, title = "Browse", logo, ariaLabel = "Menu", sticky = true, emptyText = "No menu yet. Add one from the admin page." }) {
  const [mini, setMini] = useState(false);
  const listRef = useRef(null);
  const tabRef = useRef(null);
  const btnRefs = useRef({});

  const placeTab = () => {
    const tab = tabRef.current, list = listRef.current, btn = btnRefs.current[active];
    if (!tab || !list) return;
    if (!btn) { tab.style.opacity = "0"; return; }
    const li = btn.parentElement;
    tab.style.opacity = "1";
    tab.style.height = `${li.offsetHeight}px`;
    tab.style.transform = `translateY(${li.offsetTop}px)`;
  };
  useIsoLayoutEffect(placeTab, [active, mini, items.length, open]);
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(placeTab); ro.observe(list);
    // the width change of the collapse animation moves nothing vertically, but fonts / drawers can: re-check once things settle
    const id = setTimeout(placeTab, 600);
    return () => { ro.disconnect(); clearTimeout(id); };
  }, [active, items.length]);

  const toggle = () => setMini(value => !value);
  return <>
    <style>{SIDEBAR_CSS(PAD)}</style>
    {open && <button type="button" aria-label="Close menu" onClick={onClose} className="fixed inset-0 z-[55] bg-pg-night/50 backdrop-blur-[2px] lg:hidden" />}
    <aside aria-label={ariaLabel} style={{ width: mini ? MINI : EXPANDED }} className={`gs ${mini ? "gs-mini" : ""} ${open ? "gs-open" : ""} ${sticky ? "gs-sticky" : ""} shrink-0`}>
      <div className="gs-stick">
      <div className="gs-head">
        <span className="gs-brand"><SidebarLogo src={logo} />{onSearch && <button type="button" onClick={onSearch} aria-label="Search videos" title="Search videos" className="gs-toggle gs-search"><Search size={16} /></button>}</span>
        <button type="button" onClick={toggle} aria-label={mini ? "Expand sidebar" : "Collapse sidebar"} className="gs-toggle gs-toggle-desktop">{mini ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>
        <button type="button" onClick={onClose} aria-label="Close menu" className="gs-toggle gs-close"><X size={16} /></button>
      </div>
      <p className="gs-title">{title}</p>
      <nav className="gs-scroll">
        <ul ref={listRef} className="gs-list">
          <li ref={tabRef} className="gs-tab" aria-hidden="true" />
          {items.map((item, index) => {
            const Icon = item.icon || (item.id === "all" ? LayoutGrid : menuIconOf(item, index));
            const on = item.id === active;
            return <li key={item.id} className="gs-item">
              <button ref={el => { btnRefs.current[item.id] = el; }} type="button" onClick={() => onSelect?.(item.id)} aria-current={on ? "true" : undefined} className={`gs-btn ${on ? "on" : ""}`}>
                {item.iconImage ? <img src={item.iconImage} alt="" className="gs-ico-img" /> : <Icon size={mini ? 20 : 17} className="gs-ico" />}
                <span className="gs-label">{item.label}</span>
                {item.count !== undefined && <span className="gs-count">{item.count}</span>}
                {mini && <span className="gs-tip max-lg:hidden">{item.label}{item.count !== undefined ? ` · ${item.count}` : ""}</span>}
              </button>
            </li>;
          })}
        </ul>
        {items.length <= 1 && <p className="gs-empty">{emptyText}</p>}
      </nav>
      </div>
    </aside>
  </>;
}