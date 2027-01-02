"use client";
import { useEffect, useState } from "react";
import { request } from "../api";
export default function PolicyLinks() {
  const [links, setLinks] = useState([]);
  useEffect(() => {
    let current = true;
    const load = () =>
      request("/policies", { cache: "no-store" })
        .then((data) => {
          if (current) setLinks(data);
        })
        .catch(() => {});
    load();
    window.addEventListener("focus", load);
    return () => {
      current = false;
      window.removeEventListener("focus", load);
    };
  }, []);
  return links.length ? (
    <nav
      aria-label="Policies"
      className="flex flex-wrap justify-center gap-x-6 gap-y-2 px-5 py-5 text-sm font-bold"
    >
      {links.map(({ slug, title }) => (
        <a key={slug} className="hover:underline" href={"/policies/" + slug}>
          {title}
        </a>
      ))}
    </nav>
  ) : null;
}
