"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, GripVertical, Plus, Trash2 } from "lucide-react";
import MediaField from "./MediaField";
import { categories, graphicTabs, getRows, toolLogo } from "../public/graphic/data";
import { uid } from "./pageBuilder";
import { itemsFor, lists, logoFor } from "../public/automation/automationData";

const input = "mt-1 w-full rounded-xl border border-pg-primary/20 px-3 py-2 text-sm text-pg-primary";
const action = "rounded-lg border border-pg-primary/15 p-2 hover:bg-pg-bg disabled:opacity-30";
// Tabs where cards can be reordered by dragging the handle beside them.
const sortableFields = ["gdPortfolio", "gdServices", "aiServices", "aiTools", "aiIndustries"];
const DRAG_TYPE = "application/x-pg-card";
export default function AutomationManager({ field, content, token, onChange }) {
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState("");
  const [over, setOver] = useState("");
  const sortable = sortableFields.includes(field);
  const graphic = Boolean(graphicTabs[field]);
  const portfolio = field === "gdPortfolio";
  const items = graphic ? getRows(content, field) : itemsFor(content, field);
  const save = (next) => onChange({ [field]: next });
  const move = (i, j) => {
    const next = items.slice();
    next.splice(j, 0, next.splice(i, 1)[0]);
    save(next);
  };
  // Only the handle is draggable, so text inside an open card can still be selected.
  const dropProps = (id, i) => ({
    onDragOver: (e) => {
      if (busy || !e.dataTransfer.types.includes(DRAG_TYPE)) return;
      e.preventDefault();
      setOver(id);
    },
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOver("");
    },
    onDrop: (e) => {
      if (busy || !e.dataTransfer.types.includes(DRAG_TYPE)) return;
      e.preventDefault();
      setOver("");
      const from = items.findIndex((row) => String(row.id) === e.dataTransfer.getData(DRAG_TYPE));
      if (from >= 0 && from !== i) move(from, i);
    },
  });
  return (
    <section className="space-y-4 rounded-2xl border border-pg-primary/10 bg-white p-5 text-xs text-pg-primary">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xl font-bold">
          {graphicTabs[field] || lists[field]} ({items.length}/60)
        </h3>
        <button
          type="button"
          className="flex items-center gap-2 rounded-xl bg-pg-primary px-4 py-3 font-bold text-white disabled:opacity-40"
          disabled={busy || items.length >= 60}
          onClick={() => {
            const id = uid();
            setAdded(id);
            save([
              { id, title: "", description: "", ...(portfolio ? { category: categories[0] } : {}) },
              ...items,
            ]);
          }}
        >
          <Plus size={16} />
          Add item
        </button>
      </div>
      <p>
        Changes appear in Design Studio. Finish uploads, then click Save page to publish. Blank titles are skipped.
      </p>
      {portfolio && (
        <div className="rounded-xl bg-pg-bg p-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={content?.gdUseArchive !== false}
              onChange={(e) => onChange({ gdUseArchive: e.target.checked })}
            />
            Include matching designs from the public Projects page
          </label>
          <p className="mt-2">
            Add a title, category, description and image. Projects without an image stay hidden. View Project opens
            a detail panel. The external link is optional.
          </p>
        </div>
      )}
      {items.map((item, i) => {
        const edit = (patch) => save(items.map((row, index) => (index === i ? { ...row, ...patch } : row)));
        const logo = field === "gdTools" ? toolLogo(item.id) : field === "aiTools" && logoFor(item.id);
        const card = (
          <details
            key={item.id}
            className={"min-w-0 rounded-xl border border-pg-primary/15 p-4" + (sortable ? " flex-1" : "")}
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
              {portfolio && (
                <>
                  <label>
                    Category
                    <select
                      className={input}
                      value={item.category || categories[0]}
                      onChange={(e) => edit({ category: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Project URL (optional)
                    <input
                      type="url"
                      maxLength={1000}
                      className={input}
                      placeholder="https://"
                      value={item.link || ""}
                      onChange={(e) => edit({ link: e.target.value })}
                    />
                  </label>
                </>
              )}
              {logo && !item.image?.url && <img className="h-10 w-10" src={logo} alt="Default logo" />}
              <MediaField
                imageOnly
                label={portfolio ? "Project image" : "Custom image or logo (optional)"}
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
        if (!sortable) return card;
        return (
          <div
            key={item.id}
            className={"group flex items-start gap-1 rounded-xl" + (over === item.id ? " ring-2 ring-pg-secondary" : "")}
            {...dropProps(item.id, i)}
          >
            <span className="flex shrink-0 items-center pt-3 text-pg-muted">
              <span
                draggable={!busy}
                title="Drag to reorder"
                className="cursor-grab p-1 active:cursor-grabbing"
                onDragStart={(e) => {
                  e.dataTransfer.setData(DRAG_TYPE, String(item.id));
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setDragImage(e.currentTarget.closest(".group"), 20, 20);
                }}
                onDragEnd={() => setOver("")}
              >
                <GripVertical size={16} />
              </span>
              <span className="flex flex-col opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
                <button type="button" title="Move up" disabled={busy || !i} onClick={() => move(i, i - 1)} className="hover:text-pg-secondary-ink disabled:opacity-30">
                  <ChevronUp size={13} />
                </button>
                <button type="button" title="Move down" disabled={busy || i === items.length - 1} onClick={() => move(i, i + 1)} className="hover:text-pg-secondary-ink disabled:opacity-30">
                  <ChevronDown size={13} />
                </button>
              </span>
            </span>
            {card}
          </div>
        );
      })}
    </section>
  );
}
