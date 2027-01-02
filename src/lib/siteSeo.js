import { isBlogKind } from "../components/public/pageKinds.js";
export const site = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://pixel-genix.vercel.app",
).origin;
const api = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");
export async function publicData(path, timeout = 6000) {
  const response = await fetch(api + path, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw Error("Content currently unavailable");
  return response.json();
}
const plain = (value) =>
  typeof value === "string"
    ? value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
export function meta(title, text, path) {
  const label = plain(title);
  const description = (
    plain(text) || "Explore " + label + " at PIXELGenix IT Solutions."
  ).slice(0, 160);
  const name = label + " | PIXELGenix";
  const url = new URL(path, site).href;
  const image = site + "/social-card";
  return {
    title: name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: name,
      description,
      url,
      siteName: "PIXELGenix",
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
      images: [image],
    },
  };
}
export async function pageSeo(group, slug) {
  const path = "/" + group + "/" + encodeURIComponent(slug);
  if (
    group === "menu" &&
    ["digital-market", "digital-marketing"].includes(slug)
  )
    return meta(
      "360° Digital Marketing Services",
      "Explore SEO, social media, paid advertising and creative content from PIXELGenix IT Solutions.",
      path,
    );
  try {
    const page = await publicData("/pages/" + encodeURIComponent(slug));
    if (!page)
      return {
        title: "Page unavailable | PIXELGenix",
        robots: { index: false },
      };
    const content = page.pageContent || {};
    return meta(
      page.label || content.title || slug,
      content.subtitle || content.description,
      path,
    );
  } catch {
    return meta(slug.replaceAll("-", " "), null, path);
  }
}
export const entries = (menu) =>
  menu.flatMap((row) => [row, ...(row.items || [])]);
export async function articles(menu, load = publicData) {
  const pages = await Promise.all(
    entries(menu)
      .filter((row) => isBlogKind(row.id, row.slug, row.label))
      .map((row) => load("/pages/" + encodeURIComponent(row.slug))),
  );
  return pages
    .flatMap((page) => page?.pageContent?.blogs || [])
    .filter(
      (post) =>
        post?.published === true &&
        post.id &&
        post.title &&
        post.content &&
        post.kind !== "faq",
    );
}
