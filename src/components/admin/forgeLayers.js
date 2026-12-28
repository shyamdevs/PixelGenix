import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/forge/catalog";

function isForge(item) {
  return (
    item.pageContent?.forgeInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:erp(?:software|system|development)?(?:solution|service)?s?|enterpriseresourceplanning(?:solutions?)?)$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingForge(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "forge-part") seen.add(block.props.values?.part || "story");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreForge(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingForge(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [makeBlock("code", 0, { component: "forge-part", values: { part } }, "none")],
    }),
  );
  return {
    forgeInitialized: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isForge(item) || content?.forgeInitialized) return item;
  const sections = content?.design?.sections || [];
  const heroOnly =
    sections.length === 0 ||
    (sections.length === 1 && sections[0].blocks?.some((block) => block.type === "video"));
  const patch =
    heroOnly && missingForge(content).length === parts.length
      ? restoreForge(content)
      : { forgeInitialized: true };
  return { ...item, pageContent: { ...content, ...patch } };
}
export function prepareForgeStudio(menu) {
  return menu.map((parent) => ({
    ...repair(parent),
    items: (parent.items || []).map(repair),
  }));
}
