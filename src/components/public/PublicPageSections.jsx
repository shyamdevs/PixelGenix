import PublicPageSection from "./PublicPageSection";
export default function PublicPageSections({ sections = [] }) {
  return <div>{sections.filter(section => section.enabled !== false).map((section, index) => <PublicPageSection key={section.id} section={section} index={index} />)}</div>;
}
