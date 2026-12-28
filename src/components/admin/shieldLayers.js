import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/shield/catalog";

function isShield(item) {
  return (
    item.pageContent?.shieldInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:cybersecurity(?:and)?(?:networks?|networking)?|networking(?:and)?cybersecurity)(?:services?|solutions?|page)?$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingShield(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "shield-part") seen.add(block.props.values?.part || "services");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreShield(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingShield(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [makeBlock("code", 0, { component: "shield-part", values: { part } }, "none")],
    }),
  );
  return {
    shieldInitialized: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isShield(item) || content?.shieldInitialized) return item;
  const sections = content?.design?.sections || [];
  const heroOnly =
    sections.length === 0 ||
    (sections.length === 1 && sections[0].blocks?.some((block) => block.type === "video"));
  const patch =
    heroOnly && missingShield(content).length === parts.length
      ? restoreShield(content)
      : { shieldInitialized: true };
  return { ...item, pageContent: { ...content, ...patch } };
}
export function prepareShieldStudio(menu) {
  return menu.map((parent) => ({
    ...repair(parent),
    items: (parent.items || []).map(repair),
  }));
}
