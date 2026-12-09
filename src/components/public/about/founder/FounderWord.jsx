// Words this short (like "CEO") are drawn bigger so they stick out on both sides of the founder.
const SHORT_MAX = 4;

// The big word behind the founder, split into letters so they can rise in one by one.
// Its size comes from the word's length: long words get smaller letters so they fit, short words get big ones.
// `--fd-d` / `--fd-m` are the desktop / mobile size in vw (see founderStyles.js).
export default function FounderWord({ text, color, alpha = 1 }) {
  const len = Math.max(text.length, 1),
    short = len <= SHORT_MAX;
  const desktop = Math.max(
    7,
    Math.min(short ? 40 : 22, (short ? 118 : 112) / len),
  );
  const mobile = short ? Math.min(46, 128 / len) : Math.min(34, 156 / len); // e.g. "FOUNDER" -> 22.285714
  return (
    <p
      aria-hidden="true"
      className={`fd-word${short ? " fd-short" : ""} pointer-events-none absolute inset-x-0 top-[16%] z-[1] flex select-none justify-center whitespace-nowrap text-center font-display font-extrabold uppercase leading-[.85] tracking-[-0.04em]`}
      style={{ "--fd-d": desktop, "--fd-m": mobile, color, opacity: alpha }}
    >
      {[...text].map((c, k) => (
        <span key={k} style={{ "--k": k }}>
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </p>
  );
}
