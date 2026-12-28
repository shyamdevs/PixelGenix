"use client";
import { useState, useRef } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { uid } from "./pageBuilder";
import { tabs, rows } from "../public/relay/catalog";
const empty = () => ({ title: "", description: "", channel: "IVR" });
const input = "block mt-1 w-full bg-white p-3 rounded-xl border border-pg-primary/20 text-sm text-pg-primary";
const button =
  "inline-flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border border-pg-primary/15 disabled:opacity-40";
export default function RelayManager({ field, content, token, onChange }) {
  const [draft, set] = useState(empty),
    [msg, say] = useState(""),
    form = useRef(null);
  const items = rows(content, field),
    faq = field === "relayFaq",
    fields = [
      ["title", faq ? "Question" : field === "relayIndustries" ? "Industry" : "Service", 100],
      ["description", faq ? "Answer" : field === "relayIndustries" ? "Example message" : "Description", 600],
    ];
  function patch(key, value) {
    set((d) => ({ ...d, [key]: value }));
  }
  function update(rows) {
    onChange({ [field]: rows });
    say("Cards updated. Save the page to apply changes.");
  }
  function save(e) {
    e.preventDefault();

    if (fields.some(([k]) => !draft[k]?.trim())) return say("Complete the required fields.");
    if (!draft.id && items.length >= 60) return say("Maximum 60 items per list.");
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
            const Tag = k === "description" ? "textarea" : "input";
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
          {!faq && (
            <label className="text-xs font-bold">
              Channel
              <select
                className={input}
                value={draft.channel}
                onChange={(e) => patch("channel", e.target.value)}
              >
                {["IVR", "WhatsApp", "Voice", ...(field === "relayServices" ? ["Reports"] : [])].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <button className="rounded-xl bg-pg-primary text-white font-bold px-5 py-3 text-xs">
          {draft.id ? "Update card" : "Add card"}
        </button>
        {draft.id && (
          <button
            className={button}
            type="button"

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
          return (
            <article
              key={row.id}
              className="rounded-2xl bg-white p-4 border border-pg-primary/10 space-y-3 break-words"
            >
              <small>
                {String(i + 1).padStart(2, "0")} {faq ? "FAQ" : row.channel}
              </small>
              <h4 className="font-bold text-sm">{row.title}</h4>
              <p className="text-xs text-pg-muted">{row.description}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={button}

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
