"use client";
import { defaultValues, getCodeSection } from "../../code-sections/helpers";

/** Renders a React + Tailwind section registered in code-sections/registry.js. */
export function CodeBlock({ p, editing, pageContent = {} }) {
  const def = getCodeSection(p.component);
  if (!def) return <div className="rounded-xl border-2 border-dashed border-[#d9a441] bg-[#fff8e8] p-6 text-center text-xs text-[#8a5a00]">Code section “{p.component || "none"}” is not registered. Add it in <code>client/src/components/code-sections/registry.js</code>.</div>;
  const Component = def.component;
  return <div onClickCapture={editing ? event => { if (event.target.closest("a")) event.preventDefault(); } : undefined}>
    <Component {...defaultValues(def)} {...p.values} content={pageContent} pageContent={pageContent} editing={editing} />
  </div>;
}
