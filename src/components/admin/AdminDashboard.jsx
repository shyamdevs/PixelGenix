"use client";

import { useCallback, useEffect, useState } from "react";
import { Menu, Save } from "lucide-react";
import Evaluations from "../credentials/Evaluations";
import HomeEditor from "../home/Editor";
import PolicyPanel from "./PolicyPanel";
import TeamContactPanel from "./TeamContactPanel";
import ClickSoundPanel from "./ClickSoundPanel";
import AdminWorkspaceSidebar from "./AdminWorkspaceSidebar";
import PageContentEditor from "./PageContentEditor";
import UsersPanel from "./UsersPanel";
import AdminSecurity from "./AdminSecurity";
import MessagesPanel from "./MessagesPanel";
import useMenuEditor from "./useMenuEditor";
import { request } from "../../api";

export default function AdminDashboard({ token, onLogout, onCodes }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selected, setSelected] = useState({ parentId: "", childId: "" });
  const [view, setView] = useState("pages"); // "pages" = Menu & page manager, "messages" = received form messages
  const [unread, setUnread] = useState(0);
  const refreshUnread = useCallback(() => request("/admin/messages/unread-count", { token }).then(data => setUnread(data.unread || 0)).catch(() => {}), [token]);
  useEffect(() => { refreshUnread(); const timer = setInterval(refreshUnread, 60000); return () => clearInterval(timer); }, [refreshUnread]);
  const editor = useMenuEditor(token);
  useEffect(() => {
    const currentParent = editor.menu.find(item => item.id === selected.parentId);
    const childExists = !selected.childId || currentParent?.items?.some(child => child.id === selected.childId);
    if ((!currentParent || !childExists) && editor.menu.length) setSelected({ parentId: editor.menu[0].id, childId: "" });
    if (!editor.menu.length && selected.parentId) setSelected({ parentId: "", childId: "" });
  }, [editor.menu, selected.parentId, selected.childId]);
  const parent = editor.menu.find(item => item.id === selected.parentId);
  const active = selected.childId ? parent?.items?.find(item => item.id === selected.childId) : parent;
  const updateMeta = patch => selected.childId
    ? editor.updateChild(selected.parentId, selected.childId, patch)
    : editor.updateMenu(selected.parentId, patch);
  const updateContent = patch => updateMeta({ pageContent: { ...(active?.pageContent || {}), ...patch } });
  const selectParent = id => { setSelected({ parentId: id, childId: "" }); setView("pages"); setMobileOpen(false); };
  const selectChild = (parentId, childId) => { setSelected({ parentId, childId }); setView("pages"); setMobileOpen(false); };
  const moveSection = (drag, destination) => {
    const moved = editor.moveSectionBetweenPages(drag.sourcePage, destination, drag.sectionId);
    if (moved) { setSelected(destination); setView("pages"); setMobileOpen(false); }
  };

  return (
    <div className="min-h-screen bg-pg-bg lg:grid lg:grid-cols-[286px_minmax(0,1fr)]">
      <AdminWorkspaceSidebar menu={editor.menu} selected={selected} busy={editor.busy} view={view} unread={unread} onView={setView}
        mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} onSelectParent={selectParent}
        onSelectChild={selectChild} onAddMenu={() => { const id = editor.addMenu(); setSelected({ parentId: id, childId: "" }); setView("pages"); }} onAddChild={parentId => { const id = editor.addChild(parentId); setSelected({ parentId, childId: id }); setView("pages"); }}
        onDeleteMenu={editor.removeMenu} onDeleteChild={editor.removeChild} onToggleMenu={(id, enabled) => editor.updateMenu(id, { enabled })} onToggleChild={(parentId, id, enabled) => editor.updateChild(parentId, id, { enabled })} onMoveMenu={editor.moveMenu} onShiftMenu={editor.shiftMenu} onMoveChild={editor.moveChild} onShiftChild={editor.shiftChild} onMoveSection={moveSection} onLogout={onLogout} />
      {mobileOpen && <button aria-label="Close workspace navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-pg-navy/35 backdrop-blur-[2px] lg:hidden" />}
      <main className="min-w-0 px-4 pb-8 pt-5 sm:px-7 lg:px-10 lg:pt-9">
        <header className="mb-7 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <button onClick={() => setMobileOpen(true)} className="mt-1 grid h-10 w-10 place-items-center rounded-xl border border-pg-primary/10 bg-white text-pg-primary lg:hidden"><Menu size={19} /></button>
            <div><p className="font-mono text-[9px] font-bold tracking-[1.6px] text-pg-muted">WEBSITE CONTROL</p>
              <h1 className="mt-2 text-[clamp(28px,4vw,42px)] font-extrabold tracking-[-2px] text-pg-primary">{view === "policies" ? "Policies" : view === "security" ? "Account security" : view === "interns" ? "Intern Management" : view === "homepage" ? "Homepage" : view === "care" ? "AI assistant" : view === "sound" ? "Click Sound" : view === "users" ? "Users" : view === "messages" ? "Messages" : "Page content studio"}</h1>
              <p className="mt-2 max-w-2xl text-xs leading-6 text-pg-muted">{view === "policies" ? "Manage the policies linked in your website footer." : view === "security" ? "Manage sign-in, recovery codes and active sessions." : view === "interns" ? "" : view === "homepage" ? "Edit homepage sections. Latest posts come from Blogs." : view === "care" ? "Manage the contact options in PixelGenix Care." : view === "sound" ? "Choose a sound for buttons, links and website project cards." : view === "users" ? "See profiles and purchases, block, delete or recover accounts." : view === "messages" ? "Everything visitors send through your contact forms and popup forms appears here." : "Choose a menu or submenu to manage its page design, content sections and Digital Marketing project showcase."}</p>
            </div>
          </div>
          <a href="/" target="_blank" rel="noreferrer" className="hidden whitespace-nowrap pt-2 text-xs font-bold text-pg-secondary-ink hover:text-pg-primary sm:block">Preview website ↗</a>
        </header>
        {view === "policies" ? <PolicyPanel token={token} /> : view === "security" ? <AdminSecurity onCodes={onCodes} token={token} onLogout={onLogout} /> : view === "interns" ? <Evaluations token={token}/> : view === "homepage" ? <HomeEditor token={token}/> : view === "care" ? <TeamContactPanel token={token} /> : view === "sound" ? <ClickSoundPanel token={token} /> : view === "users" ? <UsersPanel token={token} /> : view === "messages" ? <MessagesPanel token={token} onUnreadChange={setUnread} /> : <>
        {editor.error && <p role="alert" className="mb-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{editor.error}</p>}
        {editor.notice && <p role="status" className="mb-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{editor.notice}</p>}
        {editor.busy ? <div className="rounded-2xl bg-white p-12 text-center text-sm text-pg-muted">Loading workspace…</div> : active ? (
          <PageContentEditor key={`${selected.parentId}-${selected.childId || "parent"}`} item={active} isSubmenu={Boolean(selected.childId)}
            parentLabel={parent?.label} pageRef={selected} token={token} saving={editor.saving} onMetaChange={updateMeta}
            onContentChange={updateContent} onSave={editor.save} />
        ) : <div className="rounded-2xl border border-dashed border-pg-primary/20 bg-white p-12 text-center text-sm text-pg-muted">Add a menu from the Workspace sidebar to start.</div>}
        <footer className="sticky bottom-0 z-20 mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-pg-primary/10 bg-pg-bg/90 py-4 backdrop-blur">
          <span className="text-[11px] text-pg-muted">Save publishes menu structure, page content and Digital Marketing projects to MongoDB.</span>
          <button onClick={editor.save} disabled={editor.saving || editor.busy} className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white shadow-lg shadow-pg-primary/10 transition duration-300 hover:-translate-y-0.5 hover:bg-pg-primary-dark disabled:opacity-50"><Save size={16} />{editor.saving ? "Saving…" : "Save all changes"}</button>
        </footer>
        </>}
      </main>
    </div>
  );
}


