import { makeSection, makeBlock } from "../design/designModel";
import { parts } from "../public/relay/catalog";

function isRelay(item) {
  return (
    item.pageContent?.relayInitialized ||
    [item.slug, item.label, item.id].some((value) =>
      /^(?:ivr[a-z0-9]*|interactivevoiceresponse[a-z0-9]*|whats(?:app|up)bulk[a-z0-9]*voice[a-z0-9]*)$/.test(
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
      ),
    )
  );
}
export function missingRelay(content) {
  const seen = new Set();
  for (const section of content?.design?.sections || []) {
    for (const block of section.blocks || []) {
      if (block.props?.component === "relay-part") seen.add(block.props.values?.part || "story");
    }
  }
  return parts.filter(([key]) => !seen.has(key));
}
export function restoreRelay(content) {
  const design = content?.design || { version: 1, popups: [] };
  const additions = missingRelay(content).map(([part, title]) =>
    makeSection(title, {
      paddingX: 0,
      paddingY: 0,
      maxWidth: 2400,
      blocks: [makeBlock("code", 0, { component: "relay-part", values: { part } }, "none")],
    }),
  );
  return {
    relayInitialized: true,
    design: { ...design, sections: [...(design.sections || []), ...additions] },
  };
}
function repair(item) {
  const content = item.pageContent;
  if (!isRelay(item) || content?.relayInitialized) return item;
  const sections = content?.design?.sections || [];
  const heroOnly =
    sections.length === 0 ||
    (sections.length === 1 && sections[0].blocks?.some((block) => block.type === "video"));
  const patch =
    heroOnly && missingRelay(content).length === parts.length
      ? restoreRelay(content)
      : { relayInitialized: true };
  return { ...item, pageContent: { ...content, ...patch } };
}
export function prepareRelayStudio(menu) {
  return menu.map((parent) => ({
    ...repair(parent),
    items: (parent.items || []).map(repair),
  }));
}
