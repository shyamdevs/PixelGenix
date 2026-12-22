"use client";
import { useState, useRef } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { uid } from "./pageBuilder";
import MediaField from "./MediaField";
import { tabs, rows, icons } from "../public/crm/catalog";
import { shot, reportError, metrics } from "../public/crm/catalog";
const empty = () => ({
  title: "",
  description: "",
  icon: icons[0],
  example: "",
  category: "",
  tech: "",
  solution: "",
  features: "",
  result: "",
  values: "",
  trend: "",
  team: "",
  image: { kind: "image", url: "" },
});
const desc = ["description", "Description", 600],
  example = ["example", "Activity steps, separated by commas", 360];
const schemas = {
  crmServices: [["title", "Service name", 100], desc],
  crmFeatures: [["title", "Feature name", 100], desc, example],
  crmIndustries: [["title", "Industry", 100], desc, example],
  crmReports: [
    ["title", "Period label", 60],
    ["values", "Comma-separated metrics in this order — " + metrics.join(", "), 150],
    ["trend", "Weekly revenue amounts in rupees, separated by commas", 125],
    ["team", "Conversions by owner, e.g. Mira 19, Arjun 14, Pia 11", 350],
  ],
  crmProjects: [
    ["title", "Project name", 100],
    ["category", "Industry", 75],
    ["description", "Client challenge", 600],
    ["solution", "CRM solution", 900],
    ["features", "Main features", 600],
    ["tech", "Technologies", 260],
    ["result", "Verified results (optional)", 420],
  ],
};
const input = "block mt-1 w-full bg-white p-3 rounded-xl border border-pg-primary/20 text-sm text-pg-primary";
const button =
  "inline-flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border border-pg-primary/15 disabled:opacity-40";
const valid = (url) => /^(https?:\/\/[^\s/]+|\/uploads\/.+)/i.test(url);
export default function CrmManager({ field, content, token, onChange }) {
  const [draft, set] = useState(empty),
    [msg, say] = useState(""),
    [busy, loading] = useState(0),
    form = useRef(null);
  const items = rows(content, field),
    fields = schemas[field],
    tool = field === "crmReports",
    project = field === "crmProjects";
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
    if (tool && reportError(draft)) return say(reportError(draft));
    if (project && draft.demo && !draft.image?.url && draft.result?.trim())
      return say("Replace the demo screenshot before adding results.");
    if (project && !shot(draft)) return say("Add a project screenshot.");
    const row = { ...draft, id: draft.id || uid() };
    for (const [k] of fields) row[k] = draft[k]?.trim() || "";
    if (project) row.demo = !!(draft.demo && !row.image?.url);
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
            const Tag = ["description", "solution", "values", "team", "result"].includes(k)
              ? "textarea"
              : "input";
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
          {tool ? (
            <p className="text-xs">
              Publish sample data only. The first period is shown by default. Weekly totals must match revenue
              and team counts must match conversions.
            </p>
          ) : (
            media("image", project ? "Dashboard screenshot (upload to replace demo)" : "Optional image")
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
          const src = project ? shot(row) : tool ? "" : row.image?.url;
          return (
            <article
              key={row.id}
              className="rounded-2xl bg-white p-4 border border-pg-primary/10 space-y-3 break-words"
            >
              {src && <img src={src} alt="" className="w-full h-12 object-contain rounded-xl" />}
              <small>
                {String(i + 1).padStart(2, "0")} {tool ? "Dashboard period" : row.category || row.icon}
              </small>
              <h4 className="font-bold text-sm">{row.title}</h4>
              <p className="text-xs text-pg-muted">{tool ? row.values : row.description}</p>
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
