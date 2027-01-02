import { site, publicData, entries, articles } from "../src/lib/siteSeo.js";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  // Allow one retry per data source but bound the entire request, including blogs.
  const deadline = Date.now() + 8000;
  async function load(path) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) break;
      try {
        return await publicData(path, Math.min(remaining, 5000));
      } catch {
        if (!attempt && deadline - Date.now() > 200)
          await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    console.warn("[sitemap] Source unavailable", path);
    return null;
  }

  const list = value => Array.isArray(value) ? value.filter(Boolean) : [];
  const [catalog, policies] = await Promise.all([
    load("/menu").then(async data => {
      const menu = list(data).filter(row => row.enabled !== false).map(row => ({
        ...row,
        items: list(row.items).filter(item => item.enabled !== false),
      }));
      return { menu, posts: await articles(menu, load) };
    }),
    load("/policies"),
  ]);

  const paths = new Set(["/", "/support"]);
  for (const row of entries(catalog.menu))
    if (typeof row.href === "string" && /^\/(menu|services)\/[a-z0-9-]+$/i.test(row.href))
      paths.add(row.href);
  for (const post of catalog.posts) {
    if (typeof post.id !== "string" || /^\.{1,2}$/.test(post.id)) continue;
    try { paths.add("/blog/" + encodeURIComponent(post.id)); }
    catch { /* Skip a malformed ID without losing the other URLs. */ }
  }
  for (const row of list(policies))
    if (["privacy", "terms", "refund"].includes(row.slug))
      paths.add("/policies/" + row.slug);
  return [...paths].map(path => ({ url: site + path }));
}
