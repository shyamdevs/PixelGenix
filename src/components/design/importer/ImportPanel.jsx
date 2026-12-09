"use client";
import { useMemo, useRef, useState } from "react";
import { Copy, FileUp, Image as ImageIcon, Import, Wand2 } from "lucide-react";
import MediaField from "../../admin/MediaField";
import SectionView from "../SectionView";
import { Seg } from "../studio/controls";
import { parseDesignMd } from "./parseDesignMd";
import { AI_PROMPT, DESIGN_MD_TEMPLATE } from "./designMdGuide";
import useImportActions from "./useImportActions";

const btn = "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-[11px] font-bold transition disabled:opacity-40";

/** "Import" tab: design image and/or design.md → preview → Design Studio sections (AI fills in what is missing). */
export default function ImportPanel({ item, token, onContentChange, onImported }) {
  const saved = item.pageContent?.importDesign || {};
  const md = saved.md || "";
  const image = saved.image || { kind: "image", source: "url", url: "" };
  const set = patch => onContentChange({ importDesign: { image, md, ...patch } });
  const result = useMemo(() => parseDesignMd(md, { stable: true }), [md]);
  const act = useImportActions({ item, token, md, image, setMd: value => set({ md: value }), onContentChange, onImported });
  const [view, setView] = useState("both");
  const [notice, setNotice] = useState("");
  const fileInput = useRef(null);
  const hasSource = Boolean(image.url || md.trim());
  const ready = result.blockCount > 0;
  const copy = async (text, label) => {
    try { await navigator.clipboard.writeText(text); setNotice(`${label} copied.`); } catch { setNotice("Copy was blocked by the browser."); }
  };
  const readFile = async event => {
    const file = event.target.files?.[0];
    if (file) set({ md: await file.text() });
    event.target.value = "";
  };
  const importLabel = ready ? "Import into Design Studio" : "Build with AI & import";
  const preview = <div className="ds-root overflow-hidden rounded-xl border border-pg-primary/10 bg-white">{result.sections.map(section => <SectionView key={section.id} section={section} />)}{!ready && <p className="p-10 text-center text-xs text-pg-muted">The page appears here once design.md is in the importer format — or click <b>Build with AI &amp; import</b> to create it from your image / notes.</p>}</div>;
  const reference = image.url ? <img src={image.url} alt="Reference design" className="w-full rounded-xl border border-pg-primary/10" /> : <p className="rounded-xl border border-dashed border-pg-primary/20 p-10 text-center text-xs text-pg-muted">Add the design image on the left.</p>;
  return <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
    <div className="space-y-4 rounded-2xl border border-pg-primary/10 bg-white p-4">
      <MediaField label="Design image (screenshot / mockup)" media={image} token={token} onChange={value => set({ image: { ...value, kind: "image" } })} />
      <div><div className="flex items-center justify-between"><span className="text-[10px] font-semibold text-pg-muted">design.md (optional)</span>
        <button onClick={() => fileInput.current?.click()} className="inline-flex items-center gap-1 text-[10px] font-bold text-pg-secondary-ink"><FileUp size={12} />Upload .md file</button></div>
        <input ref={fileInput} type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden onChange={readFile} />
        <textarea value={md} onChange={e => set({ md: e.target.value })} rows={14} spellCheck={false} placeholder="Paste design.md here — any style of notes works when AI builds it, the importer format works without AI." className="mt-1 w-full resize-y rounded-lg border border-pg-primary/15 bg-pg-bg-soft p-3 font-mono text-[11px] leading-5 text-pg-primary outline-none focus:border-pg-secondary" /></div>
      <button disabled={!hasSource || act.busy} onClick={act.generate} className={`${btn} w-full bg-pg-bg text-pg-secondary-ink`}><Wand2 size={13} />{act.busy ? "AI is working…" : "Generate design.md with AI"}</button>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => copy(DESIGN_MD_TEMPLATE, "Template")} className={`${btn} bg-pg-bg-soft text-pg-muted`}><Copy size={12} />Copy template</button>
        <button onClick={() => copy(AI_PROMPT, "AI prompt")} className={`${btn} bg-pg-bg-soft text-pg-muted`}><Copy size={12} />Copy AI prompt</button>
      </div>
      {notice && <p className="text-[10px] font-semibold text-pg-secondary-ink">{notice}</p>}
      {act.info && <p className="text-[10px] font-semibold text-pg-secondary-ink">{act.info}</p>}
      {act.error && <p className="rounded-lg bg-red-50 p-3 text-[11px] leading-5 text-red-600">{act.error}</p>}
      {md.trim() && <p className="text-[11px] font-semibold text-pg-ink">{result.sections.length} sections · {result.blockCount} blocks understood</p>}
      {result.warnings.length > 0 && <ul className="m-0 max-h-32 list-none space-y-1 overflow-y-auto rounded-lg bg-amber-50 p-3 text-[10px] leading-4 text-amber-800">{result.warnings.slice(0, 20).map(w => <li key={w}>{w}</li>)}</ul>}
    </div>
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-pg-primary/10 bg-white p-3">
        <div className="w-64"><Seg label="Show" value={view} onChange={setView} options={[["preview", "Result"], ["reference", "Image"], ["both", "Side by side"]]} /></div>
        <div className="flex flex-wrap gap-2">
          <button disabled={!image.url} onClick={act.insertPicture} className={`${btn} bg-pg-bg-soft text-pg-muted`}><ImageIcon size={13} />Insert image as a picture</button>
          <button disabled={!hasSource || act.busy} onClick={() => act.run("add")} className={`${btn} bg-pg-bg text-pg-secondary-ink`}>Add to Studio page</button>
          <button disabled={!hasSource || act.busy} onClick={() => act.run("replace")} className={`${btn} bg-pg-primary text-white hover:bg-pg-primary-dark`}><Import size={13} />{act.busy ? "Working…" : importLabel}</button></div>
      </div>
      <div className={`max-h-[75vh] gap-4 overflow-auto ${view === "both" ? "grid md:grid-cols-2" : ""}`}>{view !== "reference" && preview}{view !== "preview" && reference}</div>
    </div>
  </div>;
}
