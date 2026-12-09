import { CODE_SECTIONS } from "./registry";
import { makeBlock, makeSection } from "../design/designModel";

export const getCodeSection = key => CODE_SECTIONS[key] || null;
export const codeSectionList = () => Object.entries(CODE_SECTIONS).map(([key, def]) => ({ key, ...def }));

const emptyMedia = () => ({ kind: "image", source: "url", url: "" });
const fallback = field => (field.default !== undefined ? field.default : field.type === "checkbox" ? false : field.type === "number" ? 0 : field.type === "media" ? emptyMedia() : field.type === "select" ? field.options?.[0]?.[0] ?? "" : "");
/** Default value of every field, so a component always receives every prop. */
export const defaultValues = def => Object.fromEntries((def.fields || []).map(field => [field.key, fallback(field)]));

/** A ready-to-insert full-width section holding one code block. */
export const codeSectionTemplate = key => {
  const def = getCodeSection(key);
  return makeSection(def?.label || key, { paddingY: 0, paddingX: 0, maxWidth: 2400, ...def?.section }, [makeBlock("code", 0, { component: key, values: defaultValues(def || {}) }, "none")]);
};

export { safeHref } from "./safeHref";
