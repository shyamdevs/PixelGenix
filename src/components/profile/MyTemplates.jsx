"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Download } from "lucide-react";
import ProjectFolder from "../public/projects/ProjectFolder";
import { request } from "../../api";
import { getStudent } from "../../lib/studentAuth";
import { templateLink, openFile } from "../../lib/templateStore";
import { showNotice } from "../../lib/accountAlerts";

const day = value => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/* Templates the student has taken with a plan, shown like My classes: one folder per template menu (all "Static" templates sit in the
   "Static" folder). Click a folder to see its templates and download the source files again. */
export default function MyTemplates() {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { request("/learn/templates/my", { token: getStudent()?.token }).then(setData).catch(e => setError(e.message)); }, []);

  const owned = data?.owned || [];
  const folders = useMemo(() => [...new Set(owned.map(item => item.menuLabel))], [owned]);
  const inFolder = name => owned.filter(item => item.menuLabel === name);
  const itemsOf = name => inFolder(name).map(item => ({ id: item.templateId, title: item.title, media: item.image ? [{ url: item.image, kind: "image" }] : [] }));
  useEffect(() => { if (open && data && !folders.includes(open)) setOpen(null); }, [data]); // eslint-disable-line react-hooks/exhaustive-deps
  const plan = data?.subscription;

  const download = async item => {
    setBusy(item.templateId);
    try { openFile((await templateLink(item.templateId, getStudent()?.token)).url); }
    catch (e) { showNotice({ icon: "info", title: e.data?.code === "NO_PLAN" ? "Your plan has ended" : "Could not download", text: e.data?.code === "NO_PLAN" ? "Buy a plan on the Templates page to download your templates again." : e.message }); }
    setBusy("");
  };

  return <section className="pf-card">
    <h2>Templates</h2>
    <p>{data ? `${folders.length} ${folders.length === 1 ? "folder" : "folders"} · ${owned.length} ${owned.length === 1 ? "template" : "templates"} in your account.` : "Website templates you have downloaded."}</p>
    {error && <p className="acc-err">{error}</p>}
    {data && <p>{plan
      ? <><b>{plan.planName}</b> plan · valid till {day(plan.expiresAt)}{plan.limit > 0 ? ` · ${plan.used} of ${plan.limit} downloads used` : " · unlimited downloads"}</>
      : "You have no active plan. Choose a plan on the Templates page to download templates."}</p>}
    {data && !owned.length && <p>Nothing here yet. Open a template on the Templates page and press Download.</p>}

    {!open && folders.length > 0 && <div className="fd-grid pf-folders">
      {folders.map((folder, index) => <ProjectFolder key={folder} menu={{ id: folder, label: folder }} items={itemsOf(folder)} tone={index} nouns={["template", "templates"]} onOpen={setOpen} />)}
    </div>}

    {open && <div className="pf-folder-open">
      <button type="button" className="pf-back" onClick={() => setOpen(null)}><ChevronLeft size={16} />All templates</button>
      <h3>{open}</h3>
      {inFolder(open).map(item => <div key={item.templateId} className="pf-row">
        <span className="pf-tpl">{item.image ? <img src={item.image} alt="" /> : null}<span>{item.title}<small>Added {day(item.takenAt)}</small></span></span>
        <button type="button" disabled={busy === item.templateId || !item.available} onClick={() => download(item)}><Download size={15} />{item.available ? (busy === item.templateId ? "Please wait…" : "Download") : "Unavailable"}</button>
      </div>)}
    </div>}
  </section>;
}
