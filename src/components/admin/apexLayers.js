import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/apex/catalog";

function isApex(item) {
  return (
    item.pageContent?.apexInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:games?development(?:services?)?|gamedev|gamedevelopmentanddesign|gamedesignanddevelopment)$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingApex(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "apex-part") seen.add(block.props.values?.part || "story");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreApex(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingApex(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [makeBlock("code", 0, { component: "apex-part", values: { part } }, "none")],
    }),
  );
  return {
    apexInitialized: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isApex(item) || content?.apexInitialized) return item;
  const sections = content?.design?.sections || [];
  const heroOnly =
    sections.length === 0 ||
    (sections.length === 1 && sections[0].blocks?.some((block) => block.type === "video"));
  const patch =
    heroOnly && missingApex(content).length === parts.length
      ? restoreApex(content)
      : { apexInitialized: true };
  return { ...item, pageContent: { ...content, ...patch } };
}
export function prepareApexStudio(menu) {
  return menu.map((parent) => ({
    ...repair(parent),
    items: (parent.items || []).map(repair),
  }));
}
