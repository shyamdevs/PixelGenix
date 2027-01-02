"use client";
import { useEffect, useState } from "react";
import { Eye, Pencil, Save, ExternalLink } from "lucide-react";
import { request } from "../../api";
import PolicyText from "../PolicyText";

const labels = {
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
  refund: "Refund Policy",
};
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-pg-primary/15 px-4 py-3 text-sm font-bold transition hover:shadow-md disabled:opacity-50";
const field =
  "mt-2 block w-full rounded-xl border border-pg-primary/15 bg-pg-bg-soft px-4 py-3 font-normal text-pg-ink focus:outline-pg-secondary";
const today = () =>
  new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
export default function PolicyPanel({ token }) {
  const [records, setRecords] = useState(null);
  const [slug, setSlug] = useState("privacy");
  const [changes, setChanges] = useState({});
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let current = true;
    request("/admin/policies", { token })
      .then((list) => {
        if (current)
          setRecords(Object.fromEntries(list.map((row) => [row._id, row])));
      })
      .catch((e) => {
        if (current) setNote(e.message);
      });
    return () => {
      current = false;
    };
  }, [token, reload]);
  const dirty = Object.keys(changes).length > 0;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  if (!records)
    return (
      <div role="status">
        {note || "Loading policies…"}{" "}
        {note && (
          <button
            className={button}
            onClick={() => {
              setNote("");
              setReload((v) => v + 1);
            }}
          >
            Retry
          </button>
        )}
      </div>
    );
  const row = records[slug];
  const copy = changes[slug] ||
    row?.draft || { title: labels[slug], effective: today(), body: "" };
  const edit = (patch) => {
    setNote("");
    setChanges({ ...changes, [slug]: { ...copy, ...patch } });
  };
  const save = async (action) => {
    if (busy) return;
    if (
      action === "publish" &&
      !window.confirm(
        "Publish this version immediately? The effective date is displayed on the page and does not schedule publication.",
      )
    )
      return;
    if (
      action === "unpublish" &&
      !window.confirm(
        "Remove this policy from the website and keep its saved draft?",
      )
    )
      return;
    setBusy(true);
    setNote("");
    try {
      const next = await request("/admin/policies/" + slug, {
        method: "PUT",
        token,
        body: JSON.stringify({ ...copy, action, revision: row?.revision || 0 }),
      });
      setRecords({ ...records, [slug]: next });
      if (action !== "unpublish") {
        const rest = { ...changes };
        delete rest[slug];
        setChanges(rest);
      }
      setNote(
        {
          save: "Draft saved. The public page is unchanged.",
          publish: "Published. The link is now in the footer.",
          unpublish: "Unpublished. Your saved draft is still available.",
        }[action],
      );
    } catch (e) {
      setNote(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="rounded-3xl border border-pg-primary/10 bg-white p-4 text-pg-primary shadow-sm md:p-8">
      <div className="flex flex-wrap gap-2">
        {Object.entries(labels).map(([key, label]) => (
          <button
            key={key}
            disabled={busy}
            aria-pressed={slug === key}
            className={
              button +
              (key === slug ? " bg-pg-primary text-white" : " bg-pg-bg-soft")
            }
            onClick={() => {
              setSlug(key);
              setPreview(false);
              setNote("");
            }}
          >
            {label}
            {changes[key] ? " *" : ""}
          </button>
        ))}
      </div>
      <div className="my-6 flex flex-wrap items-center justify-between gap-3 border-b border-pg-primary/10 pb-4 text-sm">
        {row?.live ? (
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={"/policies/" + slug}
            className="inline-flex items-center gap-2 font-bold text-emerald-700"
          >
            View published version <ExternalLink size={15} />
          </a>
        ) : (
          <span>Not published</span>
        )}
        <button className={button} onClick={() => setPreview(!preview)}>
          {preview ? (
            <>
              <Pencil size={16} />
              Edit
            </>
          ) : (
            <>
              <Eye size={16} />
              Preview
            </>
          )}
        </button>
      </div>
      {preview ? (
        <PolicyText {...copy} />
      ) : (
        <fieldset
          disabled={busy}
          className="grid gap-5 text-sm font-bold sm:grid-cols-[1fr_auto]"
        >
          <label>
            Page title
            <input
              className={field}
              maxLength={140}
              value={copy.title}
              onChange={(e) => edit({ title: e.target.value })}
            />
          </label>
          <label>
            Effective date
            <input
              className={field}
              type="date"
              value={copy.effective}
              onChange={(e) => edit({ effective: e.target.value })}
            />
          </label>
          <label className="sm:col-span-2">
            Policy text
            <textarea
              data-lenis-prevent
              className={field + " leading-7"}
              rows={14}
              maxLength={50000}
              value={copy.body}
              placeholder="Paste the approved policy text here."
              onChange={(e) => edit({ body: e.target.value })}
            />
            <span className="mt-2 block text-xs font-normal text-pg-muted">
              Separate paragraphs with a blank line. Start a heading with ## and
              a space. · {copy.body.length} / 50,000
            </span>
          </label>
        </fieldset>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <button disabled={busy} className={button} onClick={() => save("save")}>
          <Save size={16} />
          Save draft
        </button>
        <button
          disabled={busy}
          className={button + " bg-pg-primary text-white"}
          onClick={() => save("publish")}
        >
          Publish now
        </button>
        {row?.live && (
          <button
            disabled={busy}
            className={button + " text-red-700"}
            onClick={() => save("unpublish")}
          >
            Unpublish
          </button>
        )}
      </div>
      <p role="status" className="mt-3 text-sm">
        {busy ? "Saving…" : note}
      </p>
      {dirty && (
        <p className="text-xs text-pg-muted">
          * Save your changes before leaving Policies.
        </p>
      )}
    </section>
  );
}
