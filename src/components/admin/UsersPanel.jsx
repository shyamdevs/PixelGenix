"use client";
import { useCallback, useEffect, useState } from "react";
import { request } from "../../api";

const esc = v => String(v ?? "").replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function openInvoice(p, u) {
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`<title>Invoice ${esc(p.orderId)}</title><body style="font:14px sans-serif;max-width:480px;margin:40px auto"><h2>PIXELGenix IT Solutions</h2><p>Invoice no: ${esc(p._id)}<br>Order: ${esc(p.orderId)}<br>Date: ${new Date(p.date).toLocaleDateString("en-IN")}</p><p>Billed to: ${esc(u.name)}<br>${esc(u.email)}</p><hr><p>${esc(p.title)}</p><h3>Total: ₹${esc(p.amount)}</h3>`);
  w.document.close();
}
const state = u => u.blocked ? "Blocked" : u.deletedAt ? "Deleted" : "Active";
const btn = "rounded-lg border border-pg-primary/15 bg-white px-3 py-2 text-xs font-bold text-pg-primary";

export default function UsersPanel({ token }) {
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(() => request("/admin/users", { token }).then(setUsers).catch(e => setError(e.message)), [token]);
  useEffect(() => { load(); }, [load]);
  const view = id => request(`/admin/users/${id}`, { token }).then(setOpen).catch(e => setError(e.message));
  const act = async action => {
    const reason = action === "delete" ? window.prompt("Why are you deleting this account? The user will see this.") : "";
    if (action === "delete" && !reason?.trim()) return;
    if (action === "block" && !window.confirm("Block this user?")) return;
    try {
      await request(`/admin/users/${open.user._id}/${action}`, { method: "POST", token, body: JSON.stringify({ reason }) });
      await view(open.user._id); load();
    } catch (e) { setError(e.message); }
  };
  const q = query.toLowerCase();
  const list = users.filter(u => (tab === "All" ? !u.deletedAt : state(u) === tab) && `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q));
  const u = open?.user;

  return <div className="space-y-4">
    {error && <p role="alert" className="rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
    <div className="flex flex-wrap gap-2">
      {["All", "Blocked", "Deleted"].map(t => <button key={t} onClick={() => setTab(t)} className={`${btn} ${tab === t ? "!bg-pg-primary !text-white" : ""}`}>{t === "Deleted" ? "Deleted accounts" : t}</button>)}
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, email, number" className="min-w-0 flex-1 rounded-lg border border-pg-primary/15 px-3 text-xs" />
    </div>
    {u && <section className="rounded-2xl border border-pg-primary/10 bg-white p-5 text-xs text-pg-ink">
      <div className="flex items-center gap-3">
        {u.photo ? <img src={u.photo} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-pg-bg text-xl font-bold">{(u.name || u.email)[0].toUpperCase()}</span>}
        <div className="flex-1"><h2 className="text-lg font-bold text-pg-primary">{u.name}</h2><p>{state(u)}</p></div>
        <button onClick={() => setOpen(null)} className={btn}>Close</button>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">{[["Email", u.email], ["Phone", u.phone], ["Gender", u.gender], ["City", u.city], ["Website", u.website], ["About", u.bio], ["Delete reason", u.deletedAt && u.deleteReason]].filter(([k, v]) => v || k !== "Delete reason").map(([k, v]) => <div key={k}><dt className="text-pg-muted">{k}</dt><dd className="break-words font-bold">{v || "Not added"}</dd></div>)}</dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => act(u.blocked ? "unblock" : "block")} className={btn}>{u.blocked ? "Unblock" : "Block"}</button>
        <button onClick={() => act(u.deletedAt ? "recover" : "delete")} className={btn}>{u.deletedAt ? "Recover account" : "Delete account"}</button>
      </div>
      <h3 className="mb-2 mt-5 font-bold">Purchases</h3>
      {open.purchases.length ? open.purchases.map(p => <div key={p._id} className="flex items-center justify-between gap-3 border-t border-pg-primary/10 py-2"><span>{p.title} · ₹{p.amount} · {new Date(p.date).toLocaleDateString("en-IN")}</span><button onClick={() => openInvoice(p, u)} className={btn}>Invoice</button></div>) : <p className="text-pg-muted">No purchases yet.</p>}
    </section>}
    <div className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-white">
      {list.length ? list.map(x => <button key={x._id} onClick={() => view(x._id)} className="flex w-full flex-wrap justify-between gap-2 border-b border-pg-primary/10 px-4 py-3 text-left text-xs hover:bg-pg-bg-soft"><span className="font-bold text-pg-primary">{x.name || "No name"}</span><span className="text-pg-muted">{x.email} · {state(x)}</span></button>) : <p className="p-6 text-center text-xs text-pg-muted">No users here.</p>}
    </div>
  </div>;
}
