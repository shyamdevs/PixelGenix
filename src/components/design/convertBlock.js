import { BLOCK_DEFAULTS } from "./designModel";

/** Switches a Card grid block into Numbered steps (and back) without losing titles and texts. */
export function convertCardSteps(block, to) {
  const items = block.props.items || [];
  const cols = block.props.cols || 3;
  if (to === "steps") {
    return { cols, shape: "square", showTag: true, items: items.map((item, i) => ({ id: item.id, number: String(i + 1).padStart(2, "0"), tag: "STEP", title: item.title || "", text: item.text || "", color: "" })) };
  }
  return { ...BLOCK_DEFAULTS.cards(), cols, items: items.map(item => ({ id: item.id, title: item.title || "", text: item.text || "", href: "", media: { kind: "image", source: "url", url: "" } })) };
}
