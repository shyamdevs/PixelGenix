/** Use for any link coming from a text field: blocks javascript: and other unsafe URLs. */
export const safeHref = value => {
  const text = String(value || "").trim();
  return /^https?:\/\//i.test(text) || /^(mailto:|tel:)/i.test(text) || (text.startsWith("/") && !text.startsWith("//")) || text.startsWith("#") ? text : "#";
};
