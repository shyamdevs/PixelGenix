"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide scroll choreography (Jellyfish-style).
 * Every page gets the same behaviour with no per-page code:
 *  - h1/h2/h3  -> masked "text rises out of a line" reveal
 *  - p, li ... -> fade + rise, staggered
 *  - cards     -> springy pop
 *  - images    -> zoom-in
 *  - buttons   -> small rise
 * Animations are REVERSIBLE: when an element leaves the screen it resets, and it re-enters from the
 * side it left (leave at top while scrolling down -> comes back from the top when you scroll up).
 *
 * Put data-pgx-stagger on a grid to stagger its cards per row (left to right) instead of in one long sequence.
 * Opt out per element with data-no-motion. Force a type with data-pgx-force="mask|rise|pop|zoom|btn".
 * Elements already animated by <Fx> or by the Design Studio (data-anim) are left alone.
 * The shared footer can hydrate later than the layout. Wait for FooterFX before touching its DOM.
 */
const MASK = "h1,h2,h3";
const RISE = "h4,h5,h6,p,li,blockquote,dt,dd,figcaption";
const MEDIA = "img,video,picture,figure";
const CARD = "article,[data-motion-card]";
const BTN = "a[class*='rounded'],button[class*='rounded']";
const FORCE = "[data-pgx-force]";
const ALL = [MASK, RISE, MEDIA, CARD, BTN, FORCE].join(",");
const SKIP = ".pf-load,nav,header,[role='dialog'],[aria-hidden='true'],.fx,[data-in],[data-anim],[data-no-motion],form,[class*='carousel'],[class*='marquee']";
const SETTLE_MS = 1500;

/** Cards per visual row of a grid (children sharing the first child's top), so a 4-column grid staggers 0..3 on every row. */
const rowSize = parent => { const kids = [...parent.children]; const top = kids[0]?.offsetTop; return Math.max(1, kids.filter(kid => kid.offsetTop === top).length); };

function typeOf(el, vh) {
  const forced = el.getAttribute("data-pgx-force");
  if (forced) return forced;
  if (el.matches(CARD)) {
    const tall = el.getBoundingClientRect().height > vh * 1.4;
    return tall || el.querySelectorAll("h1,h2,h3").length > 1 ? null : "pop";
  }
  if (el.matches(MASK)) return "mask";
  if (el.matches(MEDIA)) {
    if (el.closest("a,button")) return null;
    const w = Number(el.getAttribute("width")) || el.naturalWidth || 999;
    return w < 48 ? null : "zoom";
  }
  if (el.matches(BTN)) return "btn";
  if (el.matches(RISE)) return "rise";
  return null;
}

export default function ScrollChoreo() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return undefined;

    const timers = new WeakMap();
    const seen = new WeakSet();
    const show = el => {
      clearTimeout(timers.get(el));
      el.dataset.pgx = "1";
      // After the entrance finishes, drop the transition so the element's own hover/transform styles work normally.
      timers.set(el, setTimeout(() => { if (el.dataset.pgx === "1") el.dataset.pgx = "done"; }, SETTLE_MS));
    };
    const hide = (el, dir) => {
      clearTimeout(timers.get(el));
      el.dataset.pgxDir = dir;
      el.dataset.pgx = "0";
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) show(entry.target);
        else hide(entry.target, entry.boundingClientRect.top < 0 ? "up" : "down");
      });
    }, { threshold: 0, rootMargin: "0px 0px -9% 0px" });

    const scan = () => {
      const vh = window.innerHeight || 800;
      const chosen = new Set();
      const groups = new Map();
      document.querySelectorAll("main, footer").forEach(root => {
        root.querySelectorAll(ALL).forEach(el => {
          if (seen.has(el) || el.closest(SKIP)) return;
          // A footer may also be nested inside main, so guard the element in both scans.
          if (el.closest("footer.pgf:not([data-pgx-ready])")) return;
          for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (chosen.has(p) || seen.has(p)) return; // the outer element animates for its children (also when it was picked in an earlier scan)
          const type = typeOf(el, vh);
          if (!type) return;
          chosen.add(el);
        });
      });
      chosen.forEach(el => {
        const parent = el.parentElement;
        const n = groups.get(parent) || 0;
        groups.set(parent, n + 1);
        seen.add(el);
        el.dataset.pgxType = typeOf(el, vh);
        el.dataset.pgxD = String(Math.min(5, parent?.hasAttribute("data-pgx-stagger") ? n % rowSize(parent) : n % 6));
        el.dataset.pgx = "0";
        el.dataset.pgxDir = "down";
        io.observe(el);
      });
    };

    // Pages fill in after the API answers, so new elements keep appearing. The scan still runs on the next frame (so new content never flashes
    // before it is hidden for its entrance), but changes within a frame are batched, and while the visitor is actively scrolling the scan waits
    // a moment so its querySelectorAll + layout reads never compete with the scroll frames.
    let timer = 0, raf = 0, lastScroll = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    const run = () => {
      timer = 0; raf = 0;
      if (performance.now() - lastScroll < 140) { timer = setTimeout(run, 140); return; }
      scan();
    };
    const queue = () => { if (!timer && !raf) raf = requestAnimationFrame(run); };
    window.addEventListener("pg:footer-ready", queue);
    scan();
    window.addEventListener("scroll", onScroll, { passive: true });
    const mutation = new MutationObserver(queue);
    mutation.observe(document.body, { childList: true, subtree: true });
    return () => { window.removeEventListener("pg:footer-ready", queue); clearTimeout(timer); cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); mutation.disconnect(); io.disconnect(); };
  }, [pathname]);
  return null;
}
