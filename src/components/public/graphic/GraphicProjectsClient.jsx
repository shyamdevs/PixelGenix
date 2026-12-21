"use client";
import { useEffect, useState } from "react";
import { request } from "../../../api";
import Navbar from "../../Navbar";
import SiteFooter from "../../SiteFooter";
import { isContactKind } from "../pageKinds";
import Portfolio from "./Portfolio";
import "./graphic.css";

// "View All" page: every project from the graphic design page, with the same cards.
export default function GraphicProjectsClient({ slug }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([request(`/pages/${encodeURIComponent(slug)}`), request("/menu")])
      .then(([page, menu]) => active && setData({ content: page.pageContent || {}, menu }))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [slug]);
  const menu = data?.menu || [];
  const contact = menu.flatMap((m) => [m, ...(m.items || [])]).find((m) => isContactKind(m.id, m.slug, m.label));
  return (
    <>
      <Navbar menu={menu} loading={false} />
      <main className="min-h-[70vh] bg-pg-bg-soft">
        <div className="gd" data-no-motion="">
          <section className="g-part g-portfolio">
            <div className="g-wrap">
              <header>
                <small>Creative portfolio</small>
                <h2>
                  Creativity You Can See. <em>Quality You Can Trust.</em>
                </h2>
              </header>
              {data ? (
                <Portfolio showAll content={data.content} menu={menu} href={contact?.href || "/services/contact-us"} />
              ) : (
                <div className="g-empty" role="status">
                  {error || "Loading projects…"}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter menu={menu} />
    </>
  );
}
