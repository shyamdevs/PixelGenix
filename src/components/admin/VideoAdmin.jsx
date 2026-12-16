"use client";
import { useEffect, useState } from "react";
import { request } from "../../api";
import VideoForm from "./VideoForm";
const blank = { title: "", language: "", description: "", tagsText: "", poster: "", category: "it", access: "free", price: "", accessDays: "" };
const card = "rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6";

export default function VideoAdmin({ token }) {
  const [videos, setVideos] = useState([]);
  const [draft, setDraft] = useState(blank);
  const [round, setRound] = useState(0); // new key resets the upload pills
  const [filter, setFilter] = useState("all");
  const [status, setStatus] = useState("");
  const load = () => request("/learn/videos").then(setVideos).catch(e => setStatus(e.message));
  useEffect(() => { load(); }, []);
  const call = (path, method, body) => request(`/admin/courses/videos${path}`, { method, token, body: body && JSON.stringify(body) });
  const reset = next => { setDraft(next); setRound(n => n + 1); };
  const submit = async event => {
    event.preventDefault();
    if (!draft._id && !draft.publicId) return setStatus("Please upload the video first.");
    const { _id, tagsText, price, accessDays, ...rest } = draft;
    try {
      await call(_id ? `/${_id}` : "", _id ? "PUT" : "POST", { ...rest, price: Number(price), accessDays: Number(accessDays), tags: tagsText.split(",").map(t => t.trim()).filter(Boolean) });
      reset(blank); setStatus(_id ? "Video updated." : "Video added."); load();
    } catch (e) { setStatus(e.message); }
  };
  const edit = v => { reset({ ...blank, ...v, tagsText: (v.tags || []).join(", ") }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const remove = v => window.confirm(`Delete "${v.title}"?`) && call(`/${v._id}`, "DELETE").then(load).catch(e => setStatus(e.message));
  return <div className="space-y-6">
    <form onSubmit={submit} className={card}>
      <h3 className="text-sm font-bold text-pg-primary">{draft._id ? "Edit video" : "Add video"}</h3>
      <VideoForm key={round} draft={draft} setDraft={setDraft} token={token} />
      {status && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs">{status}</p>}
      <button className="mt-5 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white">{draft._id ? "Update video" : "Add video"}</button>
      {draft._id && <button type="button" onClick={() => reset(blank)} className="ml-3 text-xs font-bold text-pg-muted">Cancel edit</button>}
    </form>
    <section className={card}>
      <div className="flex flex-wrap gap-2">{[["all", "All"], ["it", "IT"], ["non-it", "Non-IT"]].map(([key, text]) =>
        <button key={key} onClick={() => setFilter(key)} className={`rounded-full border px-4 py-1.5 text-[11px] font-bold ${filter === key ? "bg-pg-primary text-white" : "bg-white"}`}>{text} ({videos.filter(v => key === "all" || v.category === key).length})</button>)}</div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{videos.filter(v => filter === "all" || v.category === filter).map(v => <article key={v._id} className="overflow-hidden rounded-2xl border bg-pg-bg-soft">
        <div className="aspect-video bg-pg-night">{v.poster && <img src={v.poster} alt="" className="h-full w-full object-contain" />}</div>
        <div className="p-3.5 text-[11px]">
          <h4 className="text-sm font-bold text-pg-primary">{v.title}</h4>
          <p className="text-pg-muted">{v.language} | {v.access === "paid" ? `₹${v.price}, ${v.accessDays} days` : "Free"}</p>
          <div className="mt-3 flex gap-4 font-bold"><button onClick={() => edit(v)} className="text-pg-primary">Edit</button><button onClick={() => remove(v)} className="text-red-600">Delete</button></div>
        </div>
      </article>)}</div>
    </section>
  </div>;
}
