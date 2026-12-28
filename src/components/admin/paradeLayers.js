import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/parade/catalog";

function isParade(item) {
  return (
    item.pageContent?.paradeInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:allservices?|allourservices|ourservices|services)$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingParade(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "parade-part")
        seen.add(block.props.values?.part || "intro");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreParade(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingParade(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [
        makeBlock(
          "code",
          0,
          { component: "parade-part", values: { part } },
          "none",
        ),
      ],
    }),
  );
  return {
    paradeInitialized: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isParade(item)) return item;
  if (
    content?.paradeInitialized &&
    content.design?.sections?.some((s) =>
      s.blocks?.some((b) => b.props?.component === "parade-part"),
    )
  )
    return item;
  return { ...item, pageContent: { ...content, ...restoreParade(content) } };
}
export function prepareParadeStudio(menu) {
  return menu.map(repair);
}
