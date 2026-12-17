"use client";
import { useId } from "react";

// The 10 built-in avatars. A new account that does not upload a photo must pick one of these (ids a1..a10 are also checked on the server).
const AVATARS = [
  { bg: ["#3BA7F2", "#0B3D91"], skin: "#F2C9A5", hair: "#2B1B12", shirt: "#FFFFFF", style: "short" },
  { bg: ["#FF8A3D", "#F25C05"], skin: "#8D5524", hair: "#15110E", shirt: "#19166B", style: "long" },
  { bg: ["#7C5CFF", "#4B2FD0"], skin: "#FFDBB4", hair: "#D9A441", shirt: "#FFFFFF", style: "bun" },
  { bg: ["#19C2A0", "#0B7F7A"], skin: "#C68642", hair: "#1B1B1B", shirt: "#FFE08A", style: "curly" },
  { bg: ["#FF5C8A", "#C2255C"], skin: "#F1C27D", hair: "#5A3825", shirt: "#FFFFFF", style: "bob" },
  { bg: ["#FFC83D", "#F59E0B"], skin: "#E0AC69", hair: "#1F2937", shirt: "#19166B", style: "cap" },
  { bg: ["#4ADE80", "#15803D"], skin: "#FFDFC4", hair: "#B5532A", shirt: "#FFFFFF", style: "spiky" },
  { bg: ["#38BDF8", "#6366F1"], skin: "#A9744F", hair: "#FF8A3D", shirt: "#FFFFFF", style: "beanie" },
  { bg: ["#F472B6", "#8B5CF6"], skin: "#F5CBA7", hair: "#7A3E1D", shirt: "#FFFFFF", style: "glasses" },
  { bg: ["#94A3B8", "#334155"], skin: "#6B4226", hair: "#0F0F0F", shirt: "#FFC83D", style: "bald" },
];
export const AVATAR_IDS = AVATARS.map((_, i) => `a${i + 1}`);

function hairBack({ style, hair }) {
  if (style === "long") return <path d="M30 44 C27 72 34 80 41 80 L59 80 C66 80 73 72 70 44Z" fill={hair} />;
  if (style === "bob") return <path d="M31 40 C28 60 33 64 39 64 L61 64 C67 64 72 60 69 40Z" fill={hair} />;
  if (style === "bun") return <circle cx="50" cy="22" r="7.5" fill={hair} />;
  return null;
}
function hairFront({ style, hair }) {
  switch (style) {
    case "short": case "bun": case "glasses": return <path d="M32.5 43 C31 24 69 24 67.5 43 C64 35 56 32 50 32 C44 32 36 35 32.5 43Z" fill={hair} />;
    case "long": case "bob": return <path d="M32 45 C29 22 71 22 68 45 C62 34 46 30 36 41Z" fill={hair} />;
    case "curly": return <g fill={hair}>{[[36, 34, 7], [44, 29, 8], [56, 29, 8], [64, 34, 7], [33, 43, 5], [67, 43, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>;
    case "cap": return <g fill={hair}><path d="M32 40 C32 21 68 21 68 40Z" /><path d="M58 37 L82 40 C82 45 62 44 58 42Z" /></g>;
    case "spiky": return <path d="M32 42 L34 26 L41 33 L46 22 L53 32 L60 24 L63 34 L69 28 L68 42 C60 35 40 35 32 42Z" fill={hair} />;
    case "beanie": return <g><path d="M31.5 40 C31.5 20 68.5 20 68.5 40Z" fill={hair} /><rect x="31" y="35" width="38" height="7" rx="3.5" fill="#fff" opacity=".9" /><circle cx="50" cy="19" r="4" fill="#fff" opacity=".9" /></g>;
    default: return null;
  }
}

/** One of the 10 built-in avatars, drawn as SVG so no image files are needed. */
export function Avatar({ id = "a1", size = 44, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const index = Math.max(0, AVATAR_IDS.indexOf(id));
  const a = AVATARS[index];
  return <svg width={size} height={size} viewBox="0 0 100 100" className={`block rounded-full ${className}`} role="img" aria-label={`Avatar ${index + 1}`}>
    <defs>
      <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a.bg[0]} /><stop offset="1" stopColor={a.bg[1]} /></linearGradient>
      <clipPath id={`clip${uid}`}><circle cx="50" cy="50" r="50" /></clipPath>
    </defs>
    <g clipPath={`url(#clip${uid})`}>
      <rect width="100" height="100" fill={`url(#bg${uid})`} />
      {hairBack(a)}
      <path d="M14 100 C14 78 33 69 50 69 C67 69 86 78 86 100Z" fill={a.shirt} />
      <rect x="44.5" y="54" width="11" height="16" rx="5" fill={a.skin} />
      <circle cx="33.7" cy="44" r="3" fill={a.skin} /><circle cx="66.3" cy="44" r="3" fill={a.skin} />
      <circle cx="50" cy="43" r="16.5" fill={a.skin} />
      {hairFront(a)}
      <circle cx="44.5" cy="44" r="1.9" fill="#1F2937" /><circle cx="55.5" cy="44" r="1.9" fill="#1F2937" />
      <path d="M45 50.5 Q50 54.5 55 50.5" fill="none" stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" />
      {(a.style === "glasses" || a.style === "bald") && <g fill="none" stroke="#1F2937" strokeWidth="1.6"><circle cx="44" cy="44" r="5" /><circle cx="56" cy="44" r="5" /><path d="M49 44 H51" /></g>}
    </g>
  </svg>;
}

/** The picture of a signed-in student: their uploaded photo, their chosen avatar, or (old accounts) the first letter of their name/email. */
export function ProfileImage({ student, size = 44, className = "" }) {
  const avatar = student?.avatar;
  if (avatar?.kind === "photo") return <img src={avatar.src} alt="" width={size} height={size} className={`block rounded-full object-cover ${className}`} style={{ width: size, height: size }} />;
  if (avatar?.kind === "avatar") return <Avatar id={avatar.id} size={size} className={className} />;
  const letter = (student?.name || student?.email || "?").trim().charAt(0).toUpperCase();
  return <span className={`grid place-items-center rounded-full bg-pg-primary font-bold text-white ${className}`} style={{ width: size, height: size, fontSize: size * 0.42 }}>{letter}</span>;
}
export default Avatar;
