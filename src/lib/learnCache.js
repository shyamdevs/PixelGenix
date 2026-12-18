import { request } from "../api";

/* Small shared cache for the public course catalogue (/learn/courses, /learn/videos, /learn/class-menus).
   - the same request is never sent twice at once (prefetch + the page that needs it share one promise)
   - an answer is reused for TTL ms, so going back to the Courses page is instant
   - a failed request is forgotten, so the next visit tries again */
const TTL = 60_000;
const store = new Map();

export function getLearn(path) {
  const hit = store.get(path);
  if (hit && Date.now() - hit.at < TTL) return hit.promise;
  const promise = request(path);
  const entry = { at: Date.now(), promise };
  store.set(path, entry);
  promise.catch(() => { if (store.get(path) === entry) store.delete(path); });
  return promise;
}

/** Start loading everything the Courses pages need, before their code has even arrived. */
export function prefetchCourses({ classes = true } = {}) {
  getLearn("/learn/courses").catch(() => {});
  if (classes) { getLearn("/learn/videos").catch(() => {}); getLearn("/learn/class-menus").catch(() => {}); }
}
