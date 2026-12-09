/* Videos page only: Ocean Breeze palette with the exact orange #FF6428 as the accent.
   The values are set on .vd-theme (the page wrapper) so the rest of the site keeps its own colours.
   Primary #0B3D91, Secondary #3BA7F2, Accent #FF6428, Background #E8F6FF, text #172033 / #64748B, border #D8EAF7. */
export const VIDEO_THEME_CSS = `
.vd-theme{
  --pg-primary:#0B3D91;--pg-primary-rgb:11 61 145;
  --pg-secondary:#3BA7F2;--pg-secondary-rgb:59 167 242;
  --pg-accent:#FF6428;--pg-accent-rgb:255 100 40;
  --pg-accent-dark:#E5531A;--pg-accent-dark-rgb:229 83 26;
  --pg-accent-ink:#C2410C;--pg-accent-ink-rgb:194 65 12;
  --pg-accent-soft:#FF9B6A;--pg-accent-soft-rgb:255 155 106;
  --pg-bg:#E8F6FF;--pg-bg-rgb:232 246 255;
  --pg-ink:#172033;--pg-ink-rgb:23 32 51;
  --pg-muted:#64748B;--pg-muted-rgb:100 116 139;
  --pg-border:#D8EAF7;--pg-border-rgb:216 234 247;
  --pg-shadow-accent:0 10px 26px rgba(255,100,40,.30);
  --pg-gradient-brand:linear-gradient(135deg,#0B3D91 0%,#3BA7F2 100%);
}
`;
