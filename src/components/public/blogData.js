import { request } from "../../api";
import { isBlogKind } from "./pageKinds";

/** Every public blog (newest first, the order the admin keeps) and the menu, read from the Blogs page(s) of the admin. */
export async function fetchBlogs() {
  const menu = await request("/menu");
  const entries = menu.flatMap(item => [item, ...(item.items || [])]).filter(item => isBlogKind(item.id, item.slug, item.label));
  const pages = await Promise.all(entries.map(entry => request(`/pages/${encodeURIComponent(entry.slug)}`).then(page => ({ entry, page })).catch(() => null)));
  const posts = [];
  let blogHref = "";
  pages.filter(Boolean).forEach(({ entry, page }) => {
    const list = (page.pageContent?.blogs || []).filter(post => post.published !== false && post.title && post.content && post.kind !== "faq");
    if (list.length && !blogHref) blogHref = entry.href;
    list.forEach(post => posts.push({ ...post, pageHref: entry.href }));
  });
  if (!blogHref && entries[0]) blogHref = entries[0].href;
  return { menu, posts, blogHref };
}
