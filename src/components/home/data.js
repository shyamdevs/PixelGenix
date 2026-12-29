export const metrics = [
  "Clients Served",
  "Projects Completed",
  "Years of Experience",
  "Technologies Used",
];
export const categories = ["Websites", "Mobile Apps", "Software", "UI/UX"];
export const services = [
  [
    "Web Development & Design",
    "Modern websites and web applications.",
    "websitedev|webdev|webdesign",
  ],
  [
    "Mobile App Development",
    "Android and iOS applications.",
    "mobileapp|appdevelopment",
  ],
  [
    "Software Programming",
    "Custom software and business systems.",
    "softwareprogram|customsoftware",
  ],
  [
    "Data Science & Analytics",
    "Data pipelines, forecasting and business intelligence.",
    "datascience|analytics",
  ],
  [
    "CRM Solutions",
    "Customer records, sales pipelines and follow-ups.",
    "^crm|customerrelationship",
  ],
  [
    "Cybersecurity & Networking",
    "Digital protection and network infrastructure.",
    "cybersecurity|networking",
  ],
  [
    "AI & Business Automation",
    "Intelligent workflows and routine task automation.",
    "aiautomation|businessautomation",
  ],
  [
    "Digital Marketing",
    "SEO, social campaigns and online growth.",
    "digitalmarket",
  ],
];
export const industries = [
  ["Healthcare", "Coordinate appointments, reminders and patient enquiries."],
  ["Education", "Bring courses, enrolment and student progress together."],
  ["E-commerce & Retail", "Connect storefronts, checkout and inventory."],
  ["Real Estate", "Turn property searches into scheduled visits."],
  ["Finance & Banking", "Organise client onboarding and reporting."],
  [
    "Travel & Hospitality",
    "Manage availability, reservations and guest updates.",
  ],
  ["Manufacturing", "Track orders from procurement to dispatch."],
  [
    "Startups & Enterprises",
    "Test new products and modernise internal systems.",
  ],
];
export const stack = {
  Frontend: "React,Next.js,HTML,CSS",
  Backend: "Node.js,Express,Python",
  Mobile: "Flutter,React Native",
  Database: "MongoDB,MySQL,PostgreSQL",
  Design: "Figma,Adobe tools",
  Cloud: "AWS,Azure,Firebase",
  Analytics: "Power BI,Tableau",
};
export const tabs = {
  highlights: "Trust & highlights",
  services: "Services",
  projects: "Featured projects",
  industries: "Industries",
  tools: "Technologies",
  achievements: "Achievements",
  testimonials: "Testimonials",
};
export const defaults = {
  highlights: {},
  services: services.map(([title, body], i) => ({
    title,
    body,
    id: "s" + i,
    symbol: i,
  })),
  industries: industries.map(([title, body], i) => ({
    title,
    body,
    id: "i" + i,
    symbol: i,
  })),
  projects: [],
  achievements: [],
  testimonials: [],
  tools: Object.entries(stack).flatMap(([category, names]) =>
    names.split(",").map((title) => ({ category, title, id: title })),
  ),
};
export function route(menu, pattern) {
  const test = new RegExp(pattern);
  return menu
    .flatMap((m) => [m, ...(m.items || [])])
    .find(
      (m) =>
        m.href?.startsWith("/") &&
        [m.slug, m.label, m.id].some((v) =>
          test.test(
            String(v)
              .toLowerCase()
              .replace(/[^a-z0-9]/g, ""),
          ),
        ),
    )?.href;
}
export const resolveService = (menu, row) =>
  row.url ||
  route(menu, services[row.symbol]?.[2] || "^never$") ||
  route(menu, "^allservices?$") ||
  "#pg-enquiry";
export const latest = (posts) =>
  posts
    .filter(
      (p) => p.published !== false && p.kind !== "faq" && p.title && p.content,
    )
    .slice(0, 3);
