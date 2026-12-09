/** Shared hover / background settings for Card grid and Numbered steps cards. */
export function cardHover(p) {
  return {
    "data-fx": p.hoverFx || "lift",
    "data-hbg": p.hoverBg || undefined,
    "data-hfg": p.hoverFg || undefined,
    "data-hbadge": p.hoverBadge || undefined,
    style: { background: p.cardBg || undefined, "--ds-chbg": p.hoverBg || undefined, "--ds-chfg": p.hoverFg || undefined, "--ds-chbadge": p.hoverBadge || undefined },
  };
}
