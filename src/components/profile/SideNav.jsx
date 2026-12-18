"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, CreditCard, GraduationCap, LayoutTemplate, LogOut, Package, UserRound } from "lucide-react";
import { ProfileImage } from "../Avatar";
import "./sidenav.css";

const ITEMS = [["info", "Personal information", UserRound], ["classes", "My classes", GraduationCap], ["templates", "Templates", LayoutTemplate], ["payments", "Classes bill", CreditCard], ["packs", "Template pack", Package], ["logout", "Log out", LogOut]];

/** "Sidebar Collapse" (DesignBookmark), in React: folds to an icon rail, labels cascade in, the highlight slides. */
export default function SideNav({ user, tab, onTab, onLogout }) {
  const [open, setOpen] = useState(true);
  useEffect(() => { if (window.innerWidth < 800) setOpen(false); }, []);
  const box = useRef(null);
  const phone = () => window.innerWidth < 800;
  // Phone: tapping outside the opened menu closes it
  useEffect(() => {
    if (!open || !phone()) return;
    const away = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const active = Math.max(0, ITEMS.findIndex(item => item[0] === tab));
  return <aside ref={box} className={`sn ${open ? "" : "closed"}`}>
    <div className="sn-top">
      <span className="sn-logo"><ProfileImage student={user} size={28} /></span><span className="sn-lb sn-brand">{user.name}</span>
      <button type="button" className="sn-col" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-label={open ? "Collapse sidebar" : "Expand sidebar"}><ChevronLeft size={18} /></button>
    </div>
    <nav className="sn-list" aria-label="Profile menu">
      <span className="sn-hl" style={{ transform: `translateY(${active * 46}px)` }} />
      {ITEMS.map(([key, label, Icon], i) => <button key={key} type="button" title={label} aria-label={label} aria-current={tab === key ? "page" : undefined}
        className="sn-it" onClick={() => { if (key === "logout") return onLogout(); onTab(key); if (phone()) setOpen(false); }}>
        <Icon size={22} strokeWidth={1.9} /><span className="sn-lb" style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}>{label}</span>
      </button>)}
    </nav>
  </aside>;
}
