import { modernColor } from "./legacyPalette";

const THEMES = {
  white: { bg: "#ffffff", dark: false }, soft: { bg: "#e8f6ff", dark: false }, navy: { bg: "#0b3d91", dark: true },
  brand: { bg: "linear-gradient(135deg,#19166b 0%,#0b3d91 55%,#2b86d9 100%)", dark: true },
};
export function sectionTheme(section) {
  if (section.bg === "custom") return { bg: modernColor(section.customBg) || "#ffffff", dark: section.tone === "light" };
  const theme = THEMES[section.bg] || THEMES.white;
  return section.bgImage?.url ? { ...theme, dark: true } : theme;
}
export function themeVars(section) {
  return sectionTheme(section).dark
    ? { "--ds-fg": "#ffffff", "--ds-muted": "rgba(255,255,255,.78)", "--ds-accent": "#8fcbf7", "--ds-btn-bg": "#ff692a", "--ds-btn-fg": "#ffffff" }
    : { "--ds-fg": "#0b3d91", "--ds-muted": "#64748b", "--ds-accent": "#1a6fc4", "--ds-btn-bg": "#0b3d91", "--ds-btn-fg": "#ffffff" };
}
