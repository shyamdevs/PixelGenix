"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { User } from "lucide-react";
import { ProfileImage } from "./Avatar";
import NotificationBell from "./NotificationBell";
import { clearStudent, getStudent, onStudentChange } from "../lib/studentAuth";

// Same liquid-glass look as the navbar pill (see Navbar.jsx), used while the navbar sits over the hero video.
const GLASS_BTN = "border-white/40 bg-[rgba(8,16,40,0.28)] bg-[linear-gradient(135deg,rgba(255,255,255,0.22),rgba(255,255,255,0.04)_55%,rgba(255,255,255,0.14))] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_0_18px_rgba(255,255,255,0.1),0_8px_26px_rgba(0,0,0,0.28)]";
const PLAIN_BTN = "border-pg-primary/15 bg-white text-pg-primary shadow-[0_4px_16px_rgba(11,61,145,.12)]";

/** Current signed-in student (null when signed out). Starts null so the server and first browser render match. */
export function useStudent() {
  const [student, setStudent] = useState(null);
  useEffect(() => {
    const sync = () => setStudent(getStudent());
    sync();
    return onStudentChange(sync);
  }, []);
  return student;
}

const accountHref = pathname => `/account${pathname && pathname !== "/" && !pathname.startsWith("/account") ? `?next=${encodeURIComponent(pathname)}` : ""}`;

/** Round profile icon on the right side of the desktop navbar, outside the navbar pill (left of the theme cord).
 *  Signed out: a person icon that opens the login / sign-up page. Signed in: their photo or chosen avatar, with a small menu. */
export default function ProfileButton({ glass }) {
  const student = useStudent();
  const pathname = usePathname();
  const look = `grid h-[44px] w-[44px] place-items-center overflow-hidden rounded-full border transition-all duration-500 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pg-secondary/40 ${glass ? GLASS_BTN : PLAIN_BTN}`;

  return <div className="absolute right-[48px] top-[44px] z-[55] hidden -translate-y-1/2 min-[1280px]:block">
    {student && <div className="absolute right-[52px] top-0"><NotificationBell key={student.email} student={student} className={look} /></div>}
    {student
      ? <a href="/profile" aria-label="Open your profile" title="My profile" className={`${look} !p-0`}><ProfileImage student={student} size={42} /></a>
      : <a href={accountHref(pathname)} aria-label="Log in or sign up" title="Log in / Sign up" className={look}><User size={20} strokeWidth={2.2} /></a>}
  </div>;
}

/** Phone / tablet: the round icon does not fit in the top bar, so the same thing sits at the top of the opened menu. */
export function MobileProfileLink({ onNavigate }) {
  const student = useStudent();
  const pathname = usePathname();
  if (student) return <div className="flex items-center gap-3 border-b border-pg-primary/10 px-2 pb-3 min-[1280px]:hidden">
    <a href="/profile" onClick={onNavigate} aria-label="Open your profile"><ProfileImage student={student} size={38} /></a>
    <a href="/profile" onClick={onNavigate} className="min-w-0 flex-1"><p className="truncate text-[13px] font-bold text-pg-ink">{student.name || "My account"}</p><p className="truncate text-[11px] text-pg-muted">{student.email}</p></a>
    <NotificationBell key={student.email} student={student} className="grid h-[38px] w-[38px] place-items-center rounded-full border border-pg-primary/15 text-pg-primary" />
    <button type="button" onClick={() => { clearStudent(); onNavigate?.(); }} className="rounded-lg border border-pg-primary/15 px-3 py-2 text-xs font-semibold text-pg-primary">Log out</button>
  </div>;
  return <a href={accountHref(pathname)} onClick={onNavigate} className="flex items-center gap-3 border-b border-pg-primary/10 px-2 pb-3 pt-1 text-[13px] font-semibold text-pg-ink min-[1280px]:hidden">
    <span className="grid h-[38px] w-[38px] place-items-center rounded-full border border-pg-primary/15 text-pg-primary"><User size={18} /></span>Log in / Sign up
  </a>;
}
