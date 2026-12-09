"use client";
import { useEffect, useState } from "react";
import { Link2, Play, Trash2, UploadCloud, Volume2, VolumeX } from "lucide-react";
import { uploadJson } from "../../api";
import UploadPill from "./UploadPill";
import { playClick } from "../public/clickSound";

const input = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3 py-3 text-xs text-pg-primary outline-none transition focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const AUDIO_TYPES = ["audio/mpeg", "audio/wav", "audio/ogg"];
const fix = file => (file.type === "audio/x-wav" || file.type === "audio/wave" ? "audio/wav" : file.type === "audio/mp3" ? "audio/mpeg" : file.type);
const toBase64 = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(",")[1]);
  reader.onerror = () => reject(new Error("Unable to read this file."));
  reader.readAsDataURL(file);
});

/** Admin control for the sidebar click sound on the Videos page: upload / replace (Edit), paste a link, preview, change volume,
 *  switch on/off and delete. Empty sound = the built-in soft click. Stored in videoSettings.clickSound* and published with "Save page". */
export default function SoundField({ settings = {}, token, onChange }) {
  const url = settings.clickSound?.url || "";
  const enabled = settings.clickSoundEnabled !== false;
  const volume = Number.isFinite(Number(settings.clickSoundVolume)) ? Number(settings.clickSoundVolume) : 0.6;
  const [source, setSource] = useState(settings.clickSound?.source || "upload");
  const [error, setError] = useState("");
  useEffect(() => { if (settings.clickSound?.source) setSource(settings.clickSound.source); }, [settings.clickSound?.source]);
  const patch = next => onChange({ ...settings, ...next });
  const test = () => playClick({ enabled: true, url, volume });

  async function upload(file, onProgress) {
    const fail = message => { setError(message); throw new Error(message); };
    const type = fix(file);
    if (!AUDIO_TYPES.includes(type)) fail("Please choose an MP3, WAV or OGG sound.");
    if (file.size > 3 * 1024 * 1024) fail("Please choose a sound smaller than 3 MB (click sounds are tiny - 1 to 2 seconds is enough).");
    setError("");
    try {
      const result = await uploadJson("/admin/uploads", { name: file.name, type, base64: await toBase64(file) }, { token, onProgress });
      patch({ clickSound: { kind: "audio", source: "upload", url: result.url } });
    } catch (err) { setError(err.message); throw err; }
  }

  return <div className="rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3 sm:p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-[11px] font-bold text-pg-ink">Sidebar menu click sound</span>
      <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-pg-ink">
        <input type="checkbox" checked={enabled} onChange={event => patch({ clickSoundEnabled: event.target.checked })} className="h-4 w-4 accent-[var(--pg-accent,#FF6428)]" />
        {enabled ? <><Volume2 size={14} />Sound on</> : <><VolumeX size={14} />Sound off</>}
      </label>
    </div>
    <p className="mt-1 text-[10px] leading-4 text-pg-muted">Played when a visitor clicks a menu in the sidebar. Leave it empty to use the built-in soft click. Upload a new file to change it, or delete it to go back to the default.</p>

    <div className="mt-3 inline-flex rounded-lg bg-pg-bg p-1">
      <button type="button" onClick={() => setSource("upload")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[10px] font-bold transition ${source === "upload" ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted"}`}><UploadCloud size={13} />Local upload</button>
      <button type="button" onClick={() => setSource("url")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[10px] font-bold transition ${source === "url" ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted"}`}><Link2 size={13} />Use URL</button>
    </div>
    {source === "url"
      ? <label className="mt-3 block text-[10px] font-semibold text-pg-muted">Sound URL (MP3 / WAV / OGG)<input value={url} onChange={event => patch({ clickSound: { kind: "audio", source: "url", url: event.target.value } })} placeholder="https://example.com/click.mp3" className={input} /></label>
      : <div className="mt-3"><UploadPill accept="audio/mpeg,audio/wav,audio/ogg" idleText="Drop sound to upload" onUpload={upload} /><p className="mt-2 text-[9px] text-pg-muted">MP3 / WAV / OGG · up to 3 MB</p></div>}

    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-pg-primary/10 bg-white p-3">
      <div className="min-w-0 flex-1 text-[11px]"><span className="font-semibold text-pg-ink">{url ? "Custom sound" : "Default click (built-in)"}</span>{url && <span className="mt-0.5 block truncate text-[10px] text-pg-muted">{url}</span>}</div>
      <button type="button" onClick={test} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-primary px-3 py-2 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><Play size={13} fill="currentColor" />Test</button>
      {url && <button type="button" onClick={() => { if (window.confirm("Delete this sound and go back to the default click?")) patch({ clickSound: { kind: "audio", source: "url", url: "" } }); }} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#b13d32] ring-1 ring-pg-primary/10 hover:ring-[#b13d32]"><Trash2 size={13} />Delete</button>}
    </div>

    <label className="mt-3 block text-[11px] font-semibold text-pg-ink">Volume · {Math.round(volume * 100)}%
      <input type="range" min={0} max={1} step={0.05} value={volume} onChange={event => patch({ clickSoundVolume: Number(event.target.value) })} className="mt-2 w-full accent-[var(--pg-accent,#FF6428)]" /></label>
    {error && <p role="alert" className="mt-2 text-[10px] text-red-600">{error}</p>}
  </div>;
}
