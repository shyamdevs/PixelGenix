"use client";
import UploadPill from "./UploadPill";
import { request, uploadFile, uploadBinary } from "../../api";
const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const label = "block text-[11px] font-semibold text-pg-ink";

export default function VideoForm({ draft, setDraft, token, menus = [] }) {
  const patch = next => setDraft(current => ({ ...current, ...next }));
  const input = (key, text, props = {}) => <label className={label}>{text}
    <input {...props} value={draft[key] ?? ""} onChange={e => patch({ [key]: e.target.value })} className={field} /></label>;
  const uploadVideo = async (file, onProgress) => {
    const { url, fields, mode } = await request("/admin/courses/sign", { method: "POST", token });
    if(mode==="vps"){
      const up=await uploadBinary(file,{token,onProgress,course:true});
      return patch({publicId:up.public_id,format:up.format});
    }
    const body = new FormData();
    Object.entries(fields).forEach(([k, v]) => body.append(k, v));
    body.append("file", file);
    const up = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", url);
      xhr.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
      xhr.onload = () => { const data = JSON.parse(xhr.responseText); data.public_id ? resolve(data) : reject(new Error(data.error?.message || "Upload failed")); };
      xhr.onerror = () => reject(new Error("Upload failed"));
      xhr.send(body);
    });
    patch({ publicId: up.public_id, format: up.format });
  };
  return <div className="mt-4 grid gap-5 lg:grid-cols-2">
    <div className="space-y-4">
      <div className={label}>Class video (upload MP4 / WebM)
        <UploadPill accept="video/mp4,video/webm" onUpload={uploadVideo} />
        {draft._id && <p className="mt-1 font-normal text-pg-muted">Upload only if you want to replace the video.</p>}</div>
      <div className={label}>Thumbnail image (optional)
        <UploadPill accept="image/*" onUpload={async (file, onProgress) => patch({ poster: (await uploadFile(file, { token, onProgress })).url })} />
        {draft.poster && <img src={draft.poster} alt="" className="mt-2 h-24 rounded-lg object-contain" />}</div>
    </div>
    <div className="space-y-4">
      <label className={label}>Class menu<select required value={draft.menuId || ""} onChange={e => patch({ menuId: e.target.value })} className={field}>
        <option value="">{menus.length ? "Choose a menu…" : "Add a class menu first"}</option>
        {menus.map(menu => <option key={menu._id} value={menu._id}>{menu.label}</option>)}</select></label>
      {input("title", "Class title", { required: true, maxLength: 140 })}
      {input("language", "Language", { required: true, placeholder: "Hindi" })}
      {input("tagsText", "Tags (comma separated)")}
      <label className={label}>Details<textarea rows={4} maxLength={1500} value={draft.description} onChange={e => patch({ description: e.target.value })} className={field} /></label>
      <label className={label}>Access<select value={draft.access} onChange={e => patch({ access: e.target.value })} className={field}><option value="free">Free</option><option value="paid">Paid</option></select></label>
      {draft.access === "paid" && <div className="grid grid-cols-2 gap-3">
        {input("price", "Price ₹", { type: "number", min: 1, required: true })}
        {input("accessDays", "Access days", { type: "number", min: 1, required: true })}
      </div>}
    </div>
  </div>;
}

