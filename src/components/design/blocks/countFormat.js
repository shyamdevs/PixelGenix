/** Splits "₹10Cr+", "16K+", "3.5x", "98%" into prefix / number / suffix so the number can be animated. */
export function parseStat(value) {
  const match = /^([^\d]*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/.exec(String(value ?? "").trim());
  if (!match) return null;
  const raw = match[2];
  const num = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(num)) return null;
  return { prefix: match[1], suffix: match[3], num, decimals: raw.includes(".") ? raw.split(".")[1].length : 0, commas: raw.includes(",") };
}

export function formatStat(parsed, n) {
  const body = parsed.commas
    ? n.toLocaleString("en-US", { minimumFractionDigits: parsed.decimals, maximumFractionDigits: parsed.decimals })
    : n.toFixed(parsed.decimals);
  return `${parsed.prefix}${body}${parsed.suffix}`;
}
