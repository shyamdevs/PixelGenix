export default function VideoList({ videos, mine, onWatch, onBuy }) {
  return <div className="grid gap-3 md:grid-cols-2">{videos.map(v => <div key={v._id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-4">
    {v.poster && <img src={v.poster} alt="" className="aspect-video w-full rounded-lg object-contain" />}
    <span className="font-bold">{v.title}<small className="block font-normal text-pg-muted">{v.language}{mine[v._id] && ` | Access until ${new Date(mine[v._id]).toLocaleDateString("en-IN")}`}</small>{v.description && <small className="mt-1 line-clamp-2 font-normal text-pg-muted">{v.description}</small>}</span>
    {v.access === "free" || mine[v._id]
      ? <button onClick={() => onWatch(v._id)} className="rounded-lg border px-4 py-2 text-sm">{v.access === "free" ? "Watch free" : "Watch"}</button>
      : <button onClick={() => onBuy(v)} className="rounded-lg bg-pg-primary px-4 py-2 text-sm text-white">Buy ₹{v.price} for {v.accessDays} days</button>}
  </div>)}</div>;
}
