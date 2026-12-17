"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Check, ImageIcon, Trash2 } from "lucide-react";
import { Avatar, AVATAR_IDS, ProfileImage } from "../Avatar";
import UploadPill from "../admin/UploadPill";
import CropDialog from "./CropDialog";

/** Sign-up step 4: a photo (drag onto the circle or upload) or one of the 10 avatars. */
export default function PhotoStep({ photo, avatarId, onPhoto, onAvatar, onSubmit, busy }) {
  const [file, setFile] = useState(null);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");
  const input = useRef(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const take = picked => {
    if (!picked) return;
    if (!/^image\/(jpeg|png|webp)$/.test(picked.type)) return setProblem("Use a JPG, PNG or WebP photo.");
    if (picked.size > 15 * 1048576) return setProblem("That photo is bigger than 15 MB.");
    setProblem(""); setFile(picked);
  };
  // same upload animation as the admin panel: read the file with smooth progress, then open the editor
  const upload = async (picked, progress) => {
    if (!/^image\/(jpeg|png|webp)$/.test(picked.type) || picked.size > 15 * 1048576) { take(picked); throw new Error("invalid"); }
    const start = performance.now();
    await new Promise(done => { const tick = now => { const k = Math.min(1, (now - start) / 1100); progress(k * k * (3 - 2 * k)); k < 1 ? requestAnimationFrame(tick) : done(); }; requestAnimationFrame(tick); });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => take(picked), 900);
  };
  const preview = photo ? { avatar: { kind: "photo", src: photo } } : null;

  return <div>
    <h1 className="acc-h1" style={{ fontSize: 25 }}>Add a profile photo</h1>
    <p className="acc-sub">Drag a photo onto the circle, or upload one.</p>
    <div className="acc-body" style={{ marginTop: 20 }}>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event => { take(event.target.files?.[0]); event.target.value = ""; }} />
      <div className="ph-drop">
        <div className={`ph-circle ${over ? "over" : ""} ${photo ? "has" : ""}`} role="button" tabIndex={0} aria-label="Add photo"
          onClick={() => input.current?.click()} onKeyDown={event => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), input.current?.click())}
          onDragOver={event => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={event => { event.preventDefault(); setOver(false); take(event.dataTransfer.files?.[0]); }}>
          {preview ? <ProfileImage student={preview} size={92} /> : avatarId ? <Avatar id={avatarId} size={92} /> : <span><Camera size={24} />Add photo</span>}
        </div>
        <div className="ph-copy"><b>Upload a photo</b><small>Drag it here or choose a file · JPG, PNG, WebP</small>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {photo && <button type="button" className="acc-btn-ghost" onClick={() => onPhoto("")}><Trash2 size={15} />Remove</button>}</div></div>
      </div>
      <UploadPill accept="image/jpeg,image/png,image/webp" onUpload={upload} idleText={photo ? "Change photo" : "Upload your photo"} />
      {problem && <p className="acc-err" style={{ marginTop: 12 }}>{problem}</p>}
      <p className="ph-or">{photo ? "OR USE AN AVATAR INSTEAD" : "OR PICK AN AVATAR"}</p>
      <div className="ph-avatars" role="radiogroup" aria-label="Choose an avatar">
        {AVATAR_IDS.map(id => { const on = avatarId === id && !photo; return <button key={id} type="button" role="radio" aria-checked={on} aria-label={`Avatar ${id.slice(1)}`} className={`ph-av ${on ? "on" : ""}`} onClick={() => onAvatar(id)}>
          <Avatar id={id} size={100} className="!h-full !w-full" />{on && <span className="tick"><Check size={11} strokeWidth={4} /></span>}</button>; })}
      </div>
      <button type="button" className="acc-btn cta" style={{ marginTop: 22 }} disabled={busy} onClick={onSubmit}>{busy ? <><span className="acc-spin" />Creating account</> : "Create account"}</button>
    </div>
    {file && <CropDialog file={file} onCancel={() => setFile(null)} onSave={data => { onPhoto(data); setFile(null); }} />}
  </div>;
}
