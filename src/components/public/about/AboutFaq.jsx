"use client";
import ExpandFaq from "../ExpandFaq";
import { FAQS, parseRows, toLines } from "./aboutConfig";

export const FAQ_DEFAULT = toLines(FAQS, ["q", "a"]);

/** Six questions in two columns (the same spring-open cards as the Digital Marketing FAQ). One line per question: question | answer. */
export default function AboutFaq({ eyebrow = "FAQ", title = "Questions people ask us", faqs = FAQ_DEFAULT }) {
  const rows = parseRows(faqs, ["q", "a"], FAQS).filter(row => row.q && row.a);
  return <div className="bg-white [&>section]:pt-10 sm:[&>section]:pt-12">
    <div className="mx-auto max-w-[1180px] px-5 pt-20 sm:px-8 lg:px-10">
      <p className="font-mono text-[11px] font-bold tracking-[2px] text-pg-secondary-ink">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[clamp(26px,4vw,44px)] font-extrabold tracking-[-1px] text-pg-primary">{title}</h2>
    </div>
    <ExpandFaq faqs={rows.map(row => [row.q, row.a])} />
  </div>;
}
