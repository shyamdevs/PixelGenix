"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Play, Trash2 } from "lucide-react";
import ProjectFolder from "../public/projects/ProjectFolder";
import { listVideos, removeVideo } from "../../lib/offlineVideos";

/* Saved classes, shown like the Projects page: one folder per category, the saved videos peek out of it (first frame as the cover).
   Click a folder to open it and see / play / remove its videos. Videos live inside this browser (IndexedDB). */
export default function MyClasses() {
  const [videos, setVideos] = useState(null);
  const [playing, setPlaying] = useState("");
  const [open, setOpen] = useState(null);
  const load = () => listVideos().then(setVideos).catch(() => setVideos([]));
  useEffect(() => { load(); }, []);
  useEffect(() => () => { if (playing) URL.revokeObjectURL(playing); }, [playing]);

  // one blob URL per saved video: used as the folder card cover (first frame) and revoked when the list changes
  const covers = useMemo(() => Object.fromEntries((videos || []).map(v => [v.key, URL.createObjectURL(v.blob)])), [videos]);
  useEffect(() => () => Object.values(covers).forEach(url => URL.revokeObjectURL(url)), [covers]);

  const folders = [...new Set((videos || []).map(v => v.folder))];
  useEffect(() => { if (open && videos && !folders.includes(open)) setOpen(null); }, [videos]); // eslint-disable-line react-hooks/exhaustive-deps
  const inFolder = name => (videos || []).filter(v => v.folder === name);
  const itemsOf = name => inFolder(name).map(v => ({ id: v.key, title: v.title, media: [{ url: covers[v.key], kind: "video" }] }));
  const count = videos?.length || 0;

  return <section className="pf-card">
    <h2>My classes</h2>
    <p>{videos ? `${folders.length} ${folders.length === 1 ? "folder" : "folders"} · ${count} ${count === 1 ? "class" : "classes"} saved on this device, inside the website.` : "Videos saved on this device, inside the website."}</p>
    {playing && <video src={playing} controls autoPlay controlsList="nodownload" onContextMenu={e => e.preventDefault()} className="pf-video" />}
    {videos && !videos.length && <p>Nothing saved yet. Press Download on a class video in Courses.</p>}

    {!open && folders.length > 0 && <div className="fd-grid pf-folders">
      {folders.map((folder, index) => <ProjectFolder key={folder} menu={{ id: folder, label: folder }} items={itemsOf(folder)} tone={index} nouns={["class", "classes"]} onOpen={setOpen} />)}
    </div>}

    {open && <div className="pf-folder-open">
      <button type="button" className="pf-back" onClick={() => { setOpen(null); setPlaying(""); }}><ChevronLeft size={16} />All classes</button>
      <h3>{open}</h3>
      {inFolder(open).map(v => <div key={v.key} className="pf-row">
        <button type="button" onClick={() => setPlaying(URL.createObjectURL(v.blob))}><Play size={15} />{v.title}</button>
        <button type="button" aria-label={`Remove ${v.title}`} onClick={() => { setPlaying(""); removeVideo(v.key).then(load); }}><Trash2 size={15} /></button>
      </div>)}
    </div>}
  </section>;
}
