"use client";
import { useEffect, useMemo, useState } from "react";
import { Code2, RefreshCw } from "lucide-react";
import { request } from "../../api";

/** Shows code-owned pages and code-contributed sections without creating extra menu entries. */
export default function CodePageBanner({ item, token, onContentChange }) {
  const ownSource = item.pageContent?.codeSource;
  const contributions = item.pageContent?.codeContributions || [];
  const sources = useMemo(() => [
    ...(ownSource ? [{ slug: item.slug, file: ownSource.file, kind: "page" }] : []),
    ...contributions.filter(source => (source.sectionIds?.length || 0) > 0 || (source.popupIds?.length || 0) > 0).map(source => ({ slug: source.slug, file: source.file, kind: "sections" })),
  ], [ownSource, item.slug, contributions]);
  const [statuses, setStatuses] = useState({});
  const [busySlug, setBusySlug] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sources.length) return undefined;
    let active = true;
    request("/admin/code-pages", { token }).then(report => {
      if (!active) return;
      setStatuses(Object.fromEntries(sources.map(source => [source.slug, report.pages?.find(page => page.slug === source.slug)?.status || "synced"])));
    }).catch(() => {});
    return () => { active = false; };
  }, [token, sources]);

  if (!sources.length) return null;

  async function reload(source) {
    const message = source.kind === "sections"
      ? "Replace this page's contributed sections with the latest code version? Visual edits to those sections will be lost."
      : "Replace this page's current design with the version from the code file? Visual edits will be lost.";
    if (!window.confirm(message)) return;
    setBusySlug(source.slug);
    setError("");
    try {
      const result = await request("/admin/code-pages/reset", { method: "POST", token, body: JSON.stringify({ slug: source.slug }) });
      onContentChange({
        design: result.design,
        ...(result.codeSource ? { codeSource: result.codeSource } : {}),
        ...(result.codeContributions ? { codeContributions: result.codeContributions } : {}),
      });
      setStatuses(old => ({ ...old, [source.slug]: "synced" }));
    } catch (err) { setError(err.message); }
    finally { setBusySlug(""); }
  }

  return <section className="space-y-2 rounded-2xl border border-pg-secondary/20 bg-pg-bg p-4">
    {sources.map(source => {
      const status = statuses[source.slug] || "synced";
      const changed = status === "code-changed";
      const edited = status === "edited";
      return <div key={source.slug} className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3 text-[11px] leading-5 text-pg-ink">
          <Code2 size={17} className="mt-0.5 shrink-0 text-pg-secondary-ink" />
          <p className="min-w-0"><b>{source.kind === "sections" ? "Code sections in this page" : "Page created from code"}</b>
            <span className="block truncate font-mono text-[10px]">server/src/code-pages/pages/{source.file}</span>
            <span>{changed ? "The source code changed after visual edits. Reload only when you want to replace those edits." : edited ? "These sections have visual edits that are being preserved." : "The code sections are available as editable sections in Design Studio Layers."}</span>
          </p>
        </div>
        <button onClick={() => reload(source)} disabled={Boolean(busySlug)} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-pg-secondary-ink transition hover:bg-pg-bg disabled:opacity-50">
          <RefreshCw size={13} className={busySlug === source.slug ? "animate-spin" : ""} />Reload from code
        </button>
      </div>;
    })}
    {error && <p className="text-[11px] text-[#b13d32]">{error}</p>}
  </section>;
}
