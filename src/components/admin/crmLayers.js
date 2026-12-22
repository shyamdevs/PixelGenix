import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/crm/catalog";

function isCrm(item) {
  return (
    item.pageContent?.crmInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:crm(?:software|solutions?|development|services)?|customerrelationshipmanagement)(?:services?|page)?$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingCrm(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "crm-part") seen.add(block.props.values?.part || "services");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreCrm(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingCrm(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [makeBlock("code", 0, { component: "crm-part", values: { part } }, "none")],
    }),
  );
  return {
    crmInitialized: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isCrm(item) || content?.crmInitialized) return item;
  const sections = content?.design?.sections || [];
  const heroOnly =
    sections.length === 0 ||
    (sections.length === 1 && sections[0].blocks?.some((block) => block.type === "video"));
  const patch =
    heroOnly && missingCrm(content).length === parts.length ? restoreCrm(content) : { crmInitialized: true };
  return { ...item, pageContent: { ...content, ...patch } };
}
export function prepareCrmStudio(menu) {
  return menu.map((parent) => ({
    ...repair(parent),
    items: (parent.items || []).map(repair),
  }));
}
