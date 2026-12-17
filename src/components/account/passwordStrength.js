// Password rules shown in the checklist, a strength level (0 = empty ... 4 = strong) and a rough "time to crack".
const COMMON = ["password", "passw0rd", "12345678", "123456789", "1234567890", "qwerty", "qwertyuiop", "letmein", "welcome", "iloveyou", "admin", "abc123", "monkey", "dragon", "football", "hello", "sunset", "pixelgenix", "india", "jaipur"];

export const RULES = [
  { id: "len", label: "8+ characters", test: pw => pw.length >= 8 },
  { id: "case", label: "Upper & lowercase", test: pw => /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
  { id: "num", label: "A number", test: pw => /\d/.test(pw) },
  { id: "sym", label: "A symbol", test: pw => /[^A-Za-z0-9]/.test(pw) },
];

const isCommon = pw => { const low = pw.toLowerCase().replace(/[^a-z0-9]/g, ""); return COMMON.some(word => low === word || (low.length <= word.length + 3 && low.startsWith(word))) || /^(.)\1+$/.test(pw) || /^(0123|1234|2345|abcd)/i.test(pw); };

function crackTime(pw) {
  const pool = (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/\d/.test(pw) ? 10 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 33 : 0);
  const seconds = Math.pow(pool || 1, pw.length) / 2e10; // ~20 billion guesses per second
  const plural = (n, unit) => `${Math.round(n)} ${unit}${Math.round(n) === 1 ? "" : "s"}`;
  if (seconds < 1) return "instantly";
  if (seconds < 60) return `about ${plural(seconds, "second")}`;
  if (seconds < 3600) return `about ${plural(seconds / 60, "minute")}`;
  if (seconds < 86400) return `about ${plural(seconds / 3600, "hour")}`;
  if (seconds < 86400 * 365) return `about ${plural(seconds / 86400, "day")}`;
  if (seconds < 86400 * 365 * 1000) return `about ${plural(seconds / (86400 * 365), "year")}`;
  return "centuries";
}

export function analyse(pw) {
  const results = RULES.map(rule => ({ ...rule, ok: rule.test(pw) }));
  const common = pw.length > 0 && isCommon(pw);
  let level = pw ? Math.max(1, results.filter(r => r.ok).length) : 0;
  if (pw && (pw.length < 8 || common)) level = 1;
  const labels = ["", "Too weak", "Fair", "Good", "Strong"];
  const warning = !pw ? "" : common ? "Too common — easy to guess" : pw.length < 8 ? "Use at least 8 characters" : "";
  return { results, level, label: labels[level], warning, crack: pw ? crackTime(pw) : "", canContinue: pw.length >= 8 && !common && level >= 2 };
}

/** 16 random characters that always contain every kind of character. */
export function suggestPassword() {
  const sets = ["abcdefghijkmnopqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", "!@#$%^&*-_=+?"];
  const all = sets.join("");
  const pick = set => set[crypto.getRandomValues(new Uint32Array(1))[0] % set.length];
  const chars = [...sets.map(pick), ...Array.from({ length: 12 }, () => pick(all))];
  for (let i = chars.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.join("");
}
