"use client";
import { uploadFile } from "../../api";
import UploadPill from "./UploadPill";
const box = "mt-1 block w-full rounded-lg border p-2 text-xs";

export default function SchemaFields({ fields, value = {}, onChange, token }) {
  return fields.map(([key, label, type = "text", sub]) => {
    const set = next => onChange(old => ({ ...old, [key]: typeof next === "function" ? next(old[key]) : next }));
    if (type === "list") {
      const items = value[key] || [];
      return <fieldset key={key} className="mt-3 rounded-lg border p-3"><legend className="text-xs font-bold">{label}</legend>
        {items.map((item, i) => <div key={i} className="mb-3 border-b pb-3">
          <SchemaFields fields={sub} value={item} token={token} onChange={update => set(list => list.map((x, n) => n === i ? update(x) : x))} />
          <button type="button" onClick={() => set(list => list.filter((_, n) => n !== i))} className="mt-1 text-xs text-red-600">Remove</button>
        </div>)}
        <button type="button" onClick={() => set(list => [...(list || []), {}])} className="text-xs font-bold text-pg-primary">+ Add</button>
      </fieldset>;
    }
    if (type === "image") return <div key={key} className="mt-2 block text-xs">{label}
      <UploadPill accept="image/jpeg,image/png,image/webp,image/gif" idleText="Drop image to upload" overText="Release to upload"
        onUpload={async (file, onProgress) => {
          if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
          if (file.size > 12 * 1024 * 1024) { window.alert("Please select an image smaller than 12 MB."); throw new Error("Image too large."); }
          try { set((await uploadFile(file, { token, onProgress })).url); }
          catch (err) { window.alert(err.message); throw err; }
        }} />
      {value[key] && <div className="mt-2 flex items-center gap-3">
        <img src={value[key]} alt="" className="h-16 rounded-lg border border-pg-primary/10 bg-pg-bg-soft object-contain" />
        <button type="button" onClick={() => set("")} className="text-[11px] font-bold text-red-600">Remove image</button>
      </div>}
    </div>;
    const Tag = type === "text" ? "input" : "textarea";
    return <label key={key} className="mt-2 block text-xs">{label}
      <Tag className={box} value={(type === "lines" ? value[key]?.join("\n") : value[key]) || ""}
        onChange={e => set(type === "lines" ? e.target.value.split("\n") : e.target.value)} />
    </label>;
  });
}
