export default function CourseCard({ course, onOpen }) {
  const p = course.page || {};
  return <article onClick={onOpen} className="flex cursor-pointer flex-col overflow-hidden rounded-xl border border-pg-primary/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none">
    <div className="relative h-40 bg-pg-bg">{p.image && <img src={p.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />}
      {p.badge && <span className="absolute right-0 top-4 rounded-l-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">{p.badge}</span>}</div>
    <div className="flex-1 p-4">
      <h3 className="text-lg font-bold">{course.name}</h3>
      <p className="mt-1 text-sm text-pg-muted">{p.subtitle}</p>
      <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-pg-muted">{p.points?.filter(Boolean).map((x, i) => <li key={i}>{x}</li>)}</ul>
      {p.tools?.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t pt-3 text-xs"><span className="mr-1">Skills and tools</span>
        {p.tools.map((t, i) => t.icon
          ? <img key={i} src={t.icon} alt={t.name || ""} title={t.name} loading="lazy" decoding="async" className="h-7 w-7 rounded-full border bg-white object-contain p-1" />
          : t.name && <span key={i} className="rounded-full border px-2 py-1">{t.name}</span>)}
        <span>{p.more}</span></div>}
    </div>
    <div className="border-t bg-pg-bg-soft p-4"><button type="button" className="rounded-md bg-sky-500 px-4 py-2 text-sm font-bold text-white">{p.cardButton || "Know more"} ›</button></div>
  </article>;
}
