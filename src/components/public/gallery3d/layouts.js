const RATIO = 1.6; // panel aspect (w / h)

/**
 * ONE physical space, like the reference: panels hang on the inside of a tall cylinder, in tiers, with the camera on the axis.
 * Seen from above the tiers read as concentric rings; from inside they are the exhibition walls.
 * Slots are filled tier by tier; if there are fewer projects than slots the list repeats so the wall is always full
 * (only the first `n` slots are "real" - the rest are repeats of the same projects).
 */
export function buildWall(n) {
  const tiers = n > 90 ? 4 : 3;
  const perTier = Math.max(12, Math.ceil(n / tiers));
  const slots = tiers * perTier;
  const h = 3.4, w = h * RATIO;
  const R = (perTier * w) / (2 * Math.PI * 0.88);
  const gapY = h * 1.1;
  const personH = h * 0.5;
  const floorY = 0, moundTop = 0.45;
  const eye = moundTop + personH * 0.82;
  const wallBottom = eye - h * 0.45;
  const wallTop = wallBottom + gapY * tiers;
  const cards = [];
  for (let s = 0; s < slots; s += 1) {
    const tier = Math.floor(s / perTier), j = s % perTier;
    const az = (j / perTier) * Math.PI * 2 + (tier % 2) * (Math.PI / perTier);
    const y = wallBottom + gapY * (tiers - 1 - tier) + h / 2; // tier 0 is the top row
    cards.push({ slot: s, item: s % n, tier, az, y, w, h });
  }
  return { cards, tiers, perTier, slots, R, w, h, gapY, personH, floorY, moundTop, eye, wallBottom, wallTop };
}
