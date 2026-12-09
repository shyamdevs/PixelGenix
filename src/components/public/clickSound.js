/* Sidebar click sound for the Videos page.
   - If the admin uploaded a sound it is played (cached, so repeated clicks are instant),
   - otherwise a soft built-in "tick" is synthesised with the Web Audio API (no file needed).
   Browsers only allow audio after a user gesture - a menu click is one, so this is always allowed. */
let ctx = null;
const cache = new Map();

function synthClick(volume) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = ctx || new Ctx();
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.35 * volume), now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.1);
  } catch { /* audio not available - stay silent */ }
}

/** Play the sidebar click. `sound` = { enabled, url, volume } (see videoSettings()). */
export function playClick(sound = {}) {
  if (typeof window === "undefined" || sound.enabled === false) return;
  const volume = Math.min(1, Math.max(0, Number.isFinite(Number(sound.volume)) ? Number(sound.volume) : 0.6));
  if (!volume) return;
  if (!sound.url) { synthClick(volume); return; }
  try {
    let base = cache.get(sound.url);
    if (!base) { base = new Audio(sound.url); base.preload = "auto"; cache.set(sound.url, base); }
    const node = base.cloneNode(); // clone so quick repeated clicks can overlap
    node.volume = volume;
    node.play().catch(() => synthClick(volume)); // file blocked / failed to load -> fall back to the built-in tick
  } catch { synthClick(volume); }
}
