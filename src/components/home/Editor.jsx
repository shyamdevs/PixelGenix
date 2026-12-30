"use client";
import { useState, useEffect } from "react";
import { request } from "../../api";
import MediaField from "../admin/MediaField";
import { metrics, categories, defaults, tabs, stack } from "./data";
const fields = {
  services: ["title", "body", "symbol", "url"],
  projects: ["title", "category", "body", "tech", "url", "image"],
  industries: ["title", "body", "symbol"],
  tools: ["title", "category", "image"],
  achievements: ["title", "body"],
  testimonials: ["title", "rating", "reviewDate", "reviewCount", "role", "body", "image"],
};
const input =
  "mt-2 block w-full rounded-xl border p-3 text-sm text-pg-primary bg-white";
const btn =
  "rounded-lg bg-pg-bg px-4 py-3 text-xs text-pg-primary font-bold disabled:opacity-40";
const primary =
  "rounded-xl bg-pg-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-40";
export default function Editor({ token }) {
  const [page, set] = useState(null),
    [key, select] = useState("highlights"),
    [draft, edit] = useState(null),
    [notice, say] = useState(""),
    [busy, lock] = useState(false),
    [upload, setUpload] = useState(false);
  useEffect(() => {
    request("/homepage")
      .then((p) => set({ ...p, content: { ...defaults, ...p.content } }))
      .catch((e) => say(e.message));
  }, []);
  if (!page) return <p>{notice || "Loading homepage…"}</p>;
  const rows = page.content[key],
    limit = { services: 8, projects: 6 }[key] || 100;
  const labels = {
    title:
      {
        testimonials: "Client name",
        achievements: "Verified result or milestone",
      }[key] || "Name",
    body: key === "testimonials" ? "Approved quote" : "Short description",
    role: "Role and company (optional fallback)",
    rating: "Rating (1–5 stars, optional)",
    reviewDate: "Review date (optional)",
    reviewCount: "Reviewer’s total reviews (optional)",
    url:
      key === "services"
        ? "Learn More URL (optional, auto-matched by icon)"
        : "Project URL",
    tech: "Technologies",
    category: "Category",
    symbol: "Icon",
  };
  async function save(value) {
    lock(true);
    say("");
    try {
      const next = await request("/admin/homepage", {
        method: "PUT",
        token,
        body: JSON.stringify({
          ...page,
          content: { ...page.content, [key]: value },
        }),
      });
      if (!next.content) throw Error("Homepage API unavailable");
      set(next);
      edit(null);
      say("Published to the homepage.");
    } catch (e) {
      say(e.message);
    } finally {
      lock(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    if (key === "highlights") {
      save(Object.fromEntries(new FormData(e.currentTarget)));
      return;
    }
    const item = {
      ...draft,
      id: draft?.id || globalThis.crypto?.randomUUID?.() || String(Date.now()),
      ...Object.fromEntries(
        [...new FormData(e.currentTarget)].filter(([k]) =>
          fields[key].includes(k),
        ),
      ),
    };
    if ("symbol" in item) item.symbol = Number(item.symbol);
    save(
      draft?.id
        ? rows.map((r) => (r.id === item.id ? item : r))
        : [...rows, item],
    );
  }
  function move(i, d) {
    const next = rows.slice();
    next.splice(i + d, 0, ...next.splice(i, 1));
    save(next);
  }
  return (
    <fieldset disabled={busy} className="space-y-5 text-pg-ink">
      <div className="flex flex-wrap gap-2">
        {Object.entries(tabs).map(([k, label]) => (
          <button
            disabled={upload}
            className={key === k ? primary : btn}
            key={k}
            onClick={() => {
              select(k);
              say("");
              edit(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status" className="text-sm font-bold text-pg-primary">
        {busy ? "Publishing…" : notice}
      </p>
      <form
        key={key + (draft?.id || "new") + page.revision}
        className="rounded-2xl bg-white p-6 space-y-5"
        onSubmit={submit}
      >
        <h2 className="text-2xl font-bold">{tabs[key]}</h2>
        <p className="text-sm">
          {key === "highlights"
            ? "Only enter verified figures. Leave unknown values blank to hide them."
            : key === "projects"
              ? "Publish up to six real projects with permission to display their screenshots."
              : key === "tools"
                ? "Built-in tools include logos. Upload a logo for other technologies."
                : "Publish approved content only. Changes go live when saved."}
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {key === "highlights"
            ? metrics.map((m, i) => (
                <label key={m}>
                  {m}
                  <input
                    pattern="[0-9]+([.][0-9]+)?[+]?"
                    name={String(i)}
                    className={input}
                    defaultValue={rows[i] || ""}
                  />
                </label>
              ))
            : fields[key].map((k) => {
                if (k === "image")
                  return (
                    <MediaField
                      label={
                        key === "projects"
                          ? "Screenshot (required)"
                          : "Image (optional)"
                      }
                      token={token}
                      key={k}
                      imageOnly
                      media={{ url: draft?.image || "" }}
                      onBusy={setUpload}
                      onChange={(m) => edit({ ...draft, image: m.url })}
                    />
                  );
                const choices =
                  k === "symbol"
                    ? defaults[key].map((r) => [r.symbol, r.title])
                    : k === "category"
                      ? (key === "tools" ? Object.keys(stack) : categories).map(
                          (s) => [s, s],
                        )
                      : null;
                const Field = k === "body" ? "textarea" : "input";
                return (
                  <label key={k}>
                    {labels[k]}
                    {choices ? (
                      <select
                        className={input}
                        name={k}
                        defaultValue={draft?.[k]}
                      >
                        {choices.map(([v, label]) => (
                          <option value={v} key={v}>
                            {label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Field
                        className={input}
                        name={k}
                        maxLength={
                          k === "body"
                            ? 1000
                            : k === "url"
                              ? 2000
                              : k === "tech"
                                ? 300
                                : 160
                        }
                        defaultValue={draft?.[k]}
                        {...(k === "rating" ? {type:"number",min:1,max:5,step:1}
                          : k === "reviewCount" ? {type:"number",min:1,max:99999999,step:1}
                          : k === "reviewDate" ? {type:"date",max:new Date().toISOString().slice(0,10)}
                          : {})}
                        required={key === "testimonials" ? ["title","body"].includes(k) : k !== "url" || key === "projects"}
                      />
                    )}
                  </label>
                );
              })}
        </div>
        <button
          className={primary}
          disabled={upload || (!draft?.id && rows.length >= limit)}
        >
          {key === "highlights"
            ? "Save highlights"
            : draft?.id
              ? "Update & publish"
              : "Add & publish"}
        </button>
        {draft && (
          <button type="button" className={btn} onClick={() => edit(null)}>
            Cancel
          </button>
        )}
      </form>
      {key !== "highlights" && (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((r, i) => (
            <article className="rounded-xl bg-white p-5 space-y-3" key={r.id}>
              {r.image && (
                <img
                  src={r.image}
                  alt=""
                  className="h-20 max-w-full object-contain"
                />
              )}
              <strong>{r.title}</strong>
              <p className="text-sm">
                {r.category} {r.body}
              </p>
              <div className="flex gap-2 flex-wrap">
                <button
                  className={btn}
                  disabled={upload}
                  onClick={(e) => {
                    edit(r);
                    say("");
                    e.currentTarget
                      .closest("fieldset")
                      .querySelector("form")
                      .scrollIntoView({ block: "center" });
                  }}
                >
                  Edit
                </button>
                {[-1, 1].map((d) => (
                  <button
                    className={btn}
                    key={d}
                    disabled={!rows[i + d] || !!draft}
                    onClick={() => move(i, d)}
                  >
                    {d < 0 ? "Up" : "Down"}
                  </button>
                ))}
                <button
                  className={btn}
                  disabled={!!draft}
                  onClick={() =>
                    confirm("Remove this entry from the homepage?") &&
                    save(rows.filter((x) => x !== r))
                  }
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </fieldset>
  );
}
