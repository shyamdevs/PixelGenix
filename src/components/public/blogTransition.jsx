"use client";
import { useRouter } from "next/navigation";

/*
 * Page transition for opening a blog (same idea as the reference video): the page fades into a plain sheet,
 * the blog page loads behind it, then the sheet fades away while the article rises into place.
 * The sheet lives on document.body, so it survives the route change.
 */
const SHEET_MS = 380;
let sheet = null;
let guard = 0;

const reduced = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

export function startBlogTransition(go) {
  if (typeof document === "undefined" || reduced()) { go(); return; }
  if (!sheet) {
    sheet = document.createElement("div");
    sheet.setAttribute("aria-hidden", "true");
    Object.assign(sheet.style, { position: "fixed", inset: "0", zIndex: "9999", opacity: "0", pointerEvents: "all", background: "rgb(var(--pg-bg-soft-rgb))", transition: `opacity ${SHEET_MS}ms cubic-bezier(.22,1,.36,1)` });
    document.body.appendChild(sheet);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => { if (sheet) sheet.style.opacity = "1"; }));
  clearTimeout(guard);
  guard = setTimeout(endBlogTransition, 6000); // never leave the sheet on screen if the page fails to load
  setTimeout(go, SHEET_MS + 20);
}

export function endBlogTransition() {
  clearTimeout(guard);
  const node = sheet;
  if (!node) return;
  sheet = null;
  node.style.pointerEvents = "none";
  node.style.transition = "opacity 600ms cubic-bezier(.22,1,.36,1)";
  node.style.opacity = "0";
  setTimeout(() => node.remove(), 650);
}

/** A link to one blog. A normal click plays the transition; ctrl/cmd/middle click still opens a new tab. */
export function BlogLink({ post, className = "", children, ...rest }) {
  const router = useRouter();
  const href = `/blog/${encodeURIComponent(post.id)}`;
  const onClick = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    startBlogTransition(() => router.push(href));
  };
  return <a href={href} onClick={onClick} className={className} {...rest}>{children}</a>;
}
