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
const owner = () => getStudent()?.studentId;

export const removeVideo = key => run("readwrite", s => s.delete(key));
export async function listVideos() {
  const all = await run("readonly", s => s.getAll()), mine = all.filter(v => v.owner === owner());
  const old = mine.filter(v => v.expiresAt && new Date(v.expiresAt) < new Date());
  await Promise.all(old.map(v => removeVideo(v.key))); // access ended
  return mine.filter(v => !old.includes(v));
}
export async function saveVideo(id) {
  const current = getStudent();
  if (!current?.studentId) throw Error("Please sign in.");
  const res = await fetch(`/student-api/learn/offline/${encodeURIComponent(id)}`, {
    headers: { "X-PG-CSRF": current.csrf }, credentials: "same-origin", cache: "no-store",
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || "Could not save the video.");
  const info = JSON.parse(decodeURIComponent(res.headers.get("X-Video-Info")));
  const blob = await res.blob(), me = owner();
  if (me !== current.studentId) throw Error("Account changed. Try again.");
  await run("readwrite", s => s.put({ ...info, key: `${me}:${id}`, owner: me, blob }));
}

