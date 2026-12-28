import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/altitude/catalog";

function isAltitude(item) {
  return (
    item.pageContent?.altitudeInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:cloud(?:and)?(?:domain(?:and)?)?(?:web)?hosting(?:services?)?|clouddomain|cloudservices|domainhosting|cloud|hosting)$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingAltitude(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "altitude-part") seen.add(block.props.values?.part || "story");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreAltitude(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingAltitude(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [makeBlock("code", 0, { component: "altitude-part", values: { part } }, "none")],
    }),
  );
  return {
    altitudeInitialized: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isAltitude(item) || content?.altitudeInitialized) return item;
  const sections = content?.design?.sections || [];
  const heroOnly =
    sections.length === 0 ||
    (sections.length === 1 && sections[0].blocks?.some((block) => block.type === "video"));
  const patch =
    heroOnly && missingAltitude(content).length === parts.length
      ? restoreAltitude(content)
      : { altitudeInitialized: true };
  return { ...item, pageContent: { ...content, ...patch } };
}
export function prepareAltitudeStudio(menu) {
  return menu.map((parent) => ({
    ...repair(parent),
    items: (parent.items || []).map(repair),
  }));
}
