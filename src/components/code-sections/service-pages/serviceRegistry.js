// Design Studio entries for the 6 digital marketing sub-pages (no hero: hero videos are added in Design Studio).
// 5 generic sections; the "Page" select picks which service's content is shown. Empty text fields use ./content/<page>.js
import { ServiceDetails } from "./ServiceDetails";
import { ServiceCTA, ServiceIntro, ServiceOfferings, ServiceProcess } from "./ServiceSections";
import { SERVICE_PAGE_OPTIONS } from "./content";

const FILE = "src/components/code-sections/service-pages/ServiceSections.jsx";
const text = (key, label) => ({ key, label: `${label} (empty = default text)`, type: "text", default: "" });
const area = (key, label) => ({ key, label: `${label} (empty = default text)`, type: "textarea", default: "" });
const pageField = { key: "page", label: "Service page", type: "select", default: "content-marketing", options: SERVICE_PAGE_OPTIONS };
const entry = (label, description, component, fields) => ({
  label, description, file: FILE, component, section: { paddingY: 0, paddingX: 0, maxWidth: 2400 }, fields: [pageField, ...fields],
});

export const SERVICE_PAGE_SECTIONS = {
  "service-intro": entry("Service page — Introduction", "Heading, short intro and a floating highlights card", ServiceIntro,
    [text("eyebrow", "Small label"), area("title", "Heading"), area("description", "Intro text")]),
  "service-offerings": entry("Service page — Key services", "Six service cards with 3D tilt and hover lift", ServiceOfferings,
    [text("eyebrow", "Small label"), area("title", "Heading"), area("description", "Intro text")]),
  "service-process": entry("Service page — Process", "Four numbered steps that glide in from the sides", ServiceProcess,
    [text("eyebrow", "Small label"), area("title", "Heading")]),
  "service-details": entry("Service page — What's included + FAQ", "Checklist of deliverables and an animated FAQ accordion", ServiceDetails,
    [text("eyebrow", "Small label"), area("title", "Heading")]),
  "service-cta": entry("Service page — Call to action", "Animated blue banner that opens the audit popup", ServiceCTA,
    [text("eyebrow", "Small label"), area("title", "Heading"), area("description", "Text"), text("primaryLabel", "Main button"), { key: "secondaryLabel", label: "Second button", type: "text", default: "Talk to Our Team" }]),
};
