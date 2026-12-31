"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CheckCheck, ExternalLink, Inbox, Mail, MailOpen, Phone, RefreshCw, Search, Trash2 } from "lucide-react";
import { useShredder } from "./MessageShredder";
import { request } from "../../api";

const FILTERS = [["all", "All"], ["unread", "Unread"], ["popup", "Popup forms"], ["form", "Page forms"], ["contact", "Contact"], ["user", "User"]];
const CHANNEL = { popup: ["Popup form", "bg-pg-bg text-pg-primary"], form: ["Page form", "bg-pg-bg text-pg-secondary-ink"], contact: ["Contact form", "bg-[#fff3e0] text-[#b36a00]"] };
const when = value => (value ? new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "");
const senderOf = message => message.name || message.email || message.phone || "Anonymous visitor";
const sourceOf = message => message.popupName ? `Popup: ${message.popupName}` : message.formName || "Form";
const isTicket = message => message.formName?.startsWith("Support ticket ");
const answersOf = message => (message.answers || []).filter(answer => !(isTicket(message) && answer.label === "Chat")); // old tickets stored the chat
const channelOf = message => isTicket(message) ? ["Talk to human", CHANNEL.contact[1]] : CHANNEL[message.channel] || CHANNEL.form;
const previewOf = message => answersOf(message).slice().sort((a, b) => b.value.length - a.value.length)[0]?.value || "";

function relative(value) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)}h ago`;
  if (minutes < 10080) return `${Math.round(minutes / 1440)}d ago`;
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function MessagesPanel({ token, onUnreadChange }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [totals, setTotals] = useState({ unread: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState("");
  const loadId = useRef(0);
  const [selected, select] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const pending = loading || deleting || query !== search.trim();
  const allChecked = messages.length > 0 && selected.length === messages.length;
  const clearSelection = () => { select([]); };
  const [selecting, setSelecting] = useState(false);
  const trashLabel = !selecting ? "Select messages to delete" : selected.length ? "Delete selected messages (" + selected.length + ")" : "Cancel selection";
  function exitSelection() { clearSelection(); setSelecting(false); }
  function handleInboxTrash() {
    if (deleting) return;
    if (!selecting) {
      clearSelection();
      setSelecting(true);
      if (window.innerWidth < 1024) setOpenId("");
    } else if (selected.length) {
      deleteSelected();
    } else exitSelection();
  }
  function toggleMessage(id) {
    select(ids => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]);
  }
  async function deleteSelected(targets = selected) {
    if (pending || !targets.length) return;
    const ids = targets.slice();
    setDeleting(true);
    setError("");
    try {
      const result = await request("/admin/messages/trash", {
        method: "POST", token, body: JSON.stringify({ ids })
      });
      if (!Number.isInteger(result.deleted)) throw Error("Could not confirm deletion. Refresh the inbox.");
      exitSelection();
      setOpenId(id => ids.includes(id) ? "" : id);
      setMessages(list => list.filter(item => !ids.includes(item.id)));
      shred(result, ids);
      await refresh();
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); }
  }

  useEffect(() => { const timer = setTimeout(() => setQuery(search.trim()), 300); return () => clearTimeout(timer); }, [search]);

  const load = useCallback(async (silent = false) => {
    const id = ++loadId.current;
    if (!silent) setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter === "unread") params.set("unread", "1");
      else if (filter !== "all") params.set("channel", filter);
      if (query) params.set("q", query);
      const data = await request(`/admin/messages?${params}`, { token });
      if (id !== loadId.current) return;
      select(ids => ids.filter(id => data.messages?.some(m => m.id === id)));
      setMessages(data.messages || []); setTotals({ unread: data.unread || 0, total: data.total || 0 }); onUnreadChange?.(data.unread || 0); setError("");
    } catch (err) { if (id === loadId.current) setError(err.message); }
    finally { if (id === loadId.current) setLoading(false); }
  }, [filter, query, token, onUnreadChange]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const timer = setInterval(() => load(true), 45000); return () => clearInterval(timer); }, [load]);

  const current = messages.find(message => message.id === openId);
  const setRead = useCallback(async (message, read) => {
    setMessages(list => list.map(item => (item.id === message.id ? { ...item, read } : item)));
    if (message.read !== read) { const unread = Math.max(0, totals.unread + (read ? -1 : 1)); setTotals(old => ({ ...old, unread })); onUnreadChange?.(unread); }
    try { await request(`/admin/messages/${message.id}`, { method: "PATCH", token, body: JSON.stringify({ read }) }); }
    catch (err) { setError(err.message); load(true); }
  }, [token, onUnreadChange, load, totals.unread]);

  const open = message => { setOpenId(message.id); if (!message.read) setRead(message, true); };
  const { shred, overlay, refresh } = useShredder(token, load, setError);
  function remove(message) { deleteSelected([message.id]); }
  async function markAll() {
    try { await request("/admin/messages/mark-all-read", { method: "POST", token }); await load(true); }
    catch (err) { setError(err.message); }
  }

  const empty = useMemo(() => query ? "No messages match your search." : filter === "all" ? "No messages yet. When a visitor sends a contact form or a popup form, it appears here." : "No messages in this view.", [query, filter]);
  const pill = active => `rounded-full px-3.5 py-2 text-[11px] font-bold transition ${active ? "bg-pg-primary text-white" : "bg-white text-pg-muted hover:bg-pg-bg hover:text-pg-secondary-ink"}`;

  return <section aria-label="Messages" className="space-y-4">
    {overlay}
    <div className="flex flex-wrap items-center gap-2">
      {FILTERS.map(([id, label]) => <button key={id} disabled={deleting} onClick={() => { exitSelection(); setFilter(id); setOpenId(""); }} className={pill(filter === id)}>{label}{id === "unread" && totals.unread > 0 ? ` (${totals.unread})` : ""}</button>)}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <label className="relative block max-sm:w-full"><Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pg-muted" /><input value={search} disabled={deleting} onChange={event => { exitSelection(); setSearch(event.target.value); }} placeholder="Search messages" aria-label="Search messages" className="w-full rounded-full border border-pg-primary/10 bg-white py-2 pl-8 pr-3 text-[11px] text-pg-primary outline-none focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10 sm:w-56" /></label>
        <button disabled={deleting} onClick={() => load()} title="Refresh" aria-label="Refresh messages" className="grid h-9 w-9 place-items-center rounded-full bg-white text-pg-muted transition hover:bg-pg-bg hover:text-pg-secondary-ink"><RefreshCw size={14} className={loading ? "animate-spin" : ""} /></button>
        <button type="button" title={trashLabel} aria-label={trashLabel} aria-pressed={selecting}
          onClick={handleInboxTrash} disabled={deleting || (!selecting && (pending || !messages.length)) || (selected.length > 0 && pending)}
          className={"relative grid h-9 w-9 place-items-center rounded-full transition disabled:opacity-50 " +
            (selecting ? "bg-red-600 text-white hover:bg-red-700" : "bg-white text-pg-muted hover:bg-red-50 hover:text-red-700")}>
          <Trash2 size={16} />
          {selecting && selected.length > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-pg-primary px-1.5 text-[10px] font-bold leading-4 text-white">{selected.length}</span>}
        </button>
        <button onClick={markAll} disabled={deleting || !totals.unread} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[11px] font-bold text-pg-muted transition hover:bg-pg-bg hover:text-pg-secondary-ink disabled:opacity-40"><CheckCheck size={14} />Mark all read</button>
      </div>
    </div>
    {error && <p role="alert" className="rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
    <div className="grid gap-4 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
      <div className={`${current ? "hidden lg:block" : ""} max-h-[70vh] overflow-y-auto rounded-2xl border border-pg-primary/10 bg-white`}>
        {selecting && <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-pg-primary/10 bg-white px-3 py-2 text-[11px] font-bold text-pg-primary">
          <label className="flex min-h-9 cursor-pointer items-center gap-2">
            <input type="checkbox" className="h-4 w-4 cursor-pointer accent-[#104b98]" aria-label="Select all displayed messages" disabled={pending}
              ref={el => { if (el) el.indeterminate = selected.length > 0 && !allChecked; }}
              checked={allChecked} onChange={e => { select(e.target.checked ? messages.map(m => m.id) : []); }} />
            {selected.length ? selected.length + " selected" : "Select all shown"}
          </label>
          <button type="button" disabled={deleting} className="ml-auto min-h-9 px-2 text-pg-muted" onClick={exitSelection}>{deleting ? "Deleting…" : "Cancel"}</button>
        </div>}
        {loading && !messages.length ? <p className="p-8 text-center text-xs text-pg-muted">Loading messages…</p>
          : !messages.length ? <div className="p-10 text-center text-xs leading-6 text-pg-muted"><Inbox size={28} className="mx-auto mb-3 text-pg-muted" />{empty}</div>
            : <ul className="divide-y divide-pg-primary/5">{messages.map(message => {
              const [label, tone] = CHANNEL[message.channel] || CHANNEL.form;
              const checked = selected.includes(message.id);
              return <li data-pg-message={message.id} key={message.id} className={checked ? "flex bg-pg-bg" : "flex"}>
                {selecting && <label className="flex w-10 shrink-0 cursor-pointer items-start justify-center pt-4">
                  <input type="checkbox" className="h-4 w-4 cursor-pointer accent-[#104b98]" disabled={pending}
                    aria-label={"Select message from " + senderOf(message) + " " + when(message.createdAt)}
                    checked={checked} onChange={() => toggleMessage(message.id)} />
                </label>}
                <button disabled={deleting || (selecting && pending)} aria-pressed={selecting ? checked : undefined}
                  onClick={() => selecting ? toggleMessage(message.id) : open(message)} className={`${selecting ? "" : "pl-4"} flex min-w-0 flex-1 gap-2 pr-4 py-3.5 text-left transition hover:bg-pg-bg-soft ${openId === message.id ? "bg-pg-bg" : ""}`}>
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${message.read ? "bg-transparent" : "bg-pg-secondary shadow-[0_0_9px_rgba(59,167,242,.55)]"}`} aria-label={message.read ? "Read" : "Unread"} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2"><span className={`truncate text-xs ${message.read ? "font-semibold text-pg-ink" : "font-extrabold text-pg-primary"}`}>{senderOf(message)}</span><span className="shrink-0 text-[10px] text-pg-muted">{relative(message.createdAt)}</span></span>
                  <span className="mt-1 block truncate text-[11px] text-pg-muted">{previewOf(message)}</span>
                  <span className="mt-1.5 flex items-center gap-2"><span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${tone}`}>{label}</span><span className="truncate text-[10px] text-pg-muted">{sourceOf(message)}</span></span>
                </span></button></li>;
            })}</ul>}
      </div>
      <div className={`${current ? "" : "hidden lg:block"} rounded-2xl border border-pg-primary/10 bg-white`}>
        {!current ? <div className="grid min-h-[260px] place-items-center p-10 text-center text-xs text-pg-muted"><div><MailOpen size={28} className="mx-auto mb-3 text-pg-muted" />Select a message to read it.</div></div> : <article className="p-5 sm:p-7">
          <button onClick={() => setOpenId("")} className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-pg-secondary-ink lg:hidden"><ArrowLeft size={14} />Back to messages</button>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0"><h2 className="break-words text-xl font-extrabold tracking-[-0.5px] text-pg-primary">{senderOf(current)}</h2>
              <p className="mt-1 text-[11px] text-pg-muted">{when(current.createdAt)}</p></div>
            <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${channelOf(current)[1]}`}>{channelOf(current)[0]}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
            {current.email && <a href={`mailto:${current.email}`} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 font-semibold text-pg-ink hover:bg-pg-bg"><Mail size={13} />{current.email}</a>}
            {current.phone && <a href={`tel:${current.phone}`} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 font-semibold text-pg-ink hover:bg-pg-bg"><Phone size={13} />{current.phone}</a>}
          </div>
          <dl className="mt-5 divide-y divide-pg-primary/5 rounded-xl border border-pg-primary/10">
            {answersOf(current).map((answer, index) => <div key={index} className="grid gap-1 px-4 py-3 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-4"><dt className="text-[11px] font-bold text-pg-muted">{answer.label}</dt><dd className="whitespace-pre-wrap break-words text-xs leading-6 text-pg-primary">{answer.value}</dd></div>)}
          </dl>
          <div className="mt-4 space-y-1 text-[11px] text-pg-muted">
            <p><b className="text-pg-muted">Sent from:</b> {sourceOf(current)}</p>
            {current.pagePath && <p className="flex items-center gap-1"><b className="text-pg-muted">Page:</b> <a href={current.pagePath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-pg-secondary-ink hover:underline">{current.pagePath}<ExternalLink size={11} /></a></p>}
          </div>
          <div className="mt-6 flex flex-wrap gap-2 border-t border-pg-primary/10 pt-4">
            {current.email && <a href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.formName || "your message"}`)}`} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-primary px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><Mail size={13} />Reply by email</a>}
            <button onClick={() => setRead(current, !current.read)} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-bg px-4 py-2.5 text-[11px] font-bold text-pg-ink transition hover:bg-pg-bg"><MailOpen size={13} />{current.read ? "Mark as unread" : "Mark as read"}</button>
            <button disabled={deleting || selecting} onClick={() => remove(current)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-4 py-2.5 text-[11px] font-bold text-red-500 transition hover:bg-red-100"><Trash2 size={13} />Delete</button>
          </div>
        </article>}
      </div>
    </div>
  </section>;
}
