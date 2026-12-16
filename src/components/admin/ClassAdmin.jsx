"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, FolderPlus, Trash2 } from "lucide-react";
import { request } from "../../api";
import VideoForm from "./VideoForm";
const blank = (menuId = "") => ({ title: "", language: "", description: "", tagsText: "", poster: "", menuId, access: "free", price: "", accessDays: "" });
const card = "rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6";
const field = "w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const iconBtn = "grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary ring-1 ring-pg-primary/10 hover:ring-pg-secondary disabled:opacity-30";

function MenuRow({ menu, first, last, onRename, onMove, onRemove }) {
  const [text, setText] = useState(menu.label);
  useEffect(() => setText(menu.label), [menu.label]);
  const commit = () => { const next = text.trim(); if (!next) setText(menu.label); else if (next !== menu.label) onRename(menu, next); };
  return <li className="flex items-center gap-2 rounded-xl bg-pg-bg-soft p-2">
    <input value={text} maxLength={80} onChange={e => setText(e.target.value)} onBlur={commit} onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()} className={`${field} !py-2`} aria-label="Menu name" />
    <button type="button" disabled={first} onClick={() => onMove(menu, -1)} className={iconBtn} aria-label="Move up"><ArrowUp size={14} /></button>
    <button type="button" disabled={last} onClick={() => onMove(menu, 1)} className={iconBtn} aria-label="Move down"><ArrowDown size={14} /></button>
    <button type="button" onClick={() => onRemove(menu)} className={`${iconBtn} !text-red-600`} aria-label="Delete menu"><Trash2 size={14} /></button>
  </li>;
}

/** Admin for the "Classes" section of the Courses page: sidebar menus + the classes (videos) inside them. */
export default function ClassAdmin({ token }) {
  const [menus, setMenus] = useState([]);
  const [videos, setVideos] = useState([]);
  const [draft, setDraft] = useState(blank());
  const [round, setRound] = useState(0); // new key resets the upload pills
  const [filter, setFilter] = useState("all");
  const [menuName, setMenuName] = useState("");
  const [status, setStatus] = useState("");
  const load = () => Promise.all([request("/learn/class-menus"), request("/learn/videos")]).then(([m, v]) => { setMenus(m); setVideos(v); }).catch(e => setStatus(e.message));
  useEffect(() => { load(); }, []);
  const call = (path, method, body) => request(`/admin/courses${path}`, { method, token, body: body && JSON.stringify(body) });
  const reset = next => { setDraft(next); setRound(n => n + 1); };
  const labelOf = id => menus.find(m => m._id === id)?.label || "No menu";
  const countOf = id => videos.filter(v => v.menuId === id).length;
  const chip = active => `rounded-full border px-4 py-1.5 text-[11px] font-bold ${active ? "border-pg-primary bg-pg-primary text-white" : "bg-white"}`;

  const addMenu = async event => {
    event.preventDefault();
    const label = menuName.trim();
    if (!label) return setStatus("Please type a name for the menu.");
    if (menus.some(m => m.label.toLowerCase() === label.toLowerCase())) return setStatus("A menu with this name already exists.");
    try { const menu = await call("/class-menus", "POST", { label }); setMenuName(""); setStatus(`“${label}” added.`); if (!draft.menuId) setDraft(d => ({ ...d, menuId: menu._id })); load(); } catch (e) { setStatus(e.message); }
  };
  const renameMenu = (menu, label) => call(`/class-menus/${menu._id}`, "PUT", { label }).then(() => { setStatus("Menu renamed."); load(); }).catch(e => setStatus(e.message));
  const moveMenu = (menu, step) => {
    const ids = menus.map(m => m._id), i = ids.indexOf(menu._id), j = i + step;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setMenus(ids.map(id => menus.find(m => m._id === id)));
    call("/class-menus/reorder", "PUT", { ids }).catch(e => { setStatus(e.message); load(); });
  };
  const removeMenu = menu => {
    const n = countOf(menu._id);
    if (!window.confirm(`Delete the “${menu.label}” menu?${n ? ` Its ${n} class${n === 1 ? "" : "es"} will stay under “All classes” until you move them to another menu.` : ""}`)) return;
    call(`/class-menus/${menu._id}`, "DELETE").then(() => { if (filter === menu._id) setFilter("all"); if (draft.menuId === menu._id) setDraft(d => ({ ...d, menuId: "" })); load(); }).catch(e => setStatus(e.message));
  };

  const submit = async event => {
    event.preventDefault();
    if (!draft.menuId) return setStatus("Choose a class menu first (add one above if there is none).");
    if (!draft._id && !draft.publicId) return setStatus("Please upload the class video first.");
    const { _id, tagsText, price, accessDays, ...rest } = draft;
    try {
      await call(_id ? `/videos/${_id}` : "/videos", _id ? "PUT" : "POST", { ...rest, price: Number(price), accessDays: Number(accessDays), tags: tagsText.split(",").map(t => t.trim()).filter(Boolean) });
      reset(blank(draft.menuId)); setStatus(_id ? "Class updated." : "Class added."); load();
    } catch (e) { setStatus(e.message); }
  };
  const edit = v => { reset({ ...blank(), ...v, menuId: v.menuId || "", tagsText: (v.tags || []).join(", ") }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const remove = v => window.confirm(`Delete "${v.title}"?`) && call(`/videos/${v._id}`, "DELETE").then(load).catch(e => setStatus(e.message));
  const shown = videos.filter(v => filter === "all" || v.menuId === filter);

  return <div className="space-y-6">
    <section className={card}>
      <h3 className="text-sm font-bold text-pg-primary">Class menus</h3>
      <p className="mt-1 text-[11px] text-pg-muted">These appear in the left sidebar of the Classes section on the Courses page.</p>
      <form onSubmit={addMenu} className="mt-4 flex flex-wrap items-center gap-3">
        <input value={menuName} maxLength={80} onChange={e => setMenuName(e.target.value)} placeholder="e.g. Web development" className={`${field} min-w-[220px] flex-1`} aria-label="New menu name" />
        <button className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white"><FolderPlus size={16} />Add menu</button>
      </form>
      {menus.length > 0 && <ul className="mt-4 grid gap-2 lg:grid-cols-2">{menus.map((m, i) => <MenuRow key={m._id} menu={m} first={i === 0} last={i === menus.length - 1} onRename={renameMenu} onMove={moveMenu} onRemove={removeMenu} />)}</ul>}
    </section>

    <form onSubmit={submit} className={card}>
      <h3 className="text-sm font-bold text-pg-primary">{draft._id ? "Edit class" : "Add class"}</h3>
      <VideoForm key={round} draft={draft} setDraft={setDraft} token={token} menus={menus} />
      {status && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs">{status}</p>}
      <button className="mt-5 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white">{draft._id ? "Update class" : "Add class"}</button>
      {draft._id && <button type="button" onClick={() => reset(blank(draft.menuId))} className="ml-3 text-xs font-bold text-pg-muted">Cancel edit</button>}
    </form>

    <section className={card}>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} className={chip(filter === "all")}>All ({videos.length})</button>
        {menus.map(m => <button type="button" key={m._id} onClick={() => setFilter(m._id)} className={chip(filter === m._id)}>{m.label} ({countOf(m._id)})</button>)}
      </div>
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No classes here yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map(v => <article key={v._id} className="overflow-hidden rounded-2xl border bg-pg-bg-soft">
          <div className="aspect-video bg-pg-night">{v.poster && <img src={v.poster} alt="" className="h-full w-full object-contain" />}</div>
          <div className="p-3.5 text-[11px]">
            <span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{labelOf(v.menuId)}</span>
            <h4 className="text-sm font-bold text-pg-primary">{v.title}</h4>
            <p className="text-pg-muted">{v.language} | {v.access === "paid" ? `₹${v.price}, ${v.accessDays} days` : "Free"}</p>
            <div className="mt-3 flex gap-4 font-bold"><button type="button" onClick={() => edit(v)} className="text-pg-primary">Edit</button><button type="button" onClick={() => remove(v)} className="text-red-600">Delete</button></div>
          </div>
        </article>)}</div>}
    </section>
  </div>;
}
