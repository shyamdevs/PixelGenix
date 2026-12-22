"use client";
import { useState, useRef } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { uid } from "./pageBuilder";
import MediaField from "./MediaField";
import { appTabs, appRows, icons, toolLogo } from "../public/mobileApp/catalog";
const empty = () => ({
  title: "",
  description: "",
  heading: "",
  action: "",
  result: "",
  icon: "Smartphone",
  color: "#1160df",
  image: { kind: "image", url: "" },
});
const input = "block mt-1 w-full bg-white p-3 rounded-xl border border-pg-primary/20 text-sm text-pg-primary";
const button =
  "inline-flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border border-pg-primary/15 disabled:opacity-40";
const valid = (url) => /^(https?:\/\/[^\s/]+|\/uploads\/.+)/i.test(url);
export default function MobileManager({ field, content, token, onChange }) {
  const [draft, set] = useState(empty),
    [msg, say] = useState(""),
    [busy, loading] = useState(0),
    form = useRef(null);
  const items = appRows(content, field),
    service = field === "appServices",
    industry = field === "appIndustries",
    tool = field === "appTools",
    faq = field === "appFaq",
    project = field === "appProjects";
  const fields = project
    ? [
        ["title", "App name", 80],
        ["category", "Category", 50],
        ["description", "Short description", 360],
        ["tech", "Technologies (comma separated)", 240],
        ["study", "Case study", 3000],
      ]
    : [
        [
          "title",
          faq ? "Question" : tool ? "Technology name" : industry ? "Industry" : "Service name",
          faq ? 180 : tool ? 55 : 30,
        ],
        ...(industry || service
          ? [["heading", industry ? "Notification title" : "Service headline", industry ? 45 : 80]]
          : []),
        ["description", faq ? "Answer" : tool ? "Purpose" : "Description", faq ? 1200 : tool ? 120 : 360],
        ...(industry
          ? [
              ["action", "Button text", 25],
              ["result", "After tapping", 75],
            ]
          : []),
      ];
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
    if (fields.some(([k]) => !draft[k]?.trim())) return say("Fill in each field.");
    if (!draft.id && items.length >= 60) return say("Maximum 60 cards.");
    if (
      tool &&
      ((!draft.image.url && !toolLogo(draft)) ||
        (draft.image.url && (!valid(draft.image.url) || draft.image.url.length > 2000)))
    )
      return say("Upload a logo or enter its full URL.");
    if (
      project &&
      ((!draft.image.url && !draft.concept) ||
        (draft.image.url && (!valid(draft.image.url) || draft.image.url.length > 2000)))
    )
      return say("Upload a screenshot or enter a valid image URL.");
    const row = { ...draft, title: draft.title.trim(), id: draft.id || uid() };
    if (project && row.image.url) delete row.concept;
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
          {draft.id ? "Edit" : "Add"} · {appTabs[field]}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([k, label, max]) => {
            const Tag = k === "description" || k === "study" ? "textarea" : "input";
            return (
              <label key={k} className="text-xs font-bold">
                {label}
                <Tag
                  required
                  maxLength={max}
                  className={input}
                  value={draft[k] || ""}
                  onChange={(e) => patch(k, e.target.value)}
                />
              </label>
            );
          })}
          {(service || industry) && (
            <label className="text-xs font-bold">
              Icon
              <select className={input} value={draft.icon} onChange={(e) => patch("icon", e.target.value)}>
                {Object.keys(icons).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          )}
          {service && (
            <label className="text-xs font-bold">
              Icon color
              <input
                className="block mt-2"
                type="color"
                value={draft.color}
                onChange={(e) => patch("color", e.target.value)}
              />
            </label>
          )}
          {project && media("image", "App screenshot or mockup")}
          {project && draft.concept && (
            <p className="text-xs">
              This example is marked Concept. Add your own screenshot and replace the example details to publish
              your project.
            </p>
          )}
          {tool &&
            media(
              "image",
              toolLogo({ ...draft, image: null }) ? "Logo override (blank keeps original)" : "Technology logo",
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
          const src = project ? row.image?.url : tool && toolLogo(row);
          return (
            <article
              key={row.id}
              className="rounded-2xl bg-white p-4 border border-pg-primary/10 space-y-3 break-words"
            >
              {src && <img src={src} alt="" className="w-full h-12 object-contain rounded-xl" />}
              <small>
                {String(i + 1).padStart(2, "0")}{" "}
                {project ? (row.concept ? "Concept · " : "") + row.category : row.heading}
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
