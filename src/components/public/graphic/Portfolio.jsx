"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import { request } from "../../../api";
import { isProjectsKind } from "../pageKinds";
import { categories, getRows } from "./data";
import { Art } from "./StudioArt";

const patterns = [
  /brand|logo|identity/i,
  /social media|instagram/i,
  /brochure|flyer|poster|print design|stationery/i,
  /packaging|product label/i,
  /digital creative|ad creative|thumbnail|graphic design|banner design/i,
];
export function archiveItems(data) {
  const menus = new Map((data.projectMenus || []).map((m) => [m.id, m.label]));
  return (data.projectItems || []).flatMap((p) => {
    const image = p.media?.find((m) => m.kind === "image" && m.url);
    const index = [p.category, menus.get(p.menuId)]
      .map((v) => patterns.findIndex((re) => re.test(v || "")))
      .find((i) => i >= 0);
    if (!image || index === undefined || !p.title) return [];
    return [
      {
        id: "cms-" + p.id,
        title: p.title,
        description: p.summary || p.description || p.client || categories[index],
        category: categories[index],
        image,
        link: p.liveUrl,
      },
    ];
  });
}
// Graphic design page shows only this many; the rest are on the "View All" page.
const LIMIT = 6;
function Artwork({ item }) {
  return item.study ? <Art id={item.study} /> : <img src={item.image.url} loading="lazy" alt={item.title} />;
}
function Detail({ item, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current,
      old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    d.showModal();
    return () => {
      d.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="gd-detail"
      data-lenis-prevent=""
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <button type="button" className="g-close" onClick={close} aria-label="Close project">
          <X />
        </button>
        <Artwork item={item} />
        <div className="g-caption">
          <small>{item.category}</small>
          <h3 id="gd-detail">{item.title}</h3>
          <p>{item.description}</p>
          {/^https?:\/\//i.test(item.link || "") && (
            <a target="_blank" rel="noopener noreferrer" href={item.link}>
              Open project <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
export default function Portfolio({ content, preview, menu, href, showAll = false }) {
  const slug = (usePathname() || "").split("/").filter(Boolean).pop();
  const [filter, setFilter] = useState("All"),
    [selected, setSelected] = useState(null),
    [extra, setExtra] = useState([]);
  const linked = content.gdUseArchive !== false;
  const [loading, setLoading] = useState(linked);
  useEffect(() => {
    if (!linked) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const read = (path) => request(path, { signal: controller.signal });
    async function load() {
      setLoading(true);
      try {
        const nav = menu || (await read("/menu"));
        const page = nav
          .flatMap((m) => [m, ...(m.items || [])])
          .find((m) => isProjectsKind(m.id, m.slug, m.label));
        if (page) {
          const data = await read("/pages/" + encodeURIComponent(page.slug));
          if (!controller.signal.aborted) setExtra(archiveItems(data.pageContent || {}));
        }
      } catch {
        if (!controller.signal.aborted) setExtra([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [menu, linked]);
  const own = getRows(content, "gdPortfolio").filter((p) => p.title && (p.image?.url || p.study));
  const all = own.concat(
    linked ? extra.filter((e) => !own.some((p) => p.title.toLowerCase() === e.title.toLowerCase())) : [],
  );
  const shown = all.filter((item) => filter === "All" || item.category === filter);
  // The admin preview keeps every project visible so all of them can be checked.
  const visible = showAll || preview ? shown : shown.slice(0, LIMIT);
  return (
    <>
      {own.some((p) => p.study) && (
        <p className="g-note">Preview only · Original concept studies, not client work.</p>
      )}
      <div className="g-filters" role="group" aria-label="Filter projects">
        {["All", ...categories].map((c) => (
          <button type="button" key={c} aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="g-projects" key={filter}>
        {visible.map((p, i) => (
          <article key={p.id} style={{ "--delay": Math.min(i, 6) * 55 + "ms" }}>
            <div className="g-cover">
              <Artwork item={p} />
            </div>
            <div className="g-caption">
              <small>{p.category}</small>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <button type="button" disabled={preview} onClick={() => setSelected(p)}>
                View Project <ArrowUpRight size={18} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {!showAll && !preview && all.length > LIMIT && (
        <div className="g-viewall">
          <Link href={"/graphic-projects/" + slug}>
            View All <ArrowUpRight size={18} />
          </Link>
        </div>
      )}
      {!shown.length && (
        <div className="g-empty" role="status">
          {loading ? (
            "Loading projects…"
          ) : preview ? (
            "Add a project with an image in Creative Portfolio."
          ) : (
            <>
              Looking for examples in {filter === "All" ? "your industry" : filter.toLowerCase()}?{" "}
              <a href={href}>Request a selection</a>
            </>
          )}
        </div>
      )}
      {selected && <Detail item={selected} close={() => setSelected(null)} />}
    </>
  );
}
