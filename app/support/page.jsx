"use client";
import { useEffect, useState } from "react";
import AIChat from "@/components/kokonutui/ai-chat";
import { request } from "../../src/api";

const say = (role, text) => ({ id: `${Date.now()}-${Math.random()}`, role, text });

export default function SupportPage() {
  const [messages, setMessages] = useState([{ id: "hello", role: "assistant", text: "Hi! Ask me about our services and courses." }]);
  const [status, setStatus] = useState("ready");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => { if (window.location.search.includes("recover")) setNote("Your recovery request was sent to the admin. You can log in after the account is recovered."); }, []);

  const ask = async list => {
    setMessages(list); setStatus("submitted");
    try {
      const data = await request("/assistant/chat", { method: "POST", body: JSON.stringify({ messages: list }) });
      setMessages([...list, say("assistant", data.text)]); setStatus("ready");
    } catch (e) { setNote(e.message); setStatus("error"); }
  };
  const human = async () => {
    try {
      const data = await request("/assistant/handoff", { method: "POST", body: JSON.stringify({ email, messages }) });
      setNote(`Your token is ${data.token}. Our team will contact you at ${email}.`);
    } catch (e) { setNote(e.message); }
  };

  return <main className="mx-auto flex max-w-xl flex-col gap-3 px-4 py-8">
    <a href="/" className="text-sm font-bold text-pg-secondary-ink">Back to website</a>
    <h1 className="text-2xl font-extrabold text-pg-primary">PIXELGenix customer care</h1>
    {note && <p role="status" className="rounded-xl bg-pg-bg p-3 text-sm text-pg-primary">{note}</p>}
    <AIChat messages={messages} status={status} className="h-[60vh]" placeholder="Ask about services or courses"
      onSend={text => status !== "submitted" && ask([...messages, say("user", text)])}
      onRetry={id => ask(messages.filter(m => m.id !== id))} />
    <div className="flex flex-wrap gap-2">
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" className="min-w-0 flex-1 rounded-xl border border-pg-primary/20 px-3 py-2 text-sm" />
      <button onClick={human} className="rounded-xl bg-pg-primary px-4 py-2 text-sm font-bold text-white">Talk to a human</button>
    </div>
  </main>;
}
