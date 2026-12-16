"use client";
import { useEffect, useRef, useState } from "react";
const wrap = "cd-rise mx-auto max-w-6xl px-5 py-12", title = "mb-6 text-3xl font-extrabold";

function Review({ r }) {
  const [open, setOpen] = useState(false);
  return <article className="w-[85%] shrink-0 snap-start rounded-2xl border bg-white p-6 sm:w-[calc(33.333%-1rem)]">
    <h3 className="font-bold">{r.title}</h3>
    <p className={`mt-3 text-sm leading-7 text-pg-muted ${open ? "" : "line-clamp-4"}`}>{r.text}</p>
    <button onClick={() => setOpen(!open)} className="mt-2 text-sm text-sky-600">{open ? "Read less" : "Read more"}</button>
    <div className="mt-5 flex items-center gap-3 border-t pt-4 font-bold">{r.photo && <img src={r.photo} alt="" className="h-14 w-14 rounded-full object-cover" />}{r.name}</div>
  </article>;
}
export function Reviews({ p }) {
  const track = useRef(null);
  const [pos, setPos] = useState({ index: 0, count: 1 });
  const total = p.reviews?.length || 0;
  const step = () => { const el = track.current; return el.children.length > 1 ? el.children[1].offsetLeft - el.children[0].offsetLeft : el.clientWidth; };
  const update = () => {
    const el = track.current;
    if (!el?.clientWidth) return;
    setPos({ index: Math.round(el.scrollLeft / step()), count: Math.round((el.scrollWidth - el.clientWidth) / step()) + 1 });
  };
  useEffect(() => {
    if (!track.current) return;
    const watcher = new ResizeObserver(update);
    watcher.observe(track.current);
    return () => watcher.disconnect();
  }, [total]);
  if (!total) return null;
  const go = index => track.current.scrollTo({ left: index * step(), behavior: "smooth" });
  const arrow = (dir, icon, name, off) => <button aria-label={name} disabled={off} onClick={() => go(pos.index + dir)}
    className="h-10 w-10 rounded-full bg-sky-500 text-2xl leading-none text-white disabled:cursor-default disabled:bg-gray-300">{icon}</button>;
  return <section className={wrap}><h2 className={title}>{p.reviewHeading || "Reviews from learners"}</h2>
    <div ref={track} onScroll={update} className="flex snap-x snap-mandatory items-start gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {p.reviews.map((r, i) => <Review key={i} r={r} />)}
    </div>
    <div className="mt-6 flex items-center justify-center gap-5">
      {arrow(-1, "‹", "Previous review", pos.index <= 0)}
      <div className="flex flex-wrap justify-center gap-2">{Array.from({ length: pos.count }, (_, i) =>
        <button key={i} aria-label={`Go to review ${i + 1}`} aria-current={i === pos.index} onClick={() => go(i)}
          className={`h-2.5 w-2.5 rounded-full ${i === pos.index ? "bg-sky-600" : "bg-gray-300"}`} />)}</div>
      {arrow(1, "›", "Next review", pos.index >= pos.count - 1)}
    </div>
  </section>;
}
export function Certificates({ p }) {
  const list = p.certificates?.filter(c => c.image) || [];
  if (!list.length) return null;
  return <section className="bg-blue-700 text-white"><div className={wrap}><h2 className={title}>{p.certHeading || "Your certificate"}</h2>
    <div className={`grid gap-8 ${list.length > 1 ? "md:grid-cols-2" : ""}`}>{list.map((c, i) => <figure key={i}>
      <figcaption className="mb-3 text-xl">{c.title}</figcaption>
      <a href={c.image} target="_blank" rel="noreferrer"><img src={c.image} alt={c.title || "Certificate"} className="w-full bg-white p-3 transition hover:scale-[1.02]" /></a>
    </figure>)}</div></div></section>;
}
function Accordion({ items }) {
  return <div className="max-w-3xl divide-y rounded-lg border bg-white">{items.map(([head, body], i) =>
    <details key={i} className="group p-5"><summary className="cursor-pointer font-bold">{head}</summary><div className="mt-3 text-sm leading-7 text-pg-muted">{body}</div></details>)}</div>;
}
export function Curriculum({ p }) {
  if (!p.curriculum?.length) return null;
  return <section className={wrap}><h2 className="text-3xl font-extrabold">Course curriculum</h2><p className="mt-2 text-pg-muted">{p.curriculumNote}</p>
    <div className="my-5 flex flex-wrap gap-4">{p.stats?.filter(Boolean).map((s, i) => <span key={i} className="rounded-lg bg-white px-4 py-3 text-sm font-bold">{s}</span>)}</div>
    <Accordion items={p.curriculum.map((t, i) => {
      const modules = (t.modules || []).filter(Boolean);
      const project = t.project?.replace(/^\s*project\s*:\s*/i, ""); // avoids "Project: Project: ..."
      return [<span key="h">{i + 1}. {t.title}
        <small className="mt-2 block font-normal text-pg-muted">{modules.length} {modules.length === 1 ? "Module" : "Modules"}</small>
        {project && <small className="block font-normal text-pg-muted">Project: {project}</small>}</span>,
        <div key="b">
          <ul className="space-y-1 pl-5">{modules.map((m, n) => <li key={n} className="list-disc">{m}</li>)}</ul>
          {(project || t.projectInfo) && <div className="-mx-5 -mb-5 mt-4 bg-pg-bg-soft px-10 py-4">
            {project && <h4 className="font-bold text-pg-ink">Project: {project}</h4>}
            <p className="mt-2 whitespace-pre-line">{t.projectInfo}</p>
          </div>}
        </div>];
    })} />
  </section>;
}
export function Faq({ p }) {
  if (!p.faqs?.length) return null;
  return <section className={wrap}><h2 className={title}>Frequently asked questions</h2><Accordion items={p.faqs.map(f => [f.q, f.a])} /></section>;
}