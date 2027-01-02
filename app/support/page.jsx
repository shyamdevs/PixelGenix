"use client";
import { useEffect, useState } from "react";
import AIChat from "@/components/kokonutui/ai-chat";
import { getStudent, onStudentChange } from "../../src/lib/studentAuth";
import { request } from "../../src/api";

const say = (role, text) => ({ id: `${Date.now()}-${Math.random()}`, role, text });

export default function SupportPage() {
  const [messages, setMessages] = useState([{ id: "hello", role: "assistant", text: "Hi! Ask me about our services and courses." }]);
  const [status, setStatus] = useState("ready");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [needsPhone, setNeedsPhone] = useState(false);
  const [phone, setPhone] = useState("");
  useEffect(() => {
    const sync = () => {
      setToken(getStudent()?.token || "");
      setNeedsPhone(false);
      setPhone("");
      setTicket("");
    };
    sync();
    return onStudentChange(sync);
  }, []);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [ticket, setTicket] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => { if (window.location.search.includes("recover")) setNote("Your recovery request was sent to the admin. You can log in after the account is recovered."); }, []);

  const ask = async list => {
    setMessages(list); setStatus("submitted");
    try {
      const data = await request("/assistant/chat", { method: "POST", body: JSON.stringify({ messages: list }) });
      setMessages([...list, say("assistant", data.text)]); setStatus("ready");
    } catch (e) { setNote(e.message); setStatus("error"); }
  };
  const human = async event => {
    event.preventDefault();
    if (sending || !reason.trim()) return;
    setSending(true);
    setTicket("");
    try {
      if (token !== (getStudent()?.token || "")) {
        setTicket("Your sign-in changed. Refresh the page and try again.");
        return;
      }
      const details = { reason: reason.trim() };
      if (token) {
        const profile = await request("/assistant/me", { token });
        if (!profile.phone && !phone.trim()) {
          setNeedsPhone(true);
          setTicket("Please add a phone number to your profile to finish sending this request.");
          return;
        }
        if (!profile.phone) details.phone = phone.trim();
      } else {
        details.email = email.trim();
      }
      const data = await request("/assistant/handoff", {
        token: token || undefined,
        method: "POST",
        body: JSON.stringify(details),
      });
      setTicket(`Your token is ${data.token}. Our team will contact you at ${data.email || email.trim()}.`);
      setReason("");
      setNeedsPhone(false);
      setPhone("");
    } catch (e) { setTicket(e.message); }
    finally { setSending(false); }
  };

  return <main className="mx-auto flex max-w-xl flex-col gap-3 px-4 py-8">
    <a href="/" className="text-sm font-bold text-pg-secondary-ink">Back to website</a>
    <h1 className="text-2xl font-extrabold text-pg-primary">PIXELGenix customer care</h1>
    {note && <p role="status" className="rounded-xl bg-pg-bg p-3 text-sm text-pg-primary">{note}</p>}
    <AIChat messages={messages} status={status} className="h-[60vh]" placeholder="Ask about services or courses"
      onSend={text => status !== "submitted" && ask([...messages, say("user", text)])}
      onRetry={id => ask(messages.filter(m => m.id !== id))} />
    <form onSubmit={human} className="flex flex-col gap-2" aria-busy={sending}>
      <label htmlFor="support-reason" className="text-sm font-bold text-pg-primary">What do you need help with?</label>
      <textarea id="support-reason" name="reason" required maxLength={1000} rows={3} disabled={sending}
        value={reason} onChange={e => setReason(e.target.value)} placeholder="Describe your issue for our team"
        className="rounded-xl border border-pg-primary/20 px-3 py-2 text-sm" />
      <div className="flex flex-wrap gap-2">
        {token && needsPhone && <label className="w-full text-sm">Phone number (will be saved to your profile)
          <input type="tel" name="phone" required maxLength={20} autoComplete="tel" disabled={sending}
            value={phone} onChange={e => setPhone(e.target.value)} className="w-full rounded-xl border border-pg-primary/20 px-3 py-2" />
        </label>}
        {!token && <input type="email" name="email" autoComplete="email" aria-label="Your email" required maxLength={200} disabled={sending}
          value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" className="min-w-0 flex-1 rounded-xl border border-pg-primary/20 px-3 py-2 text-sm" />}
        <button type="submit" disabled={sending || !reason.trim()} className="rounded-xl bg-pg-primary px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
          {sending ? "Sending…" : "Talk to a human"}
        </button>
      </div>
      <p role="status" className="text-sm text-pg-primary">{ticket}</p>
    </form>
  </main>;
}

