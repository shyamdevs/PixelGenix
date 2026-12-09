"use client";
import { X } from "lucide-react";
import Face from "./TeamFace";

const CSS = `@keyframes tmRoll{from{transform:translateY(108%)}to{transform:none}}@keyframes tmImg{from{opacity:0;transform:translateY(26px) scale(.94)}to{opacity:1;transform:none}}@keyframes tmFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.tm-mask{display:block;overflow:hidden;padding-bottom:.08em}.tm-roll{display:block;animation:tmRoll .7s cubic-bezier(.22,1,.36,1) both}.tm-img{animation:tmImg .7s cubic-bezier(.22,1,.36,1) both}.tm-fade{animation:tmFade .6s .25s ease-out both}
@media (prefers-reduced-motion:reduce){.tm-roll,.tm-img,.tm-fade{animation:none}}`;

/**
 * Opened member, like the reference video: big photo on the left, name + role + description on the right, and the whole team as a list.
 * On phones the order is photo, name, role, description, then the team list. Choosing another member replays the animation from the top.
 */
export default function TeamDetail({ team, index, onSelect, onClose }) {
  const member = team[index];
  return <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
    <style>{CSS}</style>
    <div key={member.id || index} className="tm-img relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-pg-night"><Face member={member} /></div>
    <div className="flex min-w-0 flex-col">
      <button type="button" onClick={onClose} className="mb-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-pg-primary/15 bg-white px-4 py-2 text-xs font-bold text-pg-primary transition hover:border-pg-secondary"><X size={14} />All team</button>
      <h3 key={`n-${member.id || index}`} className="font-display text-[clamp(32px,6vw,60px)] font-extrabold leading-[1.05] tracking-[-1.5px]">
        <span className="tm-mask text-pg-primary"><span className="tm-roll">{member.name}</span></span>
        {member.role && <span className="tm-mask text-pg-muted"><span className="tm-roll [animation-delay:.08s]">{member.role}</span></span>}
      </h3>
      {member.bio && <p key={`b-${member.id || index}`} className="tm-fade mt-5 max-w-md text-sm leading-7 text-pg-muted">{member.bio}</p>}
      <ol className="mt-8 border-t border-pg-primary/10 lg:mt-auto">
        {team.map((entry, i) => <li key={entry.id || i} className="border-b border-pg-primary/10">
          <button type="button" onClick={() => onSelect(i)} aria-current={i === index} className={`flex w-full items-center gap-3 py-3 text-left transition ${i === index ? "text-pg-primary" : "text-pg-muted hover:text-pg-primary"}`}>
            <span className="w-6 font-mono text-[10px]">{String(i + 1).padStart(2, "0")}</span>
            <span className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-pg-night"><Face member={entry} /></span>
            <span className={`min-w-0 flex-1 truncate text-sm ${i === index ? "font-extrabold" : "font-medium"}`}>{entry.name}</span>
            <span className="hidden truncate text-[11px] sm:block">{entry.role}</span>
          </button>
        </li>)}
      </ol>
    </div>
  </div>;
}
