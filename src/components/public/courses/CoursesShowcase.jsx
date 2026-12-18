"use client";
import { useEffect, useState } from "react";
import { request } from "../../../api";
import { getLearn } from "../../../lib/learnCache";
import Player from "./Player";
import ClassesSection from "./ClassesSection";
import CourseCard from "./CourseCard";
import CourseDetail from "./CourseDetail";
import PageRevealSheet from "../PageRevealSheet";
import SignIn from "./SignIn";
import PurchaseBill from "./PurchaseBill";
import { getStudent, setStudent, clearStudent, onStudentChange } from "../../../lib/studentAuth";

const loadRazorpay = () => window.Razorpay ? Promise.resolve() : new Promise((resolve, reject) => {
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = resolve; s.onerror = reject;
  document.body.appendChild(s);
});
export default function CoursesShowcase() {
  const [courses, setCourses] = useState([]);
  const [videos, setVideos] = useState([]);
  const [menus, setMenus] = useState([]);
  const [user, setUser] = useState(null);
  const [mine, setMine] = useState({});
  const [ticket, setTicket] = useState("");
  const [note, setNote] = useState("");
  const [openId, setOpenId] = useState("");
  const [askLogin, setAskLogin] = useState(false);
  const [bill, setBill] = useState(null);
  const loadMine = token => request("/learn/my", { token }).then(list => setMine(Object.fromEntries(list.map(p => [p.video, p.expiresAt]))));
  const start = next => { setUser(next); setNote(""); loadMine(next.token).catch(() => { setUser(null); clearStudent(); }); };
  const login = next => { setStudent(next); start(next); };
  useEffect(() => {
    // these three were already started by the page (see DynamicPageClient), so they usually arrive together and instantly
    getLearn("/learn/courses").then(setCourses).catch(e => setNote(e.message));
    getLearn("/learn/class-menus").then(setMenus).catch(e => setNote(e.message));
    getLearn("/learn/videos").then(setVideos).catch(e => setNote(e.message));
    const saved = getStudent();
    if (saved) start(saved);
    // the navbar profile menu can log out (or in) while this page is open
    return onStudentChange(() => { const now = getStudent(); setUser(now); if (!now) setMine({}); });
  }, []);
  const post = (path, body) => request(path, { method: "POST", token: user?.token, body: body && JSON.stringify(body) });
  const fail = e => setNote(e.message);
  const watch = id => post(`/learn/play/${id}`).then(r => setTicket(r.ticket)).catch(fail);
  const buy = async video => {
    if (!user) return setAskLogin(true);
    try {
      const order = await post(`/learn/order/${video._id}`);
      await loadRazorpay();
      new window.Razorpay({ ...order, name: "PIXELGenix", description: video.title,
        handler: result => post("/learn/verify", result).then(r => { loadMine(user.token); if (r?.payment) setBill(r.payment); }).catch(fail) }).open();
    } catch (e) { fail(e); }
  };
  const opened = courses.find(c => c._id === openId);
  return <div className="mx-auto max-w-6xl px-5 py-14">
    <h1 className="mb-10 text-4xl font-extrabold text-pg-primary">Courses</h1>
    {askLogin && !user && <div className="fixed inset-0 z-[145] grid place-content-center bg-black/60 p-4">
      <p className="mb-3 text-center text-white">Sign in to buy this class</p>
      <SignIn onDone={next => { login(next); setAskLogin(false); }} />
      <button onClick={() => setAskLogin(false)} className="text-sm text-white underline">Cancel</button>
    </div>}
    {note && <p role="status" className="mb-6 text-center text-sm text-red-600">{note}</p>}
    {[["it", "IT"], ["non-it", "Non-IT"]].map(([key, label]) => {
      const list = courses.filter(c => c.category === key).sort((a, b) => (a._id < b._id ? 1 : -1)).slice(0, 4); // newest 4 only; the full list is on the IT / Non-IT courses pages
      return <section key={key} className="mb-12"><h2 className="mb-6 text-3xl font-extrabold text-pg-primary">{label} courses</h2>
        {!list.length ? <p className="text-sm text-pg-muted">Coming soon.</p> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{list.map(c => <CourseCard key={c._id} course={c} onOpen={() => setOpenId(c._id)} />)}</div>}
      </section>;
    })}
    <ClassesSection menus={menus} videos={videos} mine={mine} onWatch={watch} onBuy={buy} />
    {opened && <PageRevealSheet key={opened._id} label={opened.name} onClose={() => setOpenId("")}>
      {({ close }) => <CourseDetail course={opened} onClose={close} />}
    </PageRevealSheet>}
    {bill && <PurchaseBill payment={bill} user={user} onClose={() => setBill(null)} />}
    {ticket && <Player ticket={ticket} email={user?.email} onClose={() => setTicket("")} />}
  </div>;
}
