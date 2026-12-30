"use client";
import ProjectGallery, { ProjectCaption } from "./ProjectGallery";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "../../Navbar";
import SiteFooter from "../../SiteFooter";
import { request } from "../../../api";
import { isWebDevKind } from "../pageKinds";
import { WEB_TYPES, highlight, projectsOfType, searchProjects, seeAllHref, suggestions, typeOfSlug, validProjects, withFeatured } from "./webProjectsConfig";
import "./webProjectsPage.css";

// Keep the aggregate tab local so it never becomes a selectable project type in admin.
const ALL = { id: "all", label: "All", full: "All website projects", blurb: "Explore our static, dynamic and e-commerce websites." };
const tabs = [ALL, ...WEB_TYPES];

const SearchIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.6-3.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
const Bold = ({ text, query }) => highlight(text, query).map((part, i) => part.hit ? <span key={i}>{part.t}</span> : <b key={i}>{part.t}</b>);

/** YouTube-style search: suggestions drop down while typing (arrow keys + Enter work), results filter live in the grid below. */
function SearchBar({ list, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false), [cursor, setCursor] = useState(-1), box = useRef(null), input = useRef(null);
  const options = useMemo(() => suggestions(list, value), [list, value]);
  useEffect(() => {
    const away = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away); return () => document.removeEventListener("pointerdown", away);
  }, []);
  const pick = text => { onChange(text); setOpen(false); setCursor(-1); input.current?.blur(); };
  const onKey = e => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setCursor(c => (c + 1) % Math.max(options.length, 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor(c => (c <= 0 ? options.length - 1 : c - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); pick(cursor >= 0 && options[cursor] ? options[cursor] : value); }
    else if (e.key === "Escape") { setOpen(false); setCursor(-1); }
  };
  const show = open && options.length > 0;
  return <div className="wpp-search" ref={box}>
    <div className={`wpp-field ${open ? "is-open" : ""}`} data-flat={show}>
      <span className="wpp-lead"><SearchIcon /></span>
      <input ref={input} role="combobox" aria-expanded={show} aria-controls="wpp-suggest" aria-autocomplete="list" value={value} placeholder={placeholder}
        onFocus={() => setOpen(true)} onChange={e => { onChange(e.target.value); setOpen(true); setCursor(-1); }} onKeyDown={onKey} />
      {value && <button type="button" className="wpp-clear" aria-label="Clear search" onClick={() => { onChange(""); setCursor(-1); input.current?.focus(); }}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>}
      <button type="button" className="wpp-go" aria-label="Search" onClick={() => pick(value)}><SearchIcon /></button>
    </div>
    <AnimatePresence>
      {show && <motion.ul id="wpp-suggest" role="listbox" className="wpp-suggest" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
        {options.map((text, i) => <li key={text} role="option" aria-selected={i === cursor} className={i === cursor ? "on" : ""} onMouseEnter={() => setCursor(i)} onMouseDown={e => { e.preventDefault(); pick(text); }}>
          <SearchIcon /><span><Bold text={text} query={value} /></span>
        </li>)}
      </motion.ul>}
    </AnimatePresence>
  </div>;
}

function Card({ p, query, showType }) {
  const [open, setOpen] = useState(false);
  return <motion.article layout="position" className="wpp-card" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
    {open && <ProjectGallery project={p} close={()=>setOpen(false)}/>}
    <button type="button" className="wpp-thumb" onClick={()=>setOpen(true)} aria-label={p.title}>
      <img src={p.image.url} alt="" loading="lazy" decoding="async" draggable={false} />
      {p.featured && <span className="wpp-feat">★ Featured</span>}
      <ProjectCaption project={p}>{query ? <Bold text={p.title} query={query}/> : p.title}</ProjectCaption>
    </button>
    {showType && <p>{typeOfSlug(p.type || "static")?.label}</p>}

    {p.tags?.length > 0 && <ul className="wpp-tags">{p.tags.map(t => <li key={t}>{t}</li>)}</ul>}
  </motion.article>;
}

export default function WebProjectsPage({ typeSlug }) {
  const type = typeSlug === ALL.id ? ALL : typeOfSlug(typeSlug);
  const [menu, setMenu] = useState([]), [page, setPage] = useState(null), [error, setError] = useState(""), [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(""), [live, setLive] = useState("");
  useEffect(() => { // ?q=... in the link pre-fills the search
    const q = new URLSearchParams(window.location.search).get("q") || ""; setQuery(q); setLive(q);
  }, []);
  useEffect(() => { const id = setTimeout(() => setLive(query), 120); return () => clearTimeout(id); }, [query]);
  useEffect(() => {
    const url = new URL(window.location.href); live ? url.searchParams.set("q", live) : url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }, [live]);
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const items = await request("/menu"); if (!active) return; setMenu(items);
        const target = items.flatMap(m => [m, ...(m.items || [])]).find(x => isWebDevKind(x.id, x.slug, x.label));
        if (!target) throw new Error("The Web Development page was not found.");
        const data = await request(`/pages/${encodeURIComponent(target.slug)}`); if (active) setPage({ ...data, href: target.href });
      } catch (err) { if (active) setError(err.message || "Could not load projects."); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);
  useEffect(() => { const id = setTimeout(() => window.lenis?.resize?.(), 250); return () => clearTimeout(id); }, [live, page]);

  const all = useMemo(() => {
    if (!type) return [];
    const content = page?.pageContent;
    const projects = withFeatured(content?.webProjects, content?.featuredProjects);
    return type === ALL ? validProjects(projects) : projectsOfType(projects, type.id);
  }, [page, type]);
  const results = useMemo(() => searchProjects(all, live), [all, live]);

  return <>
    <Navbar menu={menu} loading={false} />
    <main className="wpp">
      {!type ? <div className="wpp-empty"><h1>Category not found</h1><p>Choose one of the website types:</p><div className="wpp-tabs">{tabs.map(t => <a key={t.id} href={seeAllHref(t.id)}>{t.label}</a>)}</div></div>
        : <>
          <header className="wpp-hero">
            <a className="wpp-back" href={page?.href || "/services/web-dev"}>← Website Development</a>
            <h1>{type.full}</h1>
            <p>{type.blurb}</p>
            <nav className="wpp-tabs" aria-label="Website types">{tabs.map(t => <a key={t.id} href={seeAllHref(t.id)} aria-current={t.id === type.id ? "page" : undefined}>{t.label}</a>)}</nav>
            <SearchBar list={all} value={query} onChange={setQuery} placeholder={`Search ${type.label.toLowerCase()} projects`} />
          </header>
          <section className="wpp-body" aria-live="polite">
            {loading ? <p className="wpp-note">Loading projects…</p>
              : error ? <p className="wpp-note">{error}</p>
              : !all.length ? <p className="wpp-note">No {type === ALL ? "website" : type.label.toLowerCase()} projects have been added yet.</p>
              : <>
                <p className="wpp-count">{live ? <>{results.length} {results.length === 1 ? "result" : "results"} for <strong>“{live}”</strong></> : <>{all.length} {all.length === 1 ? "project" : "projects"}</>}</p>
                {results.length ? <div className="wpp-grid"><AnimatePresence mode="popLayout">{results.map(p => <Card key={p.id || p.title} p={p} query={live} showType={type === ALL} />)}</AnimatePresence></div>
                  : <div className="wpp-empty"><h2>No projects match “{live}”</h2><p>Check the spelling or try a different word.</p><button type="button" onClick={() => setQuery("")}>Clear search</button></div>}
              </>}
          </section>
        </>}
    </main>
    <SiteFooter menu={menu} />
  </>;
}

