"use client";
import MobileApp, { mobileLayers } from "../../public/mobileApp/MobileApp";
import VideoEditing from "../../public/cut/VideoEditing";
import {cutSections,cutRows} from "../../public/cut/data";
import GraphicDesign from "../../public/graphic/GraphicDesign";
import { graphicSections, getRows } from "../../public/graphic/data";
import Automation from "../../public/automation/Automation";
import { sections } from "../../public/automation/automationData";
import { useEffect, useState } from "react";
import { request } from "../../../api";
import CourseCard from "../../public/courses/CourseCard";
import ClassesSection from "../../public/courses/ClassesSection";
import WebDevFaq from "../../public/webdev/WebDevFaq";
import { featuredItems, featuredSettings } from "../../public/webdev/featuredConfig";
import { WEB_TYPES, projectsOfType, withFeatured } from "../../public/webdev/webProjectsConfig";

// Built-in public content stays outside design.sections so saving never duplicates it.
export function managedLayers(kind, content = {}) {
  if (kind === "mobileApp") return mobileLayers(content);
  if (kind === "editing") return cutSections.filter(([, , field])=>!field || cutRows(content,field).length);
  if (kind === "graphic") {
    const groups = {services:"gdServices",industries:"gdIndustries",tools:"gdTools"};
    return graphicSections.filter(([id])=>!groups[id] || getRows(content,groups[id]).some(row=>row.title));
  }
  if (kind === "automation") return sections;
  const categories = [["it", "IT courses"], ["non-it", "Non-IT courses"]];
  if (kind === "courses") return [...categories, ["classes", "Classes"]];
  if (kind === "it" || kind === "non-it") return categories.filter(([id]) => id === kind);
  if (kind !== "webdev") return [];
  const settings = featuredSettings(content.featuredSettings);
  const projects = withFeatured(content.webProjects, content.featuredProjects);
  return [
    ...(settings.enabled ? [["featured", settings.gridLabel]] : []),
    ...WEB_TYPES.filter(t => projectsOfType(projects, t.id).length).map(t => [t.id, t.full]),
    ["faq", "FAQ"], ["work", "Let's work together"],
  ];
}

function Catalogue({ kind }) {
  const overview = kind === "courses";
  const [data, setData] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    const paths = overview ? ["courses", "class-menus", "videos"] : ["courses"];
    paths.forEach(async key => {
      try {
        const list = await request("/learn/" + key, { signal: controller.signal, cache: "no-store" });
        if (!Array.isArray(list)) throw new Error();
        if (!controller.signal.aborted) setData(prev => ({ ...prev, [key]: list }));
      } catch {
        if (!controller.signal.aborted) setData(prev => ({ ...prev, [key]: null }));
      }
    });
    return () => controller.abort();
  }, [overview]);
  return <div className="mx-auto max-w-6xl px-5 py-14">
    {overview && <h1 className="mb-10 text-4xl font-extrabold text-pg-primary">Courses</h1>}
    {managedLayers(kind).map(([id, label]) => {
      if (id === "classes") return <div key={id} data-managed={id}>
        {data.videos === null || data["class-menus"] === null ? <p role="alert">Could not load classes. Reopen the studio to retry.</p>
          : data.videos && data["class-menus"] ? <div inert={true}><ClassesSection videos={data.videos} menus={data["class-menus"]} /></div> : <p>Loading classes…</p>}
      </div>;
      const list = (data.courses || []).filter(c => c.category === id).sort((a,b) => String(b._id).localeCompare(String(a._id)));
      return <section key={id} data-managed={id} className="mb-12">
        <h2 className={overview ? "mb-6 text-3xl font-extrabold text-pg-primary" : "mb-10 text-4xl font-extrabold text-pg-primary"}>{label}</h2>
        {!list.length ? <p role="status">{data.courses === null ? "Could not load courses. Reopen the studio to retry." : data.courses ? "Coming soon." : "Loading courses…"}</p>
          : <div inert={true} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{(overview ? list.slice(0,4) : list).map(course => <CourseCard key={course._id} course={course} />)}</div>}
      </section>;
    })}
  </div>;
}

function Cards({ items }) {
  return <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
    {items.map((p,i) => <figure key={p.id || i}>
      <img className="aspect-[16/10] w-full rounded-xl bg-pg-bg object-contain" src={p.image.url} alt={p.title} loading="lazy" />
      <figcaption className="mt-2 font-bold">{p.title}</figcaption>
      {p.summary && <p className="text-sm text-pg-muted">{p.summary}</p>}
    </figure>)}
  </div>;
}

// Static project layouts avoid scroll pinning against the auto-sized editor iframe.
function WebPreview({ content }) {
  const s = featuredSettings(content.featuredSettings);
  const all = withFeatured(content.webProjects, content.featuredProjects);
  const featured = featuredItems(content.featuredProjects);
  return <div className="bg-pg-bg-soft text-pg-primary">
    {s.enabled && <section data-managed="featured">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-5xl font-extrabold">{s.line1}<br />{s.line2}</h2>
        <p className="my-5">{s.intro}</p><h3 className="text-3xl font-bold">{s.gridLabel}</h3>
        {featured.length ? <Cards items={featured} /> : <p className="my-6">Add projects in Featured projects to preview them here.</p>}
        <span className="mt-6 inline-block rounded-full bg-pg-primary px-5 py-3 text-white">{s.ctaText}</span>
      </div>
      <div className="bg-[#071229] px-8 py-20 text-center text-3xl font-bold text-white">{s.nightText}</div>
    </section>}
    {WEB_TYPES.map(type => {
      const items = projectsOfType(all, type.id);
      return items.length ? <section key={type.id} data-managed={type.id} className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="text-3xl font-bold">{type.label} <small className="text-sm text-pg-muted">{items.length}</small></h2>
        <Cards items={items} />
      </section> : null;
    })}
    <div data-managed="faq"><WebDevFaq faqs={content.webDevFaqs} /></div>
    <section data-managed="work" className="bg-[#071229] px-5 py-24 text-center text-white">
      <p>Is your big idea ready to go wild?</p><h2 className="mt-4 text-5xl font-bold">Let's work together!</h2>
    </section>
  </div>;
}

export default function ManagedPreview({ kind, content }) {
  if (kind === "mobileApp") return <MobileApp preview content={content}/>;
  if (kind === "editing") return <VideoEditing preview content={content}/>;
  if (kind === "graphic") return <GraphicDesign preview content={content}/>;
  if (kind === "automation") return <Automation preview content={content}/>;
  if (kind === "webdev") return <WebPreview content={content} />;
  if (["courses","it","non-it"].includes(kind)) return <Catalogue key={kind} kind={kind} />;
  return null;
}
