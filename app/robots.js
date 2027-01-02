import { site } from "../src/lib/siteSeo";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/student-api/",
        "/api/",
        "/profile",
        "/account",
        "/verify-internship",
      ],
    },
    sitemap: site + "/sitemap.xml",
  };
}
