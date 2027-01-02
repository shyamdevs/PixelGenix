"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Code2, FolderPlus, GripVertical, Layers3, LogOut, MessageSquare, Plus, ShieldCheck, Trash2, X, Users, FileText, Bot, Volume2 } from "lucide-react";
import Brand from "../Brand";
import { SECTION_MIME } from "../design/studio/StudioContext";

const MIME = "application/x-pg-menu";
const CodeTag = ({ item }) => item.pageContent?.codeSource || item.pageContent?.codeContributions?.length ? <span title="Contains code-built design content" className="shrink-0 text-pg-secondary-ink"><Code2 size={11} /></span> : null;
const Mover = ({ onUp, onDown }) => <span className="flex shrink-0 items-center text-pg-muted"><GripVertical size={13} className="cursor-grab" /><span className="flex flex-col opacity-0 transition group-hover:opacity-100"><button onClick={onUp} title="Move up" className="hover:text-pg-secondary-ink"><ChevronUp size={11} /></button><button onClick={onDown} title="Move down" className="hover:text-pg-secondary-ink"><ChevronDown size={11} /></button></span></span>;

export default function AdminWorkspaceSidebar({ menu, selected, busy, view = "pages", unread = 0, onView, mobileOpen, onClose, onSelectParent, onSelectChild, onAddMenu, onAddChild, onDeleteMenu, onDeleteChild, onToggleMenu, onToggleChild, onMoveMenu, onShiftMenu, onMoveChild, onShiftChild, onMoveSection, onLogout }) {
  const [expanded, setExpanded] = useState([]);
  const [menusOpen, setMenusOpen] = useState(true);
  useEffect(() => { setExpanded(old => [...new Set([...old, ...menu.map(item => item.id)])]); }, [menu]);
  const toggle = id => setExpanded(old => old.includes(id) ? old.filter(value => value !== id) : [...old, id]);
  const [over, setOver] = useState("");
  const dragProps = (data, onData, id) => ({
    draggable: true,
    onDragStart: event => { event.dataTransfer.setData(MIME, JSON.stringify(data)); event.dataTransfer.effectAllowed = "move"; },
    onDragOver: event => {
      const types = Array.from(event.dataTransfer.types);
      if (types.includes(MIME) || types.includes(SECTION_MIME)) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setOver(id); }
    },
    onDragLeave: () => setOver(""),
    onDrop: event => {
      event.preventDefault(); event.stopPropagation(); setOver("");
      try {
        if (Array.from(event.dataTransfer.types).includes(SECTION_MIME)) {
          const section = JSON.parse(event.dataTransfer.getData(SECTION_MIME));
          if (section?.sourcePage && section?.sectionId) onMoveSection?.(section, data.pageRef);
          return;
        }
        onData(JSON.parse(event.dataTransfer.getData(MIME)));
      } catch { /* ignore foreign drops */ }
    },
  });
  const iconButton = "grid h-7 w-7 shrink-0 place-items-center rounded-lg text-pg-muted transition hover:bg-pg-bg hover:text-pg-secondary-ink";
  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[286px] flex-col border-r border-pg-primary/10 bg-white px-4 py-5 shadow-[15px_0_50px_rgba(11,61,145,.05)] transition-transform duration-500 ease-out lg:sticky lg:top-0 lg:translate-x-0 lg:shadow-none ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center justify-between px-1"><Brand compact /><button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-pg-muted hover:bg-pg-bg-soft lg:hidden"><X size={18} /></button></div>
      <div className="mb-3 mt-12 px-2 font-mono text-[9px] font-bold tracking-[1.7px] text-pg-muted">WORKSPACE</div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        <div>
          <button onClick={() => { if (view !== "pages") { onView?.("pages"); setMenusOpen(true); if (!selected.parentId && menu[0]) onSelectParent(menu[0].id); } else setMenusOpen(open => !open); }} aria-expanded={menusOpen && view === "pages"} aria-controls="website-menu-list" className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-xs font-bold text-pg-primary transition ${view === "pages" ? "border-pg-secondary/30 bg-pg-bg shadow-[0_5px_18px_rgba(59,167,242,.06)]" : "border-pg-primary/10 bg-white hover:border-pg-secondary/30 hover:bg-pg-bg-soft"}`}><Layers3 size={17} className="text-pg-secondary-ink" /><span className="flex-1">Menu &amp; page manager</span><ChevronDown size={15} className={`text-pg-muted transition-transform duration-300 ${menusOpen && view === "pages" ? "rotate-180" : ""}`} /></button>
          {menusOpen && view === "pages" && <div id="website-menu-list" className="mt-3 animate-[pullDown_.5s_ease-out_both] motion-reduce:animate-none">
      <div className="mb-2 flex items-center justify-between px-2"><span className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-muted">WEBSITE MENUS</span><button onClick={onAddMenu} title="Add menu" className={iconButton}><Plus size={16} /></button></div>
      <nav aria-label="Website menu pages" className="space-y-1">
        {busy && <p className="px-3 py-4 text-xs text-pg-muted">Loading menus…</p>}
        {menu.map(item => {
          const activeParent = selected.parentId === item.id && !selected.childId;
          const isExpanded = expanded.includes(item.id);
          return <section key={item.id} className="rounded-xl">
            <div {...dragProps({ kind: "menu", id: item.id, pageRef: { parentId: item.id, childId: "" } }, data => (data.kind === "menu" ? onMoveMenu(data.id, item.id) : onMoveChild(data.id, item.id, "")), item.id)} className={`group flex items-center gap-1 rounded-xl px-1 ${over === item.id ? "ring-2 ring-pg-secondary" : ""} ${activeParent ? "bg-pg-bg-soft" : "hover:bg-pg-bg-soft"}`}>
              <Mover onUp={() => onShiftMenu(item.id, -1)} onDown={() => onShiftMenu(item.id, 1)} />
              <button onClick={() => onSelectParent(item.id)} className={`flex min-w-0 flex-1 items-center gap-2 px-2 py-2.5 text-left text-xs ${activeParent ? "font-bold text-pg-secondary-ink" : "font-medium text-pg-ink"}`}><span className="truncate">{item.label}</span><CodeTag item={item} /></button>
              <button onClick={() => toggle(item.id)} aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label}`} className={iconButton}>{isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
              <button onClick={() => onToggleMenu(item.id, item.enabled === false)} title="Toggle menu visibility" className={`${iconButton} ${item.enabled === false ? "text-pg-muted" : "text-pg-secondary-ink"}`}><span className={`h-2.5 w-2.5 rounded-full ${item.enabled === false ? "bg-pg-border" : "bg-pg-secondary shadow-[0_0_9px_rgba(59,167,242,.5)]"}`} /></button>
              <button onClick={() => onAddChild(item.id)} title="Add submenu" className={iconButton}><FolderPlus size={14} /></button>
              <button onClick={() => window.confirm(`Delete ${item.label} and its submenu pages?`) && onDeleteMenu(item.id)} title="Delete menu" className={`${iconButton} hover:bg-red-50 hover:text-red-500`}><Trash2 size={13} /></button>
            </div>
            {isExpanded && <div className="ml-3 space-y-1 origin-top border-l border-pg-primary/10 py-1 pl-3 animate-[pullDown_1.1s_ease-out_both] motion-reduce:animate-none">
              {(item.items || []).map(child => <div key={child.id} {...dragProps({ kind: "child", id: child.id, pageRef: { parentId: item.id, childId: child.id } }, data => data.kind === "child" && onMoveChild(data.id, item.id, child.id), child.id)} className={`group flex items-center gap-1 rounded-lg pr-1 ${over === child.id ? "ring-2 ring-pg-secondary" : ""} ${selected.childId === child.id ? "bg-pg-bg" : "hover:bg-pg-bg-soft"}`}>
                <Mover onUp={() => onShiftChild(item.id, child.id, -1)} onDown={() => onShiftChild(item.id, child.id, 1)} />
                <button onClick={() => onSelectChild(item.id, child.id)} className={`min-w-0 flex-1 truncate px-2 py-2 text-left text-[11px] ${selected.childId === child.id ? "font-bold text-pg-secondary-ink" : "text-pg-muted"}`}><span className="inline-flex items-center gap-1.5">{child.label}<CodeTag item={child} /></span></button>
                <button onClick={() => onToggleChild(item.id, child.id, child.enabled === false)} title="Toggle submenu visibility" className={`${iconButton} ${child.enabled === false ? "text-pg-muted" : "text-pg-secondary-ink"}`}><span className={`h-2 w-2 rounded-full ${child.enabled === false ? "bg-pg-border" : "bg-pg-secondary"}`} /></button>
                <button onClick={() => window.confirm(`Delete ${child.label}?`) && onDeleteChild(item.id, child.id)} title="Delete submenu" className={`${iconButton} opacity-60 group-hover:opacity-100`}><Trash2 size={12} /></button>
              </div>)}
              {!item.items?.length && <p className="px-2 py-2 text-[10px] text-pg-muted">No submenu pages — drag one here</p>}
            </div>}
          </section>;
        })}
        {!busy && !menu.length && <p className="rounded-lg bg-pg-bg-soft p-3 text-[11px] text-pg-muted">No menus yet. Add your first menu.</p>}
      </nav>
          </div>}
        </div>
        <button type="button" onClick={()=>{onView?.("homepage");onClose?.()}} aria-current={view==="homepage"?"page":undefined} className="mb-2 flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-3 text-left text-xs font-bold text-pg-primary"><Layers3 size={17}/> Homepage</button>
        <button type="button" onClick={()=>{onView?.("interns");onClose?.()}} aria-current={view==="interns"?"page":undefined} className="mb-2 flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-3 text-left text-xs font-bold text-pg-primary"><Layers3 size={17}/> Intern Management</button>
        <button onClick={() => { onView?.("sound"); onClose?.(); }} aria-current={view === "sound" ? "page" : undefined} className={`mb-2 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-xs font-bold text-pg-primary transition ${view === "sound" ? "border-pg-secondary/30 bg-pg-bg shadow-[0_5px_18px_rgba(59,167,242,.06)]" : "border-pg-primary/10 bg-white hover:border-pg-secondary/30 hover:bg-pg-bg-soft"}`}><Volume2 size={17} className="text-pg-secondary-ink" /><span className="flex-1">Click Sound</span></button>
        <button onClick={() => { onView?.("care"); onClose?.(); }} aria-current={view === "care" ? "page" : undefined} className={`mb-2 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-xs font-bold text-pg-primary transition ${view === "care" ? "border-pg-secondary/30 bg-pg-bg shadow-[0_5px_18px_rgba(59,167,242,.06)]" : "border-pg-primary/10 bg-white hover:border-pg-secondary/30 hover:bg-pg-bg-soft"}`}><Bot size={17} className="text-pg-secondary-ink" /><span className="flex-1">AI assistant</span></button>
        <button onClick={() => { onView?.("policies"); onClose?.(); }} aria-current={view === "policies" ? "page" : undefined} className={`mb-2 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-xs font-bold text-pg-primary transition ${view === "policies" ? "border-pg-secondary/30 bg-pg-bg shadow-[0_5px_18px_rgba(59,167,242,.06)]" : "border-pg-primary/10 bg-white hover:border-pg-secondary/30 hover:bg-pg-bg-soft"}`}><FileText size={17} className="text-pg-secondary-ink" /><span className="flex-1">Policies</span></button>
        <button onClick={() => { onView?.("users"); onClose?.(); }} aria-current={view === "users" ? "page" : undefined} className={`mb-2 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-xs font-bold text-pg-primary transition ${view === "users" ? "border-pg-secondary/30 bg-pg-bg shadow-[0_5px_18px_rgba(59,167,242,.06)]" : "border-pg-primary/10 bg-white hover:border-pg-secondary/30 hover:bg-pg-bg-soft"}`}><Users size={17} className="text-pg-secondary-ink" /><span className="flex-1">Users</span></button><button onClick={() => { onView?.("messages"); onClose?.(); }} aria-current={view === "messages" ? "page" : undefined} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-xs font-bold text-pg-primary transition ${view === "messages" ? "border-pg-secondary/30 bg-pg-bg shadow-[0_5px_18px_rgba(59,167,242,.06)]" : "border-pg-primary/10 bg-white hover:border-pg-secondary/30 hover:bg-pg-bg-soft"}`}><MessageSquare size={17} className="text-pg-secondary-ink" /><span className="flex-1">Messages</span>{unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-pg-accent px-1.5 text-[10px] font-extrabold text-white" aria-label={`${unread} unread`}>{unread > 99 ? "99+" : unread}</span>}</button>
      </div>
      <button type="button" onClick={() => { onView?.("security"); onClose?.(); }} aria-current={view === "security" ? "page" : undefined} className={`mt-3 shrink-0 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-xs font-bold text-pg-primary transition ${view === "security" ? "border-pg-secondary/30 bg-pg-bg shadow-[0_5px_18px_rgba(59,167,242,.06)]" : "border-pg-primary/10 bg-white hover:border-pg-secondary/30 hover:bg-pg-bg-soft"}`}><ShieldCheck size={17} className="text-pg-secondary-ink" /><span className="flex-1">Account security</span></button>
      <div className="mt-3 shrink-0 border-t border-pg-primary/10 pt-4"><div className="flex items-center gap-2 px-2 text-[10px] text-pg-muted"><ShieldCheck size={15} className="text-pg-secondary-ink" />Secure admin session</div><button onClick={onLogout} className="mt-3 flex w-full items-center gap-2 rounded-xl border border-pg-primary/10 px-3 py-3 text-left text-xs text-pg-muted transition hover:border-pg-secondary/30 hover:bg-pg-bg-soft"><LogOut size={15} />Sign out</button></div>
    </aside>
  );
}


