"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X, Send, Trash2, Headset } from "lucide-react";
import { TeamActions, Greeting } from "./TeamActions";
import { Watcher } from "./Watcher";
import "./SupportChat.css";
import { getStudent, onStudentChange } from "../lib/studentAuth";
import { request } from "../api";

const LOGO = "/pixelgenix-mark.png";
const say = (role, text) => ({ id: `${Date.now()}-${Math.random()}`, role, text });

export default function SupportChat() {
  const [open, setOpen] = useState(false);
  const [dismissed,setDismissed]=useState(false);
  const chatPath = usePathname() || ""; /* certificate chat exclusion */
  const hidden = chatPath.startsWith("/account") || chatPath === "/verify-internship" || chatPath === "/verify-internship/"; // log in, sign up and forgot password
  useEffect(() => { if (hidden) setOpen(false); }, [hidden]);
  const [messages, setMessages] = useState([say("assistant", "Hi! Ask me about our services and courses.")]);
  const [status, setStatus] = useState("ready");
  const [draft, setDraft] = useState("");
  const [form, setForm] = useState(null);
  const [note, setNote] = useState("");
  const end = useRef(null);
  const [token, setToken] = useState("");
  const [savedFor, setSavedFor] = useState(""); // token whose history has loaded; "" for guests
  useEffect(() => {
    const sync = () => setToken(getStudent()?.token || "");
    sync();
    return onStudentChange(sync);
  }, []);
  // A login or logout always starts clean, so one person never sees another's chat.
  useEffect(() => {
    let current = true;
    setSavedFor(""); setForm(null); setStatus("ready");
    setMessages([say("assistant", "Hi! Ask me about our services and courses.")]);
    if (token) request("/assistant/history", { token }).then(data => {
      if (!current) return;
      if (data.messages.length) setMessages(data.messages);
      setSavedFor(token);
    }).catch(() => current && setNote("Your saved chat could not be loaded, so this chat will not be saved."));
    return () => { current = false; };
  }, [token]);
  useEffect(() => {
    if (!token || savedFor !== token || messages.length < 2) return;
    request("/assistant/history", { method: "PUT", token, body: JSON.stringify({ messages }) }).catch(() => setNote("This chat could not be saved."));
  }, [messages, savedFor, token]);
  useEffect(() => {
    const show = e => { setOpen(true); setNote(e.detail || ""); };
    window.addEventListener("pg-support", show);
    return () => window.removeEventListener("pg-support", show);
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, status, open]);

  const ask = async list => {
    setMessages(list); setStatus("submitted");
    try {
      const data = await request("/assistant/chat", { method: "POST", token: token || undefined, body: JSON.stringify({ messages: list }) });
      setMessages([...list, say("assistant", data.text)]); setStatus("ready");
    } catch (e) { setNote(e.message); setStatus("error"); }
  };
  const send = () => {
    const text = draft.trim();
    if (!text || status === "submitted") return;
    setDraft(""); setNote("");
    if (form) return answer(text);
    if (/human|insaan|agent/i.test(text)) return startHuman();
    ask([...messages, say("user", text)]);
  };
  // "Chat to our team". Signed-in user: name, email and phone come from the account, so only the reason is asked
  // (and the phone number only if the profile has none). Guest: the assistant asks name, email, phone, then the reason.
  const startHuman = async () => {
    const intro = [say("user", "Chat to our team")];
    if (!token) { setForm({}); return setMessages(list => [...list, ...intro, say("assistant", "Sure. What is your name?")]); }
    setStatus("submitted");
    try {
      const me = await request("/assistant/me", { token });
      setForm({ account: true, phone: me.phone });
      const hi = `Sure ${me.name || ""}! I have your details from your account (${me.email}). Please tell me the reason you want to chat with our team.`;
      const ask = me.phone ? hi : `Sure ${me.name || ""}! I have your name and email from your account, but there is no phone number in your profile. What is your phone number?`;
      setMessages(list => [...list, ...intro, say("assistant", ask.replace("  ", " "))]);
    } catch (e) { setNote(e.message); }
    setStatus("ready");
  };
  const answer = async text => {
    const list = [...messages, say("user", text)];
    const reply = t => setMessages([...list, say("assistant", t)]);
    setMessages(list);
    if (!form.account && !form.name) { setForm({ name: text }); return reply(`Thanks ${text}. What is your email address?`); }
    if (!form.account && !form.email) {
      if (!/^\S+@\S+\.\S+$/.test(text)) return reply("That email does not look right. Please type it again.");
      setForm({ ...form, email: text }); return reply("What is your phone number?");
    }
    if (!form.phone) {
      const digits = text.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) return reply("Please type a valid phone number (at least 10 digits).");
      setForm({ ...form, phone: text }); return reply("Please tell me the reason you want to chat with our team.");
    }
    setStatus("submitted");
    try {
      const { account, ...details } = form;
      const data = await request("/assistant/handoff", { method: "POST", token: token || undefined, body: JSON.stringify({ ...details, reason: text }) });
      reply(`Your token is ${data.token}. Our team will contact you soon at ${data.email}.`);
      setForm(null);
    } catch (e) { reply(`${e.message} Please send your reason again.`); }
    setStatus("ready");
  };
  if (hidden) return null;
  if (!open) return (<>
    {chatPath === "/" && !dismissed && <Greeting onOpen={()=>setOpen(true)} onDismiss={()=>setDismissed(true)}/>}
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Ask AI"
      aria-haspopup="dialog"
      title="Ask AI"
      data-no-motion
      className="eyt-button pg-ai-launcher"
    >
      <Watcher />
    </button></>
  );
  const clearChat = async () => {
    if (token) {
      if (!window.confirm("Delete your saved chat?")) return;
      try { await request("/assistant/history", { method: "DELETE", token }); }
      catch (e) { return setNote(e.message); }
    }
    setMessages([say("assistant", "Hi! Ask me about our services and courses.")]); setForm(null); setNote(""); setStatus("ready"); };
  const quick = question => { if (!form && status !== "submitted") ask([...messages, say("user", question)]); };
  const logo = size => <img src={LOGO} alt="" className={`${size} shrink-0 rounded-full bg-white object-contain p-1 ring-1 ring-pg-primary/10`} />;
  const chip = "inline-flex items-center gap-1.5 rounded-full border border-pg-primary/25 bg-white px-4 py-2 text-[13px] font-bold text-pg-primary hover:bg-pg-bg";
  const last = messages[messages.length - 1];

  return <aside role="dialog" aria-label="PIXELGenix Care" onKeyDown={e => e.key === "Escape" && setOpen(false)} data-lenis-prevent
    className="pg-ai-panel flex flex-col overflow-hidden rounded-[28px] border border-pg-primary/15 bg-white text-slate-800 shadow-[0_24px_60px_-12px_rgba(25,22,107,.4)]">
    <header className="flex items-center gap-3 bg-pg-primary px-5 py-4 text-white">
      {logo("h-12 w-12")}
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-extrabold leading-tight">PIXELGenix Care</h2>
        <p className="text-xs font-semibold">AI assistant · PIXELGenix IT Solutions</p>
        <p className="text-[11px] text-white/75">{token ? "Your chat is saved until you delete it" : "Guest · this chat is not saved"}</p>
      </div>
      <button onClick={clearChat} aria-label="Clear chat" title="Clear chat" className="p-1.5"><Trash2 size={18} /></button>
      <button onClick={() => setOpen(false)} aria-label="Close" className="p-1.5"><X size={20} /></button>
    </header>
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-[#fbfdff] p-4" aria-live="polite">
      {note && <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm">{note}</p>}
      {messages.map(m => m.role === "user"
        ? <p key={m.id} className="max-w-[80%] self-end whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-pg-primary px-4 py-2.5 text-sm leading-6 text-white">{m.text}</p>
        : <div key={m.id} className="flex items-end gap-2">
            {logo("h-9 w-9")}
            <div className="min-w-0 max-w-[85%]">
              <p className="mb-1 pl-1 text-xs font-bold text-slate-500">PIXELGenix Care</p>
              <p className="whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-pg-primary/10 bg-pg-bg px-4 py-3 text-sm leading-7">{m.text}</p>
            </div>
          </div>)}
      {status === "submitted" && <p className="animate-pulse pl-11 text-sm text-slate-500">Thinking…</p>}
      {!form && status !== "submitted" && last.role === "assistant" && <div className="flex flex-wrap gap-2 pl-11">
        <button onClick={() => quick("What services do you provide?")} className={`${chip} !bg-pg-primary !text-white`}>Our services</button>
        <button onClick={() => quick("What courses do you offer?")} className={chip}>View courses</button>
        <button onClick={startHuman} className={chip}><Headset size={15} />Chat to our team</button>
      </div>}
      <div ref={end} />
    </div>
    <div className="border-t border-slate-200 px-4 pb-3 pt-2">
      <TeamActions start={startHuman} active={!!form} busy={status==="submitted"} />
      <div className="flex items-center gap-2">
        <input autoFocus={typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder={form ? "Type your answer" : "Type your question…"} className="min-w-0 flex-1 rounded-2xl border border-pg-primary/20 bg-white px-4 py-3 text-sm text-slate-800" />
        <button onClick={send} disabled={!draft.trim() || status === "submitted"} aria-label="Send" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-pg-primary text-white disabled:opacity-40"><Send size={18} /></button>
      </div>
      <p className="mt-2 text-center text-[11px] leading-4 text-slate-500">AI assistant: please confirm prices and payments with our team. Messages are processed by Google Gemini. Never share passwords, card details or verification codes.</p>
    </div>
  </aside>;
}

