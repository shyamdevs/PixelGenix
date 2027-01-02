// Student (website visitor) login state, shared by the navbar profile icon, the /account page and the Courses page.
// Only profile data and the session-bound CSRF proof are readable by the UI.
const KEY = "student";
export const STUDENT_EVENT = "pg-student-change";

const validProof = value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
export function getStudent() {
  if (typeof window === "undefined") return null;
  try {
    for (const store of [localStorage, sessionStorage]) {
      const raw = store.getItem(KEY);
      if (!raw) continue;
      let data;
      try { data = JSON.parse(raw); } catch { /* remove bad entries below */ }
      if (data && validProof(data.csrf) && !("token" in data))
        return { ...data, token: "csrf:" + data.csrf };
      store.removeItem(KEY); // discard obsolete bearer credentials
    }
  } catch { /* storage unavailable */ }
  return null;
}

export function setStudent(student, remember = true) {
  const csrf = student?.token?.startsWith("csrf:") ? student.token.slice(5) : student?.csrf;
  if (!validProof(csrf)) throw Error("Please refresh and sign in again.");
  const { studentId, email, name, avatar } = student;
  try {
    const [keep, drop] = remember ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    keep.setItem(KEY, JSON.stringify({ studentId, email, name, avatar, csrf }));
    drop.removeItem(KEY);
  } catch { throw Error("Enable browser storage to sign in."); }
  window.dispatchEvent(new Event(STUDENT_EVENT));
}

export function clearStudent() {
  const current = getStudent();
  if (current) {
    // Keep the request alive during immediate navigation from the profile menu.
    void fetch("/student-api/learn/auth/logout", {
      method: "POST", keepalive: true, credentials: "same-origin", redirect: "error",
      headers: { "X-PG-CSRF": current.csrf },
    }).catch(() => {});
  }
  try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* storage full or blocked */ }
  window.dispatchEvent(new Event(STUDENT_EVENT));
}

/** Calls `fn` whenever the login changes in this tab or in another tab. Returns the unsubscribe function. */
export function onStudentChange(fn) {
  const storage = event => { if (event.key === KEY || event.key === null) fn(); };
  window.addEventListener(STUDENT_EVENT, fn);
  window.addEventListener("storage", storage);
  return () => { window.removeEventListener(STUDENT_EVENT, fn); window.removeEventListener("storage", storage); };
}

/** Shrinks a chosen photo to a square JPEG (default 256px) so it is small enough to store with the account. Resolves to a data URL. */
export function shrinkPhoto(file, size = 256) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error("Use a JPG, PNG or WebP photo."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size); // centre square crop
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image.")); };
    img.src = url;
  });
}

