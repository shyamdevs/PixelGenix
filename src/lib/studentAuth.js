// Student (website visitor) login state, shared by the navbar profile icon, the /account page and the Courses page.
// Stored in localStorage so the user stays signed in after closing the tab (the JWT itself expires after 7 days).
const KEY = "student";
export const STUDENT_EVENT = "pg-student-change";

const valid = value => value && typeof value === "object" && typeof value.token === "string";

export function getStudent() {
  if (typeof window === "undefined") return null;
  try {
    // "Keep me logged in" saves to localStorage; otherwise (and for older logins) it lives in sessionStorage until the tab closes
    const raw = localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : null;
    return valid(data) ? data : null;
  } catch { return null; }
}

export function setStudent(student, remember = true) {
  try {
    const [keep, drop] = remember ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    keep.setItem(KEY, JSON.stringify(student)); drop.removeItem(KEY);
  } catch { /* storage full or blocked */ }
  window.dispatchEvent(new Event(STUDENT_EVENT));
}

export function clearStudent() {
  try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* ignore */ }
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
