"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchBlogs } from "../blogData";
import { BlogReader } from "../BlogBook";
import { formatDate } from "../blogConfig";
import { safeHref } from "../../code-sections/safeHref";
import PillArrow from "./PillArrow";

function Cover({ post }) {
  return post.cover?.url
    ? <img src={post.cover.url} alt="" loading="lazy" draggable={false} className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
    : <span className="grid size-full place-items-center bg-gradient-to-br from-pg-primary to-pg-secondary font-display text-7xl font-extrabold text-white/30">{(post.title || "?").trim().charAt(0).toUpperCase()}</span>;
}

/** Latest blogs from the Blogs page: 2 per row, newest first. A click opens the blog in the same book reader as the Blogs page. */
export default function AboutBlogs({ title = "Latest articles", buttonLabel = "View our blog", buttonHref = "", count = 4, editing = false }) {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    let active = true;
    fetchBlogs().then(result => { if (active) setData(result); }).catch(() => { if (active) setData({ posts: [], blogHref: "" }); });
    return () => { active = false; };
  }, []);
  const posts = (data?.posts || []).slice(0, Math.max(1, Math.round(Number(count)) || 4));
  const href = safeHref(buttonHref || data?.blogHref || "/");
  if (data && !posts.length) return editing
    ? <div className="bg-pg-night px-6 py-12 text-center text-sm text-white/70">“Latest articles” shows up to {count} published blogs from your Blogs page. Add a blog there and it appears here.</div>
    : null;
  return <section aria-label={title} className="bg-pg-night py-16 text-white sm:py-24">
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h2 className="font-display text-[clamp(40px,7vw,88px)] font-medium leading-none tracking-[-.04em]">{title}</h2>
        <PillArrow href={href} tone="light" className="mb-1 sm:mb-3">{buttonLabel}</PillArrow>
      </div>
      <div className="mt-10 grid gap-5 min-[560px]:grid-cols-2 sm:mt-14 sm:gap-6">
        {(data ? posts : Array.from({ length: 4 })).map((post, i) => post
          ? <button key={post.id} type="button" disabled={editing} onClick={() => setOpen(post)} className="group flex flex-col text-left overflow-hidden rounded-[22px] bg-white text-pg-ink transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1.5">
            <span className="block aspect-[16/10] overflow-hidden rounded-tr-[72px] bg-pg-night"><Cover post={post} /></span>
            <span className="flex flex-1 flex-col p-5 sm:p-7">
              {post.category && <span className="line-clamp-1 text-[11px] font-semibold uppercase tracking-[.08em] text-pg-secondary-ink">{post.category}</span>}
              <span className="mt-2.5 line-clamp-2 font-display text-[22px] font-medium leading-[1.2] tracking-[-.02em] sm:text-[26px]">{post.title}</span>
              {post.excerpt && <span className="mt-3 line-clamp-2 text-sm leading-6 text-pg-muted">{post.excerpt}</span>}
              <span className="mt-auto pt-5 text-xs text-pg-muted">{[post.author, formatDate(post.date)].filter(Boolean).join(" · ")}</span>
            </span>
          </button>
          : <div key={i} className="h-[340px] animate-pulse rounded-[22px] bg-white/10" />)}
      </div>
    </div>
    {open && <BlogReader post={open} onClose={close} />}
  </section>;
}
