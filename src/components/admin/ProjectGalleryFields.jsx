"use client";
import { useState } from "react";
import { uploadFile } from "../../api";

export default function ProjectGalleryFields({ draft, set, token, busy, onBusy }) {
  const [notice, notify] = useState("");
  const images = draft.gallery || [];
  function move(i, by) {
    const next = images.slice();
    next.splice(i + by, 0, ...next.splice(i, 1));
    set({gallery: next});
  }
  async function add(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length || busy) return;
    if (files.length + images.length > 20) return notify("Choose up to 20 additional screenshots in total.");
    if (files.some(f => !["image/jpeg","image/webp","image/png","image/gif"].includes(f.type) || f.size > 12*1024*1024))
      return notify("Use JPG, PNG, WebP or GIF files up to 12 MB each.");
    const next = [...images];
    onBusy(true);
    try {
      for (const [i,file] of files.entries()) {
        notify(`Uploading ${i+1} of ${files.length}…`);
        const result = await uploadFile(file, {token, onProgress: () => {}});
        if (!result?.url) throw new Error("Upload failed");
        next.push({url:result.url,kind:"image",source:"upload"});
        set({gallery:[...next]});
      }
      notify("Screenshots added. Save this project to keep them.");
    } catch (error) {
      notify(`Stopped at ${files[next.length-images.length]?.name || "upload"}. ${error.message} Earlier uploads are kept in the form.`);
    } finally { onBusy(false); }
  }
  const action = "rounded-lg border px-2 py-1.5 disabled:opacity-30";
  return <div className="mt-4 space-y-3 text-xs text-pg-ink">
    <label className="block font-semibold">Long description ({draft.longDescription?.length || 0}/5000)
      <textarea rows={5} maxLength={5000} className="mt-2 block w-full rounded-xl border bg-white p-3 font-normal text-pg-primary"
        value={draft.longDescription || ""} onChange={e=>set({longDescription:e.target.value})}
        placeholder="Shown in the project gallery. Leave empty to use the short description."/>
    </label>
    <label className="block font-semibold">Additional screenshots ({images.length}/20)
      <input type="file" multiple disabled={busy || images.length>=20} onChange={add}
        accept="image/jpeg,image/png,image/webp,image/gif" className="mt-2 block w-full rounded-xl border bg-white p-3"/>
    </label>
    <p>The main screenshot stays first. Select several images at once, then arrange them below.</p>
    <p role="status">{notice}</p>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((m,i)=><div key={m.url+i} className="rounded-xl border bg-white p-2">
        <img src={m.url} alt={`Screenshot ${i+2}`} className="mb-2 h-24 w-full object-contain"/>
        <div className="flex flex-wrap gap-1">
          <button type="button" className={action} disabled={busy||!i} aria-label={`Move screenshot ${i+2} earlier`} onClick={()=>move(i,-1)}>←</button>
          <button type="button" className={action} disabled={busy||i===images.length-1} aria-label={`Move screenshot ${i+2} later`} onClick={()=>move(i,1)}>→</button>
          <button type="button" className={action} disabled={busy} onClick={()=>set({gallery:images.filter((_,j)=>j!==i)})}>Remove</button>
        </div>
      </div>)}
    </div>
  </div>;
}
