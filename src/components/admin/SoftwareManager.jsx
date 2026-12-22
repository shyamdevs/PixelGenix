"use client";
import { useState, useRef } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { uid } from "./pageBuilder";
import MediaField from "./MediaField";
import { tabs, rows, icons } from "../public/programming/catalog";
import { logo, shot } from "../public/programming/logos";
const empty = () => ({
  title: "",
  description: "",
  icon: icons[0],
  category: "",
  steps: "",
  features: "",
  tech: "",
  result: "",
  image: { kind: "image", url: "" },
});
const desc = ["description", "Description", 600];
const schemas = {
  swServices: [["title", "Service name", 100], desc],
  swSolutions: [["title", "Solution name", 100], desc, ["steps", "Workflow steps, separated by commas", 320]],
  swTools: [
    ["title", "Technology", 100],
    ["category", "Category", 75],
  ],
  swIndustries: [["title", "Industry", 100], desc],
  swProjects: [
    ["title", "Project name", 100],
    ["category", "Software category", 75],
    ["description", "Project overview", 600],
    ["tech", "Programming languages, separated by commas", 260],
    ["features", "Main features, separated by commas", 600],
    ["result", "Verified results (optional)", 420],
  ],
};
const input = "block mt-1 w-full bg-white p-3 rounded-xl border border-pg-primary/20 text-sm text-pg-primary";
const button =
  "inline-flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border border-pg-primary/15 disabled:opacity-40";
const valid = (url) => /^(https?:\/\/[^\s/]+|\/uploads\/.+)/i.test(url);
export default function SoftwareManager({ field, content, token, onChange }) {
  const [draft, set] = useState(empty),
    [msg, say] = useState(""),
    [busy, loading] = useState(0),
    form = useRef(null);
  const items = rows(content, field),
    fields = schemas[field],
    tool = field === "swTools",
    project = field === "swProjects";
  function patch(key, value) {
    set((d) => ({ ...d, [key]: value }));
  }
  function update(rows) {
    onChange({ [field]: rows });
    say("Cards updated. Click Save page to publish.");
  }
  function save(e) {
    e.preventDefault();
    if (busy) return;
    if (fields.some(([k]) => k !== "result" && !draft[k]?.trim())) return say("Complete the required fields.");
    if (!draft.id && items.length >= 60) return say("Maximum 60 items per list.");
    if (draft.image?.url && (!valid(draft.image.url) || draft.image.url.length > 2000))
      return say("Please use a valid image URL or upload a file.");
    if (tool && !logo(draft)) return say("Add a logo for this tool.");
    if (project && !shot(draft)) return say("Add a project screenshot.");
    const row = { ...draft, id: draft.id || uid() };
    for (const [k] of fields) row[k] = draft[k]?.trim() || "";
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
        imageOnly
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
          {draft.id ? "Edit" : "Add"} · {tabs[field]}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([k, label, max]) => {
            const Tag = ["description", "solution", "result"].includes(k) ? "textarea" : "input";
            return (
              <label key={k} className="text-xs font-bold">
                {label}
                <Tag
                  required={k !== "result"}
                  maxLength={max}
                  className={input}
                  value={draft[k] || ""}
                  onChange={(e) => patch(k, e.target.value)}
                />
              </label>
            );
          })}
          {!tool && !project && (
            <label className="text-xs font-bold">
              Icon
              <select className={input} value={draft.icon} onChange={(e) => patch("icon", e.target.value)}>
                {icons.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          )}
          {tool && (
            <p className="text-xs">
              Tools with the same category appear together. Move the first tool of a group to set its order.
            </p>
          )}
          {media(
            "image",
            project
              ? "Software screenshot"
              : tool
                ? "Tool logo (blank keeps a built-in logo)"
                : "Image override (optional)",
          )}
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
      {!items.length && <p>Empty sections stay hidden on the site.</p>}
      <h3 className="font-bold">Saved cards ({items.length})</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((row, i) => {
          const src = project ? shot(row) : tool ? logo(row) : row.image?.url;
          return (
            <article
              key={row.id}
              className="rounded-2xl bg-white p-4 border border-pg-primary/10 space-y-3 break-words"
            >
              {src && <img src={src} alt="" className="w-full h-12 object-contain rounded-xl" />}
              <small>
                {String(i + 1).padStart(2, "0")} {row.category || row.icon}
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
