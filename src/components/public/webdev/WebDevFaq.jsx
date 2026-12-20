"use client";
import ExpandFaq from "../ExpandFaq";

/** Default questions for the Web Development page. Edit the answers here so they match how you actually work.
 *  (Optional: pass `faqs` as [{ q, a }] - e.g. from page content - to override them.) */
export const WEBDEV_FAQS = [
  ["How fast can you deliver my website?", "Focused websites such as landing pages and small business sites can be ready in as little as 24 hours. Larger builds with custom features, logins or a store take longer - we share a clear timeline once we understand what you need."],
  ["What is the difference between static, dynamic and e-commerce websites?", "A static website shows fixed content and is fast and affordable. A dynamic website is data-driven - think admin panels, logins, bookings and content you can update yourself. An e-commerce website is an online store with products, cart, checkout and payments."],
  ["Will my website work properly on mobile phones?", "Yes. Every website is built mobile-first and tested on phones, tablets and desktops, so it loads fast and looks sharp on every screen size."],
  ["How much does a website cost?", "It depends on the type of website, number of pages and features you need. Tell us about your project and we will send a free, clear quote - no surprises."],
  ["Can I update the content on my website myself?", "For dynamic websites we can add an easy admin panel so you can change text, images, products and blogs without touching any code. For static websites, we are happy to handle updates for you."],
  ["Do you help with domain, hosting and SEO?", "Yes. We can help you pick a domain, set up fast and secure hosting, and build the site with SEO-friendly structure so search engines can find you."],
  ["Will you support my website after it goes live?", "Yes. We offer post-launch support for fixes, updates and new features, so your website keeps growing with your business."],
  ["How do I get started?", "Tap \"Get a Free Quote\", share a few details about your business and goals, and our team will get back to you with ideas, a timeline and a price."],
];

/** FAQ at the end of the Web Development page - the same spring-open cards used on the Digital Marketing and About pages.
 *  `relative z-[2]` keeps it above the pinned hero (the page's sections slide over it). */
export default function WebDevFaq({ eyebrow = "FAQ", title = "Questions before you build with us", faqs }) {
  const rows = Array.isArray(faqs) && faqs.length
    ? faqs.map((row) => (Array.isArray(row) ? row : [row?.q, row?.a])).filter(([q, a]) => q && a)
    : WEBDEV_FAQS;
  return (
    <div className="relative z-[2] bg-white [&>section]:pt-10 sm:[&>section]:pt-12">
      <div className="mx-auto max-w-[1180px] px-5 pt-20 sm:px-8 lg:px-10">
        <p className="font-mono text-[11px] font-bold tracking-[2px] text-pg-secondary-ink">{eyebrow}</p>
        <h2 className="mt-3 font-display text-[clamp(26px,4vw,44px)] font-extrabold tracking-[-1px] text-pg-primary">{title}</h2>
      </div>
      <ExpandFaq faqs={rows} />
    </div>
  );
}
