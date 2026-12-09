"use client";
import { useEffect, useMemo, useState } from "react";
import Navbar from "../Navbar";
import SiteFooter from "../SiteFooter";
import PillArrow from "./about/PillArrow";
import { fetchBlogs } from "./blogData";
import { BlogLink, endBlogTransition } from "./blogTransition";
import { formatDate, parseBlocks } from "./blogConfig";

const RISE = { animation: "blogRise .9s cubic-bezier(.22,1,.36,1) both" };
const rise = delay => ({ ...RISE, animationDelay: `${delay}ms` });

/** One blog on its own page (opened from the About page or any blog card): tags, big title, author + date, cover image, text. */
export default function BlogArticle({ id }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let active = true;
    fetchBlogs().then(result => { if (active) setData(result); }).catch(() => { if (active) setData({ menu: [], posts: [], blogHref: "" }); });
    return () => { active = false; };
  }, [id]);
  const post = useMemo(() => data?.posts.find(item => item.id === id) || null, [data, id]);
  const more = useMemo(() => (data?.posts || []).filter(item => item.id !== id).slice(0, 2), [data, id]);
  const blocks = useMemo(() => parseBlocks(post?.content), [post]);
  const tags = useMemo(() => String(post?.category || "").split(/[,/]/).map(tag => tag.trim()).filter(Boolean), [post]);

  // The transition sheet (see blogTransition.js) is lifted as soon as this page knows what it shows.
  useEffect(() => {
    if (!data) return;
    window.scrollTo(0, 0);
    window.lenis?.scrollTo?.(0, { immediate: true, force: true });
    if (post?.title) document.title = `${post.title} | PIXELGenix`;
    endBlogTransition();
  }, [data, post]);

  return <>
    <style>{`@keyframes blogRise{from{opacity:0;transform:translate3d(0,34px,0)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){[data-rise]{animation:none!important}}`}</style>
    <Navbar menu={data?.menu || []} loading={!data} />
    <main className="min-h-[70vh] bg-pg-bg-soft">
      {!data ? null : !post ? <div className="mx-auto max-w-3xl px-5 py-32 text-center">
        <h1 className="font-display text-3xl font-extrabold text-pg-primary">Blog not found</h1>
        <p className="mt-3 text-sm text-pg-muted">This blog may have been moved or unpublished.</p>
        {data.blogHref && <div className="mt-8"><PillArrow href={data.blogHref}>All blogs</PillArrow></div>}
      </div> : <article className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-16">
        {tags.length > 0 && <ul data-rise style={rise(0)} className="flex flex-wrap gap-2">{tags.map(tag => <li key={tag} className="rounded-full border border-pg-ink/25 px-3.5 py-1 text-sm text-pg-ink">{tag}</li>)}</ul>}
        <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between sm:gap-12">
          <h1 data-rise style={rise(90)} className="max-w-[18ch] font-display text-[clamp(36px,6.2vw,80px)] font-normal leading-[1.02] tracking-[-.035em] text-pg-ink sm:max-w-[16ch]">{post.title}</h1>
          <div data-rise style={rise(180)} className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-3 sm:text-right">
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-pg-primary to-pg-secondary font-display text-xl font-extrabold text-white sm:size-[72px] sm:text-2xl">{(post.author || post.title || "P").trim().charAt(0).toUpperCase()}</span>
            <p className="text-base leading-snug text-pg-ink sm:text-lg">{formatDate(post.date)}{post.author && <><br />By {post.author}</>}</p>
          </div>
        </div>
        {post.cover?.url && <div data-rise style={rise(260)} className="mt-9 overflow-hidden rounded-[22px] bg-pg-bg sm:mt-12 sm:rounded-[28px]">
          <img src={post.cover.url} alt={post.title} className="max-h-[78vh] w-full object-cover" />
        </div>}
        <div data-rise style={rise(340)} className="mx-auto mt-10 max-w-3xl sm:mt-14">
          {post.excerpt && <p className="font-display text-xl leading-snug tracking-[-.01em] text-pg-ink sm:text-[26px]">{post.excerpt}</p>}
          <div className="mt-8 space-y-5 text-[17px] leading-[1.75] text-pg-ink/90">
            {blocks.map((block, i) => block.t === "h"
              ? <h2 key={i} className="pt-4 font-display text-2xl font-medium tracking-[-.02em] text-pg-ink sm:text-[32px]">{block.text}</h2>
              : block.t === "li"
                ? <p key={i} className="flex gap-3"><span className="mt-[.8em] size-1.5 shrink-0 rounded-full bg-pg-secondary-ink" /><span>{block.text}</span></p>
                : <p key={i}>{block.text}</p>)}
          </div>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-pg-ink/15 pt-8 sm:mt-24">
          <PillArrow href={data.blogHref || "/"}>All articles</PillArrow>
          {more.length > 0 && <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">{more.map(item => <BlogLink key={item.id} post={item} className="max-w-[260px] underline decoration-pg-ink/30 underline-offset-4 transition hover:decoration-pg-ink">{item.title}</BlogLink>)}</div>}
        </div>
      </article>}
    </main>
    <SiteFooter menu={data?.menu || []} />
  </>;
}
