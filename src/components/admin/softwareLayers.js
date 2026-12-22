import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/programming/catalog";

function isSoftware(item) {
  return (
    item.pageContent?.swInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:software(?:and)?programming|softwaredevelopment(?:and)?programming|programming)(?:services?|page)?$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingSoftware(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "programming-part")
        seen.add(block.props.values?.part || "services");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreSoftware(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingSoftware(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [
        makeBlock(
          "code",
          0,
          { component: "programming-part", values: { part } },
          "none",
        ),
      ],
    }),
  );
  return {
    swInitialized: true,
    swStudioReady: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isSoftware(item) || content?.swStudioReady) return item;
  const sections = content?.design?.sections || [];
  const heroOnly =
    sections.length === 0 ||
    (sections.length === 1 &&
      sections[0].blocks?.some((block) => block.type === "video"));
  const patch =
    heroOnly && missingSoftware(content).length === parts.length
      ? restoreSoftware(content)
      : { swStudioReady: true };
  return { ...item, pageContent: { ...content, ...patch } };
}
export function prepareSoftwareStudio(menu) {
  return menu.map((parent) => ({
    ...repair(parent),
    items: (parent.items || []).map(repair),
  }));
}
