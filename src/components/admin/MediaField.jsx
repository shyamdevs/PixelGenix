"use client";

import { useEffect, useState } from "react";
import { Link2, UploadCloud } from "lucide-react";
import { uploadFile } from "../../api";
import UploadPill from "./UploadPill";

const input = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3 py-3 text-xs text-pg-primary outline-none transition focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read this file."));
    reader.readAsDataURL(file);
  });
}

export default function MediaField({ label, media = {}, token, onChange, imageOnly = false, videoOnly = false, onBusy }) {
  const [source, setSource] = useState(media.source || "url");
  const [error, setError] = useState("");
  useEffect(() => setSource(media.source || "url"), [media.source]);
  const kind = videoOnly || !imageOnly && media.kind === "video" ? "video" : "image";
  const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"], VIDEO_TYPES = ["video/mp4", "video/webm"];
  /** Called by the upload pill with the chosen/dropped file; it reports progress (0..1) and rejects on any problem. */
  async function upload(file, onProgress) {
    const fail = message => { setError(message); throw new Error(message); };
    if (!(kind === "video" ? VIDEO_TYPES : IMAGE_TYPES).includes(file.type)) fail(kind === "video" ? "Please choose an MP4 or WebM video." : "Please choose a JPG, PNG, WebP or GIF image.");
    const limit = file.type.startsWith("video/") ? 100 : 12;
    if (file.size > limit * 1024 * 1024) fail(`Please select a file smaller than ${limit} MB.`);
    setError("");
    try {
      onBusy?.(true);
      const result = await uploadFile(file, { token, onProgress });
      onChange({ kind: file.type.startsWith("video/") ? "video" : "image", source: "upload", url: result.url });
      setSource("upload");
    } catch (err) { setError(err.message); throw err; } finally { onBusy?.(false); }
  }
  return (
    <div className="rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[11px] font-bold text-pg-ink">{label}</span>{!imageOnly && !videoOnly && <select value={kind} onChange={event => onChange({ ...media, kind: event.target.value })} className="rounded-lg border border-pg-primary/15 bg-white px-3 py-2 text-[11px] text-pg-ink"><option value="image">Image</option><option value="video">Video</option></select>}</div>
      <div className="mt-3 inline-flex rounded-lg bg-pg-bg p-1"><button type="button" onClick={() => setSource("url")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[10px] font-bold transition ${source === "url" ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted"}`}><Link2 size={13} />Use URL</button><button type="button" onClick={() => setSource("upload")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[10px] font-bold transition ${source === "upload" ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted"}`}><UploadCloud size={13} />Local upload</button></div>
      {source === "url" ? <label className="mt-3 block text-[10px] font-semibold text-pg-muted">Media URL<input value={media.url || ""} onChange={event => onChange({ ...media, kind, source: "url", url: event.target.value })} placeholder={kind === "video" ? "https://example.com/preview.mp4" : "https://example.com/image.jpg"} className={input} /></label> : <div className="mt-3"><UploadPill accept={kind === "video" ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp,image/gif"} onUpload={upload} /><p className="mt-2 text-[9px] text-pg-muted">Images up to 12 MB · Videos up to 100 MB (MP4/WebM)</p></div>}
      {error && <p role="alert" className="mt-2 text-[10px] text-red-600">{error}</p>}
      {media.url && <div className="mt-3 overflow-hidden rounded-lg border border-pg-primary/10 bg-pg-night">{kind === "video" ? <video src={media.url} controls muted playsInline className="max-h-56 w-full object-contain" /> : <img src={media.url} alt="Selected media preview" className="max-h-56 w-full object-contain" />}</div>}
    </div>
  );
}