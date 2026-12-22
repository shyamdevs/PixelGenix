/** Which special page a menu item is, judged from its id / slug / label. Used by the public site AND the admin Design Studio so both agree. */
const squash = (...parts) => parts.join(" ").toLowerCase().replace(/[^a-z0-9]/g, "");
export const isMobileAppKind = (...parts) => parts.some(part => /^mobile(?:apps?|applications?|apps?applications?)(?:development|design|services?|page)?(?:iosandroid|androidios)?$/.test(squash(part)));
export const isDigitalMarketing = (...parts) => { const id = squash(...parts); return id.includes("digitalmarket"); };
export const isGalleryKind = (...parts) => squash(...parts).includes("gallery");
export const isBlogKind = (...parts) => { const id = squash(...parts); return id.includes("blog") || id.includes("faq"); };
export const isTemplateKind = (...parts) => squash(...parts).includes("template");
/** The Videos page: only a page whose own id / slug / label is exactly "video(s)" - so submenu pages such as "Video Editing" never turn into it. */
export const isVideosKind = (...parts) => parts.some(part => /^videos?$/.test(squash(part)));
/** The Freelancer page: only a page whose own id / slug / label is exactly "freelancer(s)" (so e.g. "Freelancer Training" never turns into it). */
export const isFreelancerKind = (...parts) => parts.some(part => /^freelancers?$/.test(squash(part)));
/** The Projects page: only a page whose own id / slug / label is exactly "project(s)" or "our projects" (so e.g. "Project Management" never turns into it). */
export const isProjectsKind = (...parts) => parts.some(part => /^(our)?projects?$/.test(squash(part)));
/** The About page. Checked last, after gallery / blog / template, so those pages never turn into an About page. */
export const isAboutKind = (...parts) => squash(...parts).includes("about");
/** The Contact Us page. Checked after About, so only otherwise-plain pages become the contact page. */
export const isContactKind = (...parts) => squash(...parts).includes("contact");
/** The "IT courses" / "Non-IT courses" pages (menu or submenu whose own id / slug / label is exactly that). Returns "it" | "non-it" | "". */
export const courseCategoryOf = (...parts) => parts.some(part => /^nonitcourses?$/.test(squash(part))) ? "non-it" : parts.some(part => /^itcourses?$/.test(squash(part))) ? "it" : "";
/** "gallery" | "blog" | "template" | "video" | "freelancer" | "projects" | "" */
export function pageKindOf(...parts) {
  if (isDigitalMarketing(...parts)) return "";
  if (isGalleryKind(...parts)) return "gallery";
  if (isBlogKind(...parts)) return "blog";
  if (isTemplateKind(...parts)) return "template";
  if (isVideosKind(...parts)) return "video";
  if (isFreelancerKind(...parts)) return "freelancer";
  if (isProjectsKind(...parts)) return "projects";
  return "";
}
/** The Web Development page (menu or submenu whose own id / slug / label is exactly "web development" / "website development"). */
export const isWebDevKind = (...parts) => parts.some(part => /^(web|website)(development|dev)$/.test(squash(part)));

export const isAutomationKind = (...parts) => parts.some(part => /^aiautomations?(services?|page)?$/.test(squash(part)));

export const isGraphicKind = (...parts) => parts.some(part => /^graphics?design(ing|s)?(services?|page)?$/.test(squash(part)));

export const isEditingKind = (...parts) => parts.some(part => /^(post(and)?)?videos?editing(services?|page)?$/.test(squash(part)));
