"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Lenis from "lenis";
import { ArrowUpRight, X } from "lucide-react";
import PageFlip from "./PageFlip";
import { FOOTER } from "../footerConfig";
import { formatDate, paginate, paginateMeasured, parseBlocks } from "./blogConfig";

/* Every size below is in cqw (a % of the page width) so a page scales as one piece, from phone to desktop. */
const ink = "text-[#1f2430]";
const muted = "text-[#6b7280]";

/** Book cover = the blog's title page: category, full title, full summary, author and date. Nothing is cropped. */
function BlogCover({ post }) {
  const size = post.title.length > 90 ? "5.4cqw" : post.title.length > 55 ? "6.6cqw" : "8cqw";
  return <div className="relative flex size-full flex-col bg-gradient-to-br from-[#0b3d91] via-[#0d4aa8] to-[#0a1740] px-[9cqw] pb-[8cqw] pt-[9cqw] text-[#eaf3ff]">
    <div className="flex items-center gap-[2.4cqw]"><span className="grid size-[7cqw] place-items-center rounded-full border border-white/40 text-[3.4cqw] font-extrabold">P</span><span className="text-[2.8cqw] font-bold uppercase tracking-[0.28em] opacity-80">Pixelgenix</span></div>
    <div className="my-auto min-h-0 py-[4cqw]">
      {post.category && <p className="text-[2.9cqw] font-bold uppercase tracking-[0.22em] text-[#8fd0ff]">{post.category}</p>}
      <h2 className="font-display mt-[3cqw] break-words font-extrabold leading-[1.14] tracking-tight" style={{ fontSize: size }}>{post.title}</h2>
      {post.excerpt && <p className="mt-[4cqw] text-[3.5cqw] leading-[1.6] opacity-80">{post.excerpt}</p>}
    </div>
    <div>
      <div className="mb-[3cqw] h-px w-[12cqw] bg-white/40" />
      <p className="text-[3.1cqw] opacity-80">{[post.author, formatDate(post.date)].filter(Boolean).join(" · ")}</p>
      <p className="mt-[5cqw] text-[2.7cqw] opacity-55">Drag the corner to turn the page</p>
    </div>
  </div>;
}

/** The whole picture on one page: a blurred copy fills the page, the real image sits on top uncropped. */
function ImagePage({ post }) {
  return <div className="relative size-full overflow-hidden bg-[#0a1740]">
    <img src={post.cover.url} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 size-full scale-125 object-cover opacity-70 blur-2xl" />
    <img src={post.cover.url} alt={post.title} draggable={false} className="relative size-full object-contain" />
  </div>;
}

function BlockList({ blocks }) {
  return <div className="space-y-[2.6cqw]">{blocks.map((block, i) => block.t === "h"
    ? <h4 key={i} className={`font-display pt-[1cqw] text-[4.6cqw] font-extrabold leading-tight ${ink}`}>{block.text}</h4>
    : block.t === "li"
      ? <p key={i} className={`flex gap-[2.4cqw] text-[3.6cqw] leading-[1.65] ${ink}`}><span className="mt-[2.1cqw] size-[1.3cqw] shrink-0 rounded-full bg-[#1e5bc0]" /><span>{block.text}</span></p>
      : <p key={i} className={`text-[3.6cqw] leading-[1.65] ${ink}`}>{block.text}</p>)}</div>;
}

function TextPage({ title, blocks, number, regionRef }) {
  return <div className="flex size-full flex-col px-[9cqw] pb-[6cqw] pt-[8cqw]">
    <p className={`line-clamp-1 text-[2.6cqw] font-semibold uppercase tracking-[0.18em] ${muted}`}>{title}</p>
    <div className="mt-[2.4cqw] h-px w-[10cqw] bg-[#1e5bc0]/40" />
    <div ref={regionRef} className="mt-[5cqw] min-h-0 flex-1 overflow-hidden"><BlockList blocks={blocks} /></div>
    <p className="mt-[2cqw] text-center text-[3cqw] tabular-nums text-[#9ca3af]">{number}</p>
  </div>;
}

function BackCover() {
  const { contact, cta } = FOOTER;
  return <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-[#0a1740] to-[#0b3d91] px-[10cqw] text-center text-[#eaf3ff]">
    <p className="font-display text-[6cqw] font-extrabold tracking-tight">Thanks for reading</p>
    <p className="mt-[4cqw] text-[3.4cqw] leading-relaxed opacity-75">{cta.title}<br />{contact.email}</p>
  </div>;
}

/** Pages of ONE blog: cover (right) → image page + text (spread 1) → ... → back cover. */
export function buildBlogPages(post, layout) {
  const blocks = parseBlocks(post.content);
  const textPages = layout ? paginateMeasured(blocks, layout) : paginate(blocks, 700);
  const pages = [<BlogCover key="cover" post={post} />];
  if (post.cover?.url) pages.push(<ImagePage key="image" post={post} />);
  textPages.forEach((chunk, i) => pages.push(<TextPage key={`t${i}`} title={post.title} blocks={chunk} number={pages.length + 1} />));
  pages.push(<BackCover key="back" />);
  return pages;
}

/** Reads a hidden sample page (same classes as a real text page) once, so pagination matches what the browser really draws. */
function useTextLayout(sampleRef) {
  const [layout, setLayout] = useState(null);
  useEffect(() => {
    let cancelled = false;
    const measure = () => {
      const region = sampleRef.current;
      if (!region || cancelled) return;
      const ctx = document.createElement("canvas").getContext("2d");
      const [h, p, li] = [...region.firstElementChild.children];
      const read = (el, extra = {}) => {
        const cs = getComputedStyle(el);
        const size = parseFloat(cs.fontSize) || 14;
        const lh = parseFloat(cs.lineHeight) || size * 1.65;
        return { font: `${cs.fontWeight} ${size}px ${cs.fontFamily}`, lh, width: region.clientWidth, pad: parseFloat(cs.paddingTop) || 0, ...extra };
      };
      const liStyle = getComputedStyle(li);
      const bullet = li.firstElementChild.offsetWidth + (parseFloat(liStyle.columnGap) || 0);
      if (!region.clientHeight || !region.clientWidth) return;
      setLayout({ ctx, height: region.clientHeight, gap: parseFloat(getComputedStyle(p).marginTop) || 0, h: read(h), p: read(p), li: read(li, { width: region.clientWidth - bullet }) });
    };
    measure();
    document.fonts?.ready?.then(measure);
    return () => { cancelled = true; };
  }, [sampleRef]);
  return layout;
}

/** One scroll step = one page turn. */
const UNIT = 460;

/**
 * Pop-up reader. A Lenis instance smooths the scrolling inside the pop-up and its scroll position drives the book (scroll = turn pages,
 * continuously and smoothly). Arrow keys, the buttons and dragging a corner all stay in sync with it.
 */
function BookModal({ label, pages, onClose }) {
  const wrapRef = useRef(null);
  const lenisRef = useRef(null);
  const progressRef = useRef(0);
  const closeRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [spreads, setSpreads] = useState(1);
  const spreadsRef = useRef(1);
  spreadsRef.current = spreads;

  useEffect(() => {
    const opener = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // also pauses the page's own Lenis
    closeRef.current?.focus();
    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const lenis = new Lenis({ wrapper: wrapRef.current, content: wrapRef.current.firstElementChild, autoRaf: true, lerp: reduced ? 1 : 0.085, smoothWheel: !reduced, gestureOrientation: "vertical" });
    lenisRef.current = lenis;
    lenis.on("scroll", ({ scroll }) => { progressRef.current = scroll / UNIT; setProgress(scroll / UNIT); });
    const toSpread = (target, options) => lenis.scrollTo(Math.min(spreadsRef.current - 1, Math.max(0, target)) * UNIT, options);
    const onKey = event => {
      if (event.key === "Escape") { onClose(); return; }
      if (event.defaultPrevented) return; // a focused page button already handled this arrow key
      const forward = ["ArrowRight", "ArrowDown", "PageDown"].includes(event.key);
      const backward = ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key);
      if (!forward && !backward) return;
      event.preventDefault();
      toSpread(Math.round(progressRef.current) + (forward ? 1 : -1), { duration: reduced ? 0 : 1.1 });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis.destroy();
      document.body.style.overflow = previous;
      opener?.focus?.();
    };
  }, [onClose]);

  // Dragging a corner or pressing the arrows moved the book: move the scroller to the same spot (no animation, so nothing fights).
  const follow = useCallback(spread => lenisRef.current?.scrollTo(spread * UNIT, { immediate: true, force: true }), []);

  return createPortal(<div ref={wrapRef} role="dialog" aria-modal="true" aria-label={label}
    className="fixed inset-0 z-[300] overflow-y-auto overscroll-contain bg-[#050b1f]/90 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    <div className="relative" style={{ height: `calc(100svh + ${(spreads - 1) * UNIT}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col items-center px-3 pb-4 pt-4 sm:px-6">
        <div className="flex w-full max-w-5xl items-center justify-between gap-4">
          <p className="line-clamp-1 text-sm font-bold text-[#ffffff]">{label}</p>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ffffff]/15 text-[#ffffff] transition hover:bg-[#ffffff]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffffff]"><X size={18} /></button>
        </div>
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center">
          <PageFlip pages={pages} progress={progress} onSpreadsChange={setSpreads} onSpreadChange={follow}
            maxWidth="min(64rem, calc((100svh - 190px) * 1.5))" className="[&_.text-pg-muted]:text-[#c7d6f5] [&_button:hover]:bg-[#ffffff]/15 [&_button]:text-[#ffffff] [&_button]:ring-[#ffffff]/40" />
          <p className="mt-3 text-center text-[11px] text-[#ffffff]/60">Scroll, drag a page corner, or use the arrow keys to turn pages · Esc to close</p>
        </div>
      </div>
    </div>
  </div>, document.body);
}

function Thumb({ post }) {
  return post.cover?.url
    ? <img src={post.cover.url} alt="" loading="lazy" draggable={false} className="size-full object-contain transition duration-700 ease-out group-hover:scale-[1.03]" />
    : <span className="grid size-full place-items-center bg-gradient-to-br from-[#0b3d91] to-[#3ba7f2] text-[64px] font-extrabold text-[#ffffff]/30">{(post.title || "?").trim().charAt(0).toUpperCase()}</span>;
}

/** Grid card: click opens that blog's book in the pop-up. */
function BlogCard({ post, onOpen, disabled }) {
  return <button type="button" data-motion-card disabled={disabled} onClick={onOpen} className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-pg-primary/10 bg-white text-left shadow-[0_10px_30px_rgba(11,61,145,.06)] transition duration-300 enabled:hover:-translate-y-1.5 enabled:hover:shadow-[0_18px_44px_rgba(11,61,145,.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pg-secondary disabled:cursor-default">
    <span className="relative block aspect-[4/3] overflow-hidden bg-pg-bg-soft"><Thumb post={post} /></span>
    <span className="flex flex-1 flex-col p-4">
      {post.category && <span className="mb-2 line-clamp-1 text-[10px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{post.category}</span>}
      <span className="line-clamp-2 text-[15px] font-extrabold leading-snug text-pg-primary">{post.title}</span>
      {post.excerpt && <span className="mt-2 line-clamp-3 text-xs leading-6 text-pg-muted">{post.excerpt}</span>}
      <span className="mt-auto flex items-center justify-between gap-3 pt-4 text-[11px] text-pg-muted">
        <span className="line-clamp-1">{[post.author, formatDate(post.date)].filter(Boolean).join(" · ")}</span>
        <span className="inline-flex shrink-0 items-center gap-1 font-bold text-pg-secondary-ink">Read<ArrowUpRight size={14} className="transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
      </span>
    </span>
  </button>;
}

/** Public Blogs page: a grid of blogs (4 per row, newest first). Clicking one opens its book in a pop-up reader. */
export default function BlogBook({ items = [], description = "", showHeader = true, preview = false }) {
  const sampleRef = useRef(null);
  const layout = useTextLayout(sampleRef);
  const posts = useMemo(() => items.filter(post => post.published !== false && post.title && post.content), [items]);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null); // { id } of the blog being read
  const close = useCallback(() => setOpen(null), []);
  // The admin adds new posts at the start of the list, so list order = newest first.
  // Only blogs are shown here (older FAQ entries saved earlier are ignored).
  const blogs = useMemo(() => posts.filter(post => post.kind !== "faq"), [posts]);
  const categories = useMemo(() => [...new Set(blogs.map(post => post.category).filter(Boolean))], [blogs]);
  const shownBlogs = filter === "all" ? blogs : blogs.filter(post => post.category === filter);
  const openPost = open?.id ? blogs.find(post => post.id === open.id) : null;
  const modalPages = useMemo(() => (openPost ? buildBlogPages(openPost, layout) : null), [openPost, layout]);
  const chip = active => `rounded-full border px-4 py-2 text-xs font-bold transition duration-300 ${active ? "border-pg-primary bg-pg-primary text-[#ffffff]" : "border-pg-primary/20 text-pg-ink hover:border-pg-primary/50"}`;
  return <section className="w-full bg-pg-bg-soft py-14 sm:py-20" aria-label="Blogs">
    {/* Hidden sample page: its text region tells us exactly how much text fits on a page. */}
    <div aria-hidden="true" className="pointer-events-none invisible fixed -left-[9999px] top-0 h-[533px] w-[400px]">
      <div className="@container relative size-full"><TextPage title="x" number={1} regionRef={sampleRef} blocks={[{ t: "h", text: "x" }, { t: "p", text: "x" }, { t: "li", text: "x" }]} /></div>
    </div>
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
      {showHeader && <div className="mx-auto mb-8 max-w-3xl text-center"><p className="font-mono text-[10px] font-bold tracking-[2px] text-pg-muted">OUR BLOGS</p>
        <h1 className="mt-3 text-[clamp(32px,5vw,56px)] font-extrabold leading-tight tracking-[-1.5px] text-pg-primary">Blogs</h1>
        {description && <p className="mt-4 text-sm leading-7 text-pg-muted">{description}</p>}</div>}
      {categories.length > 0 && <div className="mb-10 flex flex-wrap justify-center gap-2.5" role="tablist" aria-label="Blog categories">
        <button type="button" role="tab" aria-selected={filter === "all"} onClick={() => setFilter("all")} className={chip(filter === "all")}>All</button>
        {categories.map(name => <button key={name} type="button" role="tab" aria-selected={filter === name} onClick={() => setFilter(name)} className={chip(filter === name)}>{name}</button>)}
      </div>}
      {posts.length === 0
        ? <p className="mx-auto max-w-md rounded-2xl border border-dashed border-pg-primary/25 p-10 text-center text-sm text-pg-muted">Blogs are coming soon.</p>
        : <div data-pgx-stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {shownBlogs.map(post => <BlogCard key={post.id} post={post} disabled={preview} onOpen={() => setOpen({ id: post.id })} />)}
        </div>}
    </div>
    {openPost && modalPages && <BookModal label={openPost.title} pages={modalPages} onClose={close} />}
  </section>;
}

/** The same pop-up reader the Blogs page uses, for any other page (e.g. the About page's latest articles). */
export function BlogReader({ post, onClose }) {
  const sampleRef = useRef(null);
  const layout = useTextLayout(sampleRef);
  const pages = useMemo(() => buildBlogPages(post, layout), [post, layout]);
  return <>
    <div aria-hidden="true" className="pointer-events-none invisible fixed -left-[9999px] top-0 h-[533px] w-[400px]">
      <div className="@container relative size-full"><TextPage title="x" number={1} regionRef={sampleRef} blocks={[{ t: "h", text: "x" }, { t: "p", text: "x" }, { t: "li", text: "x" }]} /></div>
    </div>
    <BookModal label={post.title} pages={pages} onClose={onClose} />
  </>;
}


// Reuse the public flipbook and its exact page measurement outside the blog grid.
export function ArticleBook({post,onClose}) {
 const sampleRef=useRef(null)
 const layout=useTextLayout(sampleRef)
 const pages=useMemo(()=>buildBlogPages(post,layout),[post,layout])
 return <>
 {createPortal(<div aria-hidden="true" className="pointer-events-none invisible fixed -left-[9999px] top-0 h-[533px] w-[400px]">
 <div className="@container relative size-full"><TextPage title="x" number={1} regionRef={sampleRef} blocks={[{t:"h",text:"x"},{t:"p",text:"x"},{t:"li",text:"x"}]}/></div>
 </div>, document.body)}
 <BookModal label={post.title} pages={pages} onClose={onClose}/>
 </>
}
