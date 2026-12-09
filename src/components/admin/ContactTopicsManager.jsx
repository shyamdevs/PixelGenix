"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { uid } from "./pageBuilder";
import { DEFAULT_CONTACT_TOPICS } from "../public/contact/contactConfig";

const field = "w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const iconBtn = "grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-pg-primary/10 transition hover:bg-pg-bg disabled:opacity-30";

/** Admin list for the Contact Us page: the choices of the "What is it about?" drop-down in the contact form.
 *  Saved as pageContent.contactTopics. While nothing is saved, the default options are shown on the website (and here). */
export default function ContactTopicsManager({ items = [], onChange }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const usingDefaults = items.length === 0;
  const list = usingDefaults ? DEFAULT_CONTACT_TOPICS : items;
  const commit = (next, message) => { onChange(next); if (message) setNotice(message); setError(""); };

  const add = event => {
    event.preventDefault();
    const label = draft.trim();
    if (!label) { setError("Please type the option first."); return; }
    if (list.some(item => item.label.trim().toLowerCase() === label.toLowerCase())) { setError("This option already exists."); return; }
    commit([...list, { id: uid(), label }], "Option added at the end. Click “Save page” to publish.");
    setDraft("");
  };
  const rename = (id, label) => commit(list.map(item => (item.id === id ? { ...item, label } : item)), "Changed. Click “Save page” to publish.");
  const remove = item => {
    if (list.length <= 1) { setError("Keep at least one option."); return; }
    if (!window.confirm(`Remove “${item.label}” from the list?`)) return;
    commit(list.filter(entry => entry.id !== item.id), "Option removed. Click “Save page” to publish.");
  };
  const move = (index, step) => {
    const next = [...list];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    commit(next, "Order changed. Click “Save page” to publish.");
  };
  const reset = () => {
    if (!window.confirm("Go back to the default options? Your own options will be removed.")) return;
    commit([], "Default options restored. Click “Save page” to publish.");
  };

  return <div className="space-y-6">
    <form onSubmit={add} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">ADD OPTION</p>
      <p className="mt-1 text-[11px] text-pg-muted">These are the choices visitors see under “What is it about?” in the contact form, in the order below. The text of the chosen option arrives with every message in Admin &gt; Messages.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <input value={draft} maxLength={80} onChange={event => { setDraft(event.target.value); setError(""); }} placeholder="e.g. E-commerce website" aria-label="New option" className={`${field} min-w-[220px] flex-1`} />
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={16} />Add option</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">OPTIONS · {list.length}</p>
        {!usingDefaults && <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><RotateCcw size={13} />Restore default options</button>}
      </div>
      {usingDefaults && <p className="mt-3 rounded-xl border border-dashed border-pg-primary/20 p-3 text-[11px] text-pg-muted">You have not saved your own options yet, so these default options are shown on the website. Edit, remove or add any of them to make the list your own.</p>}
      <ul className="mt-4 space-y-2.5">
        {list.map((item, index) => <li key={item.id} className="flex items-center gap-2">
          <span className="w-6 shrink-0 text-center font-mono text-[10px] font-bold text-pg-muted">{index + 1}</span>
          <input value={item.label} maxLength={80} onChange={event => rename(item.id, event.target.value)} aria-label={`Option ${index + 1}`} className={field} />
          <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className={iconBtn}><ArrowUp size={15} /></button>
          <button type="button" onClick={() => move(index, 1)} disabled={index === list.length - 1} aria-label="Move down" className={iconBtn}><ArrowDown size={15} /></button>
          <button type="button" onClick={() => remove(item)} aria-label={`Remove ${item.label}`} className={`${iconBtn} text-[#b13d32]`}><Trash2 size={15} /></button>
        </li>)}
      </ul>
    </section>
  </div>;
}
