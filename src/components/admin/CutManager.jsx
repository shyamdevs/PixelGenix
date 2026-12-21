"use client";
import { useState, useRef } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { uid } from "./pageBuilder";
import MediaField from "./MediaField";
import { cutTabs, cutRows, categories, logo } from "../public/cut/data";

const empty = () => ({
  title: "",
  description: "",
  image: { kind: "image", url: "" },
  video: { kind: "video", url: "" },
  category: categories[0],
});
const input = "block mt-1 w-full bg-white p-3 rounded-xl border border-pg-primary/20 text-sm text-pg-primary";
const button =
  "inline-flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border border-pg-primary/15 disabled:opacity-40";
const valid = (url) => /^(https?:\/\/[^\s/]+|\/uploads\/.+)/i.test(url);
export default function CutManager({ field, content, token, onChange }) {
  const [draft, set] = useState(empty),
    [msg, say] = useState(""),
    [busy, loading] = useState(0),
    form = useRef(null);
  const items = cutRows(content, field),
    portfolio = field === "cutPortfolio",
    tool = field === "cutTools";
  function patch(key, value) {
    set((d) => ({ ...d, [key]: value }));
  }
  function update(rows) {
    onChange({ [field]: rows });
    say("Cards updated. Click Save page to publish.");
  }
  function save(e) {
    e.preventDefault();
    if (!draft.title.trim()) return say("Enter a title.");
    if (!draft.id && items.length >= 60) return say("This list has reached 60 cards.");
    if ((draft.image.url || portfolio || (tool && !logo(draft.id))) && !valid(draft.image.url))
      return say("Upload an image or enter its full URL.");
    if (portfolio && (!valid(draft.video.url) || /youtube\.com|youtu\.be|vimeo\.com/i.test(draft.video.url)))
      return say("Upload a video or use a direct MP4 or WebM URL.");
    const row = { ...draft, title: draft.title.trim(), id: draft.id || uid() };
    update(draft.id ? items.map((r) => (r.id === row.id ? row : r)) : [...items, row]);
    set(empty());
  }
  function move(i, by) {
    const next = [...items];
    next.splice(i + by, 0, ...next.splice(i, 1));
    update(next);
  }
  function media(key, label) {
    return (
      <MediaField
        key={key + (draft.id || "new")}
        label={label}
        token={token}
        imageOnly={key === "image"}
        videoOnly={key === "video"}
        media={draft[key]}
        onBusy={(v) => loading((n) => n + (v ? 1 : -1))}
        onChange={(m) => patch(key, m)}
      />
    );
  }
  return (
    <div className="space-y-5 text-pg-primary">
      <form
        className="rounded-2xl bg-white p-5 border border-pg-primary/10 space-y-4 scroll-mt-28"
        ref={form}
        onSubmit={save}
      >
        <h3 className="font-bold">
          {draft.id ? "Edit card" : "Add card"} · {cutTabs[field]}
        </h3>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3 text-xs font-semibold">
            <label className="block">
              Title
              <input
                className={input}
                maxLength={100}
                value={draft.title}
                onChange={(e) => patch("title", e.target.value)}
              />
            </label>
            {portfolio && (
              <label className="block">
                Category
                <select
                  className={input}
                  value={draft.category}
                  onChange={(e) => patch("category", e.target.value)}
                >
                  {categories.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="block">
              Description
              <textarea
                rows={3}
                maxLength={360}
                className={input}
                value={draft.description}
                onChange={(e) => patch("description", e.target.value)}
              />
            </label>
          </div>
          {media("image", portfolio ? "Project thumbnail" : tool ? "Software logo" : "Card image (optional)")}
          {portfolio && media("video", "Video · Direct MP4 or WebM")}
        </div>
        <button className="rounded-xl bg-pg-primary text-white font-bold px-5 py-3 text-xs" disabled={!!busy}>
          {busy ? "Uploading…" : draft.id ? "Update card" : "Add card"}
        </button>
        {draft.id && (
          <button
            className={button}
            type="button"
            disabled={!!busy}
            onClick={() => {
              set(empty());
              say("");
            }}
          >
            Cancel edit
          </button>
        )}
        <p role="status" className="text-xs">
          {msg}
        </p>
      </form>
      <h3 className="font-bold">Saved cards ({items.length})</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((row, i) => {
          const src = row.image?.url || (tool && logo(row.id));
          return (
            <article
              key={row.id}
              className="rounded-2xl bg-white p-4 border border-pg-primary/10 space-y-3 break-words"
            >
              {src && <img src={src} alt="" className="w-full h-32 object-contain rounded-xl" />}
              <small>
                {String(i + 1).padStart(2, "0")} {row.category}
              </small>
              <h4 className="font-bold text-sm">{row.title}</h4>
              <p className="text-xs text-pg-muted">{row.description}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={button}
                  disabled={!!busy}
                  onClick={() => {
                    set({ ...empty(), ...row });
                    say("");
                    form.current.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <Pencil size={14} />
                  Edit
                </button>
                <button
                  type="button"
                  className={button}
                  disabled={!!busy}
                  onClick={() => {
                    if (confirm("Delete “" + row.title + "”?")) {
                      update(items.filter((t) => t.id !== row.id));
                      if (draft.id === row.id) set(empty());
                    }
                  }}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
                <button
                  type="button"
                  className={button}
                  disabled={!i}
                  aria-label="Move up"
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className={button}
                  disabled={i === items.length - 1}
                  aria-label="Move down"
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
