"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Clapperboard } from "lucide-react";
import ProjectModal from "./ProjectModal";
import StackCarousel from "./StackCarousel";

const FILTERS = [
  { label: "All projects", key: "all" },
  {
    label: "Performance PPC & Meta",
    key: "ppc",
    re: /(ppc|paid|meta ads|google ads|advertis|performance max|campaign)/i,
  },
  {
    label: "Scale E-commerce",
    key: "ecom",
    re: /(e-commerce|ecommerce|d2c|retail|shopify|fashion|product)/i,
  },
  {
    label: "B2B SaaS growth",
    key: "saas",
    re: /(b2b|saas|software|enterprise|platform|api)/i,
  },
  {
    label: "Local & multi-store",
    key: "local",
    re: /(local|multi-store|multi store|healthcare|real estate|hospitality|restaurant|clinic|location)/i,
  },
  {
    label: "SEO & content",
    key: "seo",
    re: /\bseo\b|search engine|organic|content|local map/i,
  },
];

export default function ProjectsStack({ projects = [] }) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const list = useMemo(() => {
    const re = FILTERS.find((item) => item.key === filter)?.re;
    if (!re) return projects;
    return projects.filter((p) =>
      re.test(
        `${p.category || ""} ${(p.tags || []).join(" ")} ${p.title || ""} ${p.summary || ""}`,
      ),
    );
  }, [projects, filter]);

  return (
    <section
      id="featured-projects"
      className="relative isolate overflow-hidden border-b border-pg-border bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-pg-secondary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 left-0 h-80 w-80 rounded-full bg-pg-accent/10 blur-3xl" />
      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="mb-8 max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-pg-secondary/30 bg-pg-secondary/10 px-3.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-primary">
            {/* <span className="h-2 w-2 animate-pulse rounded-full bg-pg-secondary" /> */}
            Selected work · Project archive
          </span>
          <h2 className="text-3xl font-black leading-tight tracking-[-.04em] text-pg-ink sm:text-4xl">
            Featured Digital Marketing Projects That Show{" "}
            <span className="text-pg-primary">the work behind the growth.</span>
          </h2>
          <p className="mt-3.5 max-w-2xl text-sm leading-7 text-pg-muted">
            Explore campaign work, creative, strategy and outcomes. Click the
            front card to open the full project.
          </p>
        </div>
        <div
          className="mb-10 flex flex-wrap items-center gap-2"
          id="projects-filter-pills"
        >
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              aria-pressed={filter === item.key}
              className={`rounded-full border px-4 py-2 text-[9px] font-extrabold transition ${filter === item.key ? "border-pg-primary bg-pg-navy text-white shadow-md shadow-pg-primary/20" : "border-pg-border bg-pg-bg text-pg-muted hover:text-pg-primary"}`}
            >
              {item.label}
              {item.key === "all" ? ` (${projects.length})` : ""}
            </button>
          ))}
        </div>
        {list.length > 0 ? (
          <StackCarousel
            key={filter}
            items={list}
            onOpen={setSelected}
            paused={Boolean(selected)}
            label="Digital marketing projects"
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-pg-border bg-pg-bg-soft p-10 text-center">
            <Clapperboard size={23} className="mx-auto" />
            <h3 className="mt-4 text-lg font-black text-pg-primary">
              {projects.length
                ? "No projects in this category yet"
                : "Your project showcase starts here"}
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-pg-muted">
              Add projects, images and videos from Admin → Digital Marketing →
              Projects Manager. They will appear here after saving the page.
            </p>
          </div>
        )}
        <div className="mt-12 border-t border-pg-border pt-8 text-center">
          <a
            href="#growth-diagnostic"
            className="inline-flex items-center gap-2 rounded-xl border border-pg-border bg-pg-bg px-6 py-3 text-[10px] font-extrabold text-pg-primary shadow-sm transition hover:border-pg-primary hover:bg-pg-navy hover:text-white"
          >
            Schedule a free growth audit <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
      {selected && (
        <ProjectModal
          key={selected.id || selected.title}
          project={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}
