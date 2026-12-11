"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Briefcase, Code2, FolderOpen, Search, User, X } from "lucide-react";
import { freelancerSuggestions } from "./freelancerConfig";

/* Search box of the Freelancer page: opens from the search icon next to the sidebar logo.
   While typing it suggests matching sections, freelancer names, roles and tech skills; Enter (or the search button) shows ALL matching freelancers on the page.
   Keys: Up / Down pick a suggestion, Enter searches, Esc closes. Rendered in a portal, so it has its own colours. */
const ICONS = { menu: FolderOpen, name: User, role: Briefcase, skill: Code2 };
const KIND = { menu: "Section", name: "Name", role: "Role", skill: "Skill" };
const CSS = `
.vs{position:fixed;inset:0;z-index:110;display:flex;justify-content:center;align-items:flex-start;padding:max(12px,9vh) 14px 14px;background:rgba(11,24,52,.55);backdrop-filter:blur(6px);animation:vs-fade .2s ease both}
.vs-box{width:min(680px,100%);border-radius:26px;background:#fff;box-shadow:0 30px 80px rgba(11,61,145,.35);overflow:hidden;animation:vs-rise .3s cubic-bezier(.22,1,.36,1) both}
.vs-row{display:flex;align-items:center;gap:10px;padding:12px 14px}
.vs-field{display:flex;flex:1;align-items:center;gap:10px;min-width:0;height:48px;padding:0 16px;border-radius:999px;border:1.5px solid #D8EAF7;background:#F4FAFF;transition:border-color .2s,box-shadow .2s}
.vs-field:focus-within{border-color:#3BA7F2;box-shadow:0 0 0 4px rgba(59,167,242,.15);background:#fff}
.vs-field input,.vs-field input:hover,.vs-field input:focus,.vs-field input:focus-visible,.vs-field input:active{flex:1;min-width:0;border:0!important;outline:0!important;outline-offset:0!important;box-shadow:none!important;-webkit-appearance:none;appearance:none;background:transparent!important;font-size:15px;color:#172033;border-radius:0}
.vs-field input::placeholder{color:#8aa0b8}
.vs-clear{display:grid;place-items:center;width:24px;height:24px;border-radius:999px;color:#64748B}
.vs-clear:hover{background:#E8F6FF;color:#0B3D91}
.vs-go{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:999px;background:#FF6428;color:#fff;transition:transform .2s,background .2s}
.vs-go:hover{background:#E5531A;transform:scale(1.05)}
.vs-x{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:999px;color:#64748B}
.vs-x:hover{background:#E8F6FF;color:#0B3D91}
.vs-list{max-height:min(55vh,420px);overflow-y:auto;border-top:1px solid #E3F0FA;padding:6px 8px 10px}
.vs-item{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:14px;text-align:left;color:#172033;font-size:14px}
.vs-item[aria-selected="true"],.vs-item:hover{background:#E8F6FF}
.vs-item span.t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vs-item mark{background:none;color:#0B3D91;font-weight:800}
.vs-kind{flex:none;border-radius:999px;background:rgba(255,100,40,.1);padding:3px 9px;font-size:10px;font-weight:700;color:#C2410C}
.vs-hint{padding:16px 18px 18px;border-top:1px solid #E3F0FA;font-size:12px;color:#64748B}
@keyframes vs-fade{from{opacity:0}to{opacity:1}}
@keyframes vs-rise{from{opacity:0;transform:translateY(-14px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.vs,.vs-box{animation:none}}
`;

function Highlight({ text, query }) {
  const q = query.trim();
  const at = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (at < 0) return text;
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + q.length)}</mark>{text.slice(at + q.length)}</>;
}

/* Also used by the Projects page: pass `suggest` (text => entries), `icons`, `kinds`, `placeholder`, `hint` and `label` to reuse the same box. */
export default function FreelancerSearch({ freelancers = [], menus = [], initial = "", onSubmit, onPickMenu, onClose, suggest, icons = ICONS, kinds = KIND, placeholder = "Search by name, role or tech skill…", hint = "Type a freelancer name, a role (e.g. SEO expert) or a tech skill (e.g. React), then press Enter to see everyone who matches.", label = "Search freelancers" }) {
  const [text, setText] = useState(initial);
  const [cursor, setCursor] = useState(-1);
  const input = useRef(null);
  const suggestions = useMemo(() => (suggest ? suggest(text) : freelancerSuggestions(freelancers, menus, text)), [suggest, freelancers, menus, text]);
  useEffect(() => {
    input.current?.focus(); input.current?.select();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => setCursor(-1), [text]);

  const run = entry => {
    if (entry?.type === "menu") onPickMenu(entry.menuId);
    else onSubmit(entry ? entry.text : text);
  };
  const keys = event => {
    if (event.key === "Escape") { event.preventDefault(); onClose(); }
    else if (event.key === "ArrowDown" && suggestions.length) { event.preventDefault(); setCursor(value => (value + 1) % suggestions.length); }
    else if (event.key === "ArrowUp" && suggestions.length) { event.preventDefault(); setCursor(value => (value <= 0 ? suggestions.length - 1 : value - 1)); }
    else if (event.key === "Enter") { event.preventDefault(); if (cursor >= 0) run(suggestions[cursor]); else if (text.trim()) run(null); }
  };
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="vs" role="dialog" aria-modal="true" aria-label={label} onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <style>{CSS}</style>
      <div className="vs-box">
        <div className="vs-row">
          <label className="vs-field">
            <Search size={18} className="shrink-0 text-[#64748B]" aria-hidden="true" />
            <input ref={input} value={text} onChange={event => setText(event.target.value)} onKeyDown={keys} maxLength={120} placeholder={placeholder} aria-label={label} role="combobox" aria-expanded={suggestions.length > 0} aria-controls="vs-suggest" autoComplete="off" />
            {text && <button type="button" className="vs-clear" aria-label="Clear" onClick={() => { setText(""); input.current?.focus(); }}><X size={14} /></button>}
          </label>
          <button type="button" className="vs-go" aria-label="Search" onClick={() => text.trim() && run(null)}><Search size={19} /></button>
          <button type="button" className="vs-x" aria-label="Close search" onClick={onClose}><X size={20} /></button>
        </div>
        {suggestions.length > 0
          ? <ul id="vs-suggest" role="listbox" className="vs-list">{suggestions.map((entry, index) => {
            const Icon = icons[entry.type] || Search;
            return <li key={`${entry.type}-${entry.text}`} role="presentation"><button type="button" role="option" aria-selected={index === cursor} className="vs-item" onMouseEnter={() => setCursor(index)} onClick={() => run(entry)}>
              <Icon size={16} className="shrink-0 text-[#3BA7F2]" aria-hidden="true" /><span className="t"><Highlight text={entry.text} query={text} /></span><span className="vs-kind">{kinds[entry.type]}</span>
            </button></li>;
          })}</ul>
          : <p className="vs-hint">{text.trim() ? "No suggestions - press Enter to search anyway." : hint}</p>}
      </div>
    </div>,
    document.body,
  );
}