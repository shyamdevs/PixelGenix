"use client";
import { ArrowUpRight } from "lucide-react";
import Fx from "../../motion/Fx";
import ServiceCard from "./ServiceCard";
import { defaultServices } from "./serviceDefaults";

// Cards glide in from the sides on the top row and rise/zoom in on the second row, like the reference video.
const ENTRY = ["left", "up", "up", "right", "left", "zoom", "zoom", "right"];

export function pickServices(content = {}) {
  const list = content.servicesManaged ? content.services || [] : content.services?.length ? content.services : defaultServices;
  return list.filter(item => item.showOnWebsite !== false).slice().sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

export default function ServicesGrid({ content }) {
  const items = pickServices(content);
  return <section id="services" className="border-b border-pg-border bg-pg-bg-soft py-20 sm:py-24 lg:py-28">
    <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Fx from="left" className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pg-secondary/25 bg-pg-secondary/10 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-primary">Full-funnel growth suite</span>
          <h2 className="mt-4 text-3xl font-black tracking-[-.04em] text-pg-ink sm:text-4xl">Our <span className="text-pg-primary">Digital Marketing</span> Services</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-pg-muted">End-to-end digital marketing solutions to help your business grow online, get more customers and build a strong brand presence.</p>
        </Fx>
        <Fx from="right" delay={120}><a href="#packages" className="inline-flex shrink-0 items-center gap-2 text-xs font-extrabold text-pg-primary transition hover:text-pg-secondary-ink">Explore all {items.length} core pillars <ArrowUpRight size={15} /></a></Fx>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((service, index) => <Fx key={service.id || service.title} from={ENTRY[index % ENTRY.length]} delay={(index % 4) * 90} className="h-full"><ServiceCard service={service} index={index} /></Fx>)}
      </div>
    </div>
  </section>;
}
