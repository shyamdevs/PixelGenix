const FORMAT = `> FORMAT — "##" starts a section, "- type: text | key=value" adds a block. Lines starting with ">" are ignored.
> Section options: bg (white|soft|navy|brand|#hex), tone (dark|light, for #hex bg), columns (1-4), padding, paddingX, width, gap, valign (top|center), minHeight, stagger, anim, image (background image url), overlay (0-90)
> Block types: heading, text, button, image, video, badge, spacer, divider, quote, cards, steps, stats
> Every block: col (1-4), anim (none|fadeIn|fadeUp|fadeDown|slideLeft|slideRight|zoomIn|blurIn|flipUp|wipe|pullDown), duration, delay, trigger (scroll|load), hover (none|lift|scale|glow), blockHoverBg, blockHoverFg, pad (top,right,bottom,left)
> heading: level (h1-h4), size, align, weight, color | text: size, align, color, maxWidth | badge: align, color, bg | quote: "text — author"
> button: "Label -> /link", variant (solid|outline|ghost), arrow, align, newTab, bg, fg, hoverBg, hoverFg, width, height, padX, padY, radius, fontSize, fullWidth
> image / video: the url is the main text; options alt, width, height, fit, radius, align, shadow | spacer: height number
> cards: cols, cardBg, hoverFx, hoverBg, hoverFg, imgHeight, imgFit, imgPosition | steps: cols, shape, showTag, cardBg, hoverFx, hoverBg, hoverFg, hoverBadge | stats: countUp, countDuration
> Items go on indented lines below the block:  cards "  - Title | Text | image url | link"   steps "  - 01 | TAG | Title | Text | color=#3ba7f2"   stats "  - 16K+ | Label"`;

export const DESIGN_MD_TEMPLATE = `# Page: Growth process

${FORMAT}

## Section: Process | bg=white | padding=80 | stagger=120
- badge: HOW WE WORK | align=center
- heading: Our 3-Step Growth Process | level=h2 | size=40 | align=center
- text: A disciplined, transparent execution cycle designed to systematically grow your business. | align=center | maxWidth=640
- steps: | cols=3 | shape=square
  - 01 | FOUNDATION | Audit & Strategy | We conduct an exhaustive audit of your market, existing ads and SEO bottlenecks to build a realistic roadmap.
  - 02 | EXECUTION | Campaign Launch | We deploy high-converting creative ad copy and launch technical SEO enhancements. | color=#3ba7f2
  - 03 | SCALING | Optimize & Scale | Every rupee tracked. We run systematic A/B split tests to double down on winning campaigns.

## Section: Call to action | bg=brand | padding=90 | stagger=120
- heading: Ready to start your project? | align=center | size=44
- button: Get in touch -> /contact | align=center | variant=solid
`;

export const AI_PROMPT = `Look at the attached website design image and write a design.md file that recreates it section by section, using EXACTLY the format below.
Rules: copy every visible text exactly; use hex colours (#0b3d91 style) from the image; one "##" section per horizontal band of the page; put side-by-side content in columns (columns=2 and col=1 / col=2 on each block); choose bg, padding, alignment and sizes to match the image; use image urls only if I give them, otherwise write "image: " with an empty url. Return only the design.md text.

${DESIGN_MD_TEMPLATE}`;

/** Prompt for the built-in AI import. `notes` may be a free-form design.md (colours, fonts, copy, spacing). */
export function aiImportPrompt({ slices = 0, notes = "" }) {
  const intro = slices
    ? `You are given ${slices} consecutive, slightly overlapping vertical slices (top to bottom) of ONE website page design. Rebuild the whole page once; do not repeat the overlapping parts.`
    : "You are given a written design description of ONE website page. Rebuild the whole page from it.";
  const extra = notes.trim() ? `\n\nThe user also wrote these design notes (free-form: use them for exact colours, fonts, spacing and copy):\n---\n${notes.trim().slice(0, 30000)}\n---` : "";
  return `${intro}${extra}

Write a design.md in EXACTLY the format below. Rules: copy every visible text exactly; use hex colours from the design; one "##" section per horizontal band; put side-by-side content in columns (columns=2 and col=1 / col=2 on each block); match background, padding, alignment, sizes and card styles (assume a 1280px wide page); for pictures, mockups and illustrations write "- image: " with an empty url plus width/height/radius so the space is kept. Return ONLY the design.md text, no explanations.

${DESIGN_MD_TEMPLATE}`;
}
