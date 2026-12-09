"use client";
import CountUp from "../../design/blocks/CountUp";
import { ABOUT_VIDEO, FOUNDED, STATS, parseRows, teamOf, toLines } from "./aboutConfig";

export const STATS_DEFAULT = toLines(STATS, ["value", "label"]);

/** "Year founded" normally (2020). A small number (6) is read as "6 years" so a typo can never show "2020+". */
const yearsSince = founded => {
  const n = Number(founded) || FOUNDED;
  return n < 1900 ? Math.max(1, Math.round(n)) : Math.max(1, new Date().getFullYear() - n);
};

/** Video hero with no text on it (the heading is for screen readers only) and the numbers card under it. */
export default function AboutHero({ video, overlay = 35, heading = "About Pixelgenix", stats = STATS_DEFAULT, founded = FOUNDED, pageContent, content, editing = false }) {
  const people = teamOf((pageContent || content)?.team);
  const years = yearsSince(founded);
  const fill = value => String(value).replace(/\{years\}/g, String(years)).replace(/\{team\}/g, String(people.length));
  // Each line of "stats" is: value | label. {years} and {team} are filled in automatically; a team count of 0 is hidden.
  const items = parseRows(stats, ["value", "label"], STATS)
    .map(row => ({ value: fill(row.value), label: row.label }))
    .filter(row => row.value && row.value !== "0" && row.value !== "0+");
  const shade = Math.min(90, Math.max(0, Number(overlay) || 0)) / 100;
  return <div className="bg-pg-bg-soft">
    <section data-no-motion className={`relative overflow-hidden bg-pg-night ${editing ? "h-[420px]" : "h-[52vh] min-h-[340px] max-h-[560px]"}`}>
      <video src={video?.url || ABOUT_VIDEO} autoPlay muted loop playsInline aria-hidden="true" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-pg-night" style={{ opacity: shade }} />
      <h1 className="sr-only">{heading}</h1>
    </section>
    <div className="relative z-10 mx-auto -mt-14 max-w-5xl px-4 pb-4 sm:px-8">
      <div data-motion-card className="grid grid-cols-2 gap-x-4 gap-y-8 rounded-3xl border border-pg-primary/10 bg-white p-8 text-center shadow-[0_20px_50px_rgba(11,61,145,.14)] sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
        {items.map((stat, i) => <div key={stat.label + i}>
          <p className="font-display text-4xl font-extrabold tracking-tight text-pg-primary sm:text-5xl"><CountUp value={String(stat.value)} /></p>
          <p className="mt-1 text-sm text-pg-muted">{stat.label}</p>
        </div>)}
      </div>
    </div>
  </div>;
}
