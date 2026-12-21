"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";
import { itemsFor, lists, logoFor } from "../public/automation/automationData";

const input = "mt-1 w-full rounded-xl border border-pg-primary/20 px-3 py-2 text-sm text-pg-primary";
const action = "rounded-lg border border-pg-primary/15 p-2 hover:bg-pg-bg disabled:opacity-30";
export default function AutomationManager({ field, content, token, onChange }) {
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState("");
  const items = itemsFor(content, field);
  const save = (next) => onChange({ [field]: next });
  const move = (i, j) => {
    const next = items.slice();
    next.splice(j, 0, next.splice(i, 1)[0]);
    save(next);
  };
  return (
    <section className="space-y-4 rounded-2xl border border-pg-primary/10 bg-white p-5 text-xs text-pg-primary">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xl font-bold">
          {lists[field]} ({items.length}/60)
        </h3>
        <button
          type="button"
          className="flex items-center gap-2 rounded-xl bg-pg-primary px-4 py-3 font-bold text-white disabled:opacity-40"
          disabled={busy || items.length >= 60}
          onClick={() => {
            const id = uid();
            setAdded(id);
            save([{ id, title: "", description: "" }, ...items]);
          }}
        >
          <Plus size={16} />
          Add item
        </button>
      </div>
      <p>
        Changes appear in Design Studio. Finish uploads, then click Save page to publish. Blank titles are skipped.
      </p>
      {items.map((item, i) => {
        const edit = (patch) => save(items.map((row, index) => (index === i ? { ...row, ...patch } : row)));
        const logo = field === "aiTools" && logoFor(item.id);
        return (
          <details
            key={item.id}
            className="rounded-xl border border-pg-primary/15 p-4"
            open={item.id === added || undefined}
          >
            <summary className="cursor-pointer font-bold">
              {i + 1}. {item.title || "Untitled"}
            </summary>
            <fieldset disabled={busy} className="mt-4 grid min-w-0 gap-4">
              <label>
                Title
                <input
                  className={input}
                  maxLength={100}
                  value={item.title}
                  onChange={(e) => edit({ title: e.target.value })}
                />
              </label>
              <label>
                Description
                <textarea
                  rows={3}
                  className={input}
                  maxLength={360}
                  value={item.description || ""}
                  onChange={(e) => edit({ description: e.target.value })}
                />
              </label>
              {logo && !item.image?.url && <img className="h-10 w-10" src={logo} alt="Default logo" />}
              <MediaField
                imageOnly
                label="Custom image or logo (optional)"
                media={item.image}
                token={token}
                onBusy={setBusy}
                onChange={(image) => edit({ image })}
              />
              {item.image?.url && (
                <button className={action} type="button" onClick={() => edit({ image: {} })}>
                  Remove custom image
                </button>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Move up"
                  className={action}
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                >
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  className={action}
                  disabled={i === items.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Delete item"
                  className={action + " ml-auto text-red-600"}
                  onClick={() =>
                    window.confirm("Remove this item?") && save(items.filter((_, index) => index !== i))
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </fieldset>
          </details>
        );
      })}
    </section>
  );
}
