"use client";
import { useEffect, useState } from "react";
import { request } from "../../api";
import SchemaFields from "./SchemaFields";
import { courseSchema, cardFields } from "./courseSchema";
import CourseCard from "../public/courses/CourseCard";
const card = "rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6";
const empty = { name: "", category: "it", languages: "", page: {} };
const box = "rounded-lg border p-2 text-xs", btn = "rounded-lg bg-pg-primary px-3 py-2 text-xs text-white";

export default function CourseManager({ token, category }) {
  const blank = { ...empty, category: category || "it" };
  const noun = category === "it" ? "IT" : category === "non-it" ? "Non-IT" : "";
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState(blank);
  const [filter, setFilter] = useState("all");
  const load = () => request("/learn/courses").then(setCourses).catch(e => setStatus(e.message));
  useEffect(() => { load(); }, []);
  const call = (path, method, body) => request(`/admin/courses${path}`, { method, token, body: body && JSON.stringify(body) });
  const save = async event => {
    event.preventDefault();
    try {
      await call(draft._id ? `/${draft._id}` : "", draft._id ? "PUT" : "POST", { ...draft, category: category || draft.category, languages: draft.languages.split(",").map(x => x.trim()).filter(Boolean) });
      setDraft(blank); setStatus("Course saved."); load();
    } catch (e) { setStatus(e.message); }
  };
  const edit = c => { setDraft({ ...c, languages: c.languages.join(", "), page: c.page || {} }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const shown = courses.filter(c => category ? c.category === category : filter === "all" || c.category === filter);
  const remove = path => window.confirm("Delete this?") && call(path, "DELETE").then(load).catch(e => setStatus(e.message));
  return <div className="space-y-4">
    <form onSubmit={save} className="space-y-3 rounded-xl bg-white p-4">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
        <div key={draft._id || courses.length}>
          <label className="block text-xs">Course name<input required className={`${box} mt-1 w-full`} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
          {!category && <label className="mt-2 block text-xs">Section<select className={`${box} mt-1 w-full`} value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })}><option value="it">IT courses</option><option value="non-it">Non-IT courses</option></select></label>}
          <label className="mt-2 block text-xs">Languages<input required placeholder="Hindi, English" className={`${box} mt-1 w-full`} value={draft.languages} onChange={e => setDraft({ ...draft, category: category || draft.category, languages: e.target.value })} /></label>
          <SchemaFields fields={cardFields} value={draft.page} token={token} onChange={update => setDraft(d => ({ ...d, page: update(d.page) }))} />
        </div>
        <div className="lg:sticky lg:top-4"><CourseCard course={{ name: draft.name || "Course name", page: draft.page }} /></div>
      </div>
      {courseSchema.map(([title, fields]) => <details key={`${draft._id}-${title}`} className="rounded-lg border p-3">
        <summary className="cursor-pointer text-sm font-bold">{title}</summary>
        <SchemaFields fields={fields} value={draft.page} token={token} onChange={update => setDraft(d => ({ ...d, page: update(d.page) }))} />
      </details>)}
      <button className={btn}>{draft._id ? "Save changes" : `Add ${noun} course`.replace("  ", " ")}</button>
      {draft._id && <button type="button" onClick={() => setDraft(blank)} className="ml-3 text-xs">Cancel</button>}
    </form>
    <p role="status" className="text-xs">{status}</p>
    <section className={card}>
      <h2 className="text-sm font-bold text-pg-primary">Saved {noun} courses</h2>
      {!category && <div className="mt-3 flex flex-wrap gap-2">{[["all", "All"], ["it", "IT"], ["non-it", "Non-IT"]].map(([key, text]) =>
        <button type="button" key={key} onClick={() => setFilter(key)} className={`rounded-full border px-4 py-1.5 text-[11px] font-bold ${filter === key ? "border-pg-primary bg-pg-primary text-white" : "bg-white"}`}>{text} ({courses.filter(c => key === "all" || c.category === key).length})</button>)}</div>}
      {shown.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No courses here yet. Add one using the form above.</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map(c => <article key={c._id} className="overflow-hidden rounded-2xl border bg-pg-bg-soft">
          <div className="aspect-video bg-pg-night">{c.page?.image && <img src={c.page.image} alt="" className="h-full w-full object-contain" />}</div>
          <div className="p-3.5 text-[11px]">
            <h4 className="text-sm font-bold text-pg-primary">{c.name}</h4>
            <p className="text-pg-muted">{(c.languages || []).join(", ")} | {c.page?.fee ? `₹${c.page.fee}` : "Free"}</p>
            <div className="mt-3 flex gap-4 font-bold"><button type="button" onClick={() => edit(c)} className="text-pg-primary">Edit</button><button type="button" onClick={() => remove(`/${c._id}`)} className="text-red-600">Delete</button></div>
          </div>
        </article>)}</div>}
    </section>
  </div>;
}
