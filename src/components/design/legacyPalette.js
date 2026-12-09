// Pages built in the Design Studio store their colours as hex strings in MongoDB. Those saved values still contain the old
// navy/cyan brand colours, so they are translated to the current Ocean Breeze x Orange palette when a page is drawn.
// Nothing in the database is rewritten: a colour the admin picks again is simply saved in the new palette.
const LEGACY = {
  "#17166b": "#0b3d91", "#19166b": "#0b3d91", "#20205f": "#0b3d91", "#28275f": "#172033", "#34355f": "#172033",
  "#0798a9": "#1a6fc4", "#087f8b": "#1a6fc4", "#00aeca": "#1a6fc4", "#08aaba": "#1a6fc4",
  "#08c9df": "#3ba7f2", "#00c9df": "#3ba7f2", "#33d9ef": "#3ba7f2", "#31b4e8": "#3ba7f2", "#4ae7fe": "#3ba7f2",
  "#9af0ff": "#bfe3fb", "#85e9f1": "#8fcbf7", "#52dce9": "#8fcbf7", "#63dfea": "#8fcbf7",
  "#10113e": "#0a1740", "#090826": "#0a1740", "#0b0b26": "#071229",
  "#646585": "#64748b", "#626582": "#64748b", "#555677": "#64748b", "#8586a0": "#64748b",
  "#eefcff": "#e8f6ff", "#e9fbfd": "#e8f6ff", "#e5fbff": "#e8f6ff", "#f2f5f8": "#e8f6ff", "#f7f9ff": "#f4faff", "#fbf9f8": "#f4faff",
  "#ff6428": "#ff692a", "#ff682d": "#ff692a", "#f15a1e": "#ff692a", "#ff8a5c": "#ff9b6a",
};
const HEX = /#[0-9a-fA-F]{6}\b/g;
const cache = new WeakMap();

export function modernColor(value) {
  return typeof value === "string" && value.includes("#") ? value.replace(HEX, hex => LEGACY[hex.toLowerCase()] || hex) : value;
}

/** Deep copy of a block/section/popup props object with every legacy brand colour translated. Cached per object. */
export function modernizeColors(value) {
  if (typeof value === "string") return modernColor(value);
  if (!value || typeof value !== "object") return value;
  if (cache.has(value)) return cache.get(value);
  const out = Array.isArray(value) ? value.map(modernizeColors) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, modernizeColors(item)]));
  cache.set(value, out);
  return out;
}
