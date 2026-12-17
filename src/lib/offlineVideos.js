// Saved class videos live inside this browser (IndexedDB), not as files in the Downloads folder.
import { getStudent } from "./studentAuth";

const run = (mode, action) => new Promise((resolve, reject) => {
  const open = indexedDB.open("pg-classes", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("videos", { keyPath: "key" });
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const tx = open.result.transaction("videos", mode), req = action(tx.objectStore("videos"));
    tx.oncomplete = () => { open.result.close(); resolve(req.result); };
    tx.onerror = tx.onabort = () => { open.result.close(); reject(tx.error); };
  };
});
const owner = () => getStudent()?.token && JSON.parse(atob(getStudent().token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub;

export const removeVideo = key => run("readwrite", s => s.delete(key));
export async function listVideos() {
  const all = await run("readonly", s => s.getAll()), mine = all.filter(v => v.owner === owner());
  const old = mine.filter(v => v.expiresAt && new Date(v.expiresAt) < new Date());
  await Promise.all(old.map(v => removeVideo(v.key))); // access ended
  return mine.filter(v => !old.includes(v));
}
export async function saveVideo(id) {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const res = await fetch(`${api}/learn/offline/${id}`, { headers: { Authorization: `Bearer ${getStudent()?.token}` } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || "Could not save the video.");
  const info = JSON.parse(decodeURIComponent(res.headers.get("X-Video-Info")));
  const blob = await res.blob(), me = owner();
  await run("readwrite", s => s.put({ ...info, key: `${me}:${id}`, owner: me, blob }));
}
