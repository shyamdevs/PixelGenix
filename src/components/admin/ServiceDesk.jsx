"use client";
import { useRef, useState } from "react";
import { records, symbols, directory } from "../public/parade/content";
import { uid } from "./pageBuilder";
export const deskTabs = {
  directory: "Services",
  industries: "Industries",
  goals: "Service Finder",
  process: "Process",
  why: "Why PixelGenix",
  options: "Engagement Options",
  faq: "FAQs",
};
export default function ServiceDesk({ item, part, onChange }) {
  const data = item.pageContent?.paradeData || {},
    isService = part === "directory",
    menu = directory(item.items || [], data);
  const rows = isService
    ? menu.map((s) => ({
        id: s.id,
        ...data.directory?.find((x) => x.id === s.id),
      }))
    : records(part, data);
  const [draft, set] = useState({}),
    form = useRef();
  const linked = isService && draft.id && !draft.url,
    original = menu.find((x) => x.id === draft.id);
  const save = (list) => { if(isService)list=[...list,...(data.directory||[]).filter(r=>!r.url&&!menu.some(s=>s.id===r.id))];onChange({ paradeData: { ...data, [part]: list } });}
  function move(i, delta) {
    const list = rows.slice();
    list.splice(i + delta, 0, ...list.splice(i, 1));
    save(list);
  }
  function submit(e) {
    e.preventDefault();
    if (!linked && (!draft.title?.trim() || !draft.body?.trim())) return;
    const row = { ...draft, id: draft.id || uid() };
    save(
      draft.id
        ? rows.map((r) => (r.id === draft.id ? row : r))
        : [...rows, row],
    );
    set({});
  }
  const fields = {
    title: part === "faq" ? "Question" : "Title",
    ...(isService
      ? {
          group: "Filter category",
          ...(!linked ? { url: "Page path (e.g. /services/design)" } : {}),
        }
      : {}),
    ...(part === "industries"
      ? { heading: "Headline", line: "Deliverables" }
      : {}),
    body: part === "faq" ? "Answer" : "Description",
    ...(["industries", "goals"].includes(part)
      ? { tags: "Matching service keywords, separated by commas" }
      : {}),
  };
  const btn =
    "rounded-lg bg-pg-bg px-3 py-2 text-xs font-bold text-pg-primary disabled:opacity-30";
  return (
    <section className="space-y-5 text-pg-ink">
      <form
        key={draft.id || "new"}
        ref={form}
        onSubmit={submit}
        className="rounded-2xl bg-white p-6 space-y-4"
      >
        <h3 className="font-bold text-lg text-pg-primary">{deskTabs[part]}</h3>
        <p className="text-sm text-pg-muted">
          {isService
            ? "Enabled submenu pages appear automatically. Add an existing page by path or edit its directory listing. Leave an override blank to follow the submenu. Hiding a listing keeps its page intact. "
            : ""}
          Use Save page to publish your changes.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(fields).map(([k, label]) => {
            const Input = k === "body" ? "textarea" : "input";
            return (
              <label key={k} className="text-xs font-bold">
                {label}
                <Input
                  className="mt-2 block w-full rounded-xl border p-3 font-normal"
                  value={draft[k] || ""}
                  placeholder={
                    original?.[
                      { title: "name", body: "description", group: "type" }[k]
                    ] || ""
                  }
                  required={
                    k === "url" || (!linked && ["title", "body"].includes(k))
                  }
                  maxLength={k === "body" ? 1500 : k === "group" ? 50 : 220}
                  pattern={k === "url" ? "/[a-zA-Z0-9_\\/\\-]+" : undefined}
                  onChange={(e) => {
                    e.target.setCustomValidity(
                      k === "url" && !/^\/(?!\/)[\w/-]+$/.test(e.target.value)
                        ? "Use a local page path"
                        : e.target.required && !e.target.value.trim()
                          ? "Enter text"
                          : "",
                    );
                    set({ ...draft, [k]: e.target.value });
                  }}
                />
              </label>
            );
          })}
          {["industries", "process"].includes(part) && (
            <label className="text-xs font-bold">
              Icon
              <select
                className="mt-2 block w-full rounded-xl border p-3"
                value={draft.icon || ""}
                onChange={(e) => set({ ...draft, icon: e.target.value })}
              >
                <option value="">Default</option>
                {Object.keys(symbols).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <button
          className="rounded-xl px-5 py-3 bg-pg-primary text-white font-bold text-xs"
          type="submit" style={{background:"var(--pg-primary,#0b3d91)"}}
        >
          {draft.id ? "Update card" : "Add card"}
        </button>{" "}
        {draft.id && (
          <button type="button" className={btn} onClick={() => set({})}>
            Cancel
          </button>
        )}
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r, i) => (
          <article key={r.id} className="rounded-2xl bg-white p-5 space-y-3">
            <strong>
              {i + 1}. {isService ? menu[i].name : r.title}
            </strong>
            <p className="text-sm text-pg-muted">
              {isService ? menu[i].description : r.body}
            </p>
            {isService && <p className="text-xs break-all">{menu[i].href}</p>}
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                className={btn}
                onClick={() => {
                  set({ ...r });
                  form.current.scrollIntoView({ block: "center" });
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className={btn}
                onClick={() => {
                  save(
                    rows.map((x) =>
                      x === r ? { ...x, enabled: r.enabled === false } : x,
                    ),
                  );
                  if (r.id === draft.id)
                    set({ ...draft, enabled: r.enabled === false });
                }}
              >
                {r.enabled === false ? "Show" : "Hide"}
              </button>
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={btn}
                  disabled={!rows[i + d]}
                  onClick={() => move(i, d)}
                >
                  {d < 0 ? "Move up" : "Move down"}
                </button>
              ))}
              <button
                type="button"
                className={btn}
                onClick={() => {
                  if (
                    !confirm(
                      isService && !r.url
                        ? "Restore this listing from its submenu?"
                        : "Delete this card?",
                    )
                  )
                    return;
                  save(
                    isService && !r.url
                      ? rows.map((x) => (x === r ? { id: r.id } : x))
                      : rows.filter((x) => x !== r),
                  );
                  if (r.id === draft.id) set({});
                }}
              >
                {isService && !r.url ? "Reset" : "Delete"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
