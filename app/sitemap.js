import { site, publicData, entries, articles } from "../src/lib/siteSeo";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const [menu, policies] = await Promise.all([
    publicData("/menu"),
    publicData("/policies"),
  ]);
  const posts = await articles(menu);
  const paths = new Set(["/", "/support"]);
  for (const row of entries(menu))
    if (/^\/(menu|services)\/[a-z0-9-]+$/i.test(row.href)) paths.add(row.href);
  for (const post of posts) paths.add("/blog/" + encodeURIComponent(post.id));
  for (const policy of policies || [])
    paths.add("/policies/" + encodeURIComponent(policy.slug));
  return [...paths].map((path) => ({ url: site + path }));
}
