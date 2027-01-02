"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "../Navbar";
import SiteFooter from "../SiteFooter";
import CropDialog from "../account/CropDialog";
import SideNav from "./SideNav";
import ProfileLoader from "./ProfileLoader";
import EditProfile from "./EditProfile";
import Security from "./Security";
import MyTemplates from "./MyTemplates";
import MyClasses from "./MyClasses";
import Payments from "./Payments";
import { request } from "../../api";
import { getStudent, setStudent, clearStudent, onStudentChange } from "../../lib/studentAuth";

export default function ProfilePage() {
  const [menu, setMenu] = useState([]);
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const pending = useRef(null); // the upload pill waits here while the photo is being cropped and saved
  const [tab, setTab] = useState("info");
  // logging out from anywhere (mobile menu, another tab) closes this page
  // /profile?tab=payments opens that tab (used by the link in the payment success pop-up)
  useEffect(() => { const t = new URLSearchParams(location.search).get("tab"); if (["classes", "templates", "payments", "packs"].includes(t)) setTab(t); }, []);
  useEffect(() => onStudentChange(() => { if (!getStudent()) window.location.replace("/"); }), []);

  const api = (path, method = "GET", body) => request(`/learn/profile${path}`, { method, token: getStudent()?.token, ...(body ? { body: JSON.stringify(body) } : {}) });
  // keep the navbar (stored login) in step with the saved profile
  const apply = data => {
    const remember = Boolean(localStorage.getItem("student"));
    setStudent({ ...getStudent(), name: data.name, email: data.email, avatar: data.avatar, ...(data.token ? { token: data.token } : {}) }, remember);
    setUser(data);
  };
  const leave = () => { clearStudent(); window.location.assign("/account?next=/profile"); };

  useEffect(() => {
    request("/menu").then(setMenu).catch(() => {});
    if (!getStudent()) return leave();
    api("").then(data => { apply(data); setForm(data); }).catch(e => (e.message === "Please sign in." ? leave() : setError(e.message)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = key => value => setForm(v => ({ ...v, [key]: value }));
  const photo = async body => { setError(""); try { apply(await api("", "PATCH", body)); } catch (e) { setError(e.message); } };
  // Used by the upload pill: choose a photo -> crop it -> save it. The pill animates until this promise settles.
  const pick = (picked, progress) => new Promise((resolve, reject) => { pending.current = { resolve, reject, progress }; setFile(picked); });
  const cancelCrop = () => { setFile(null); pending.current?.reject(Object.assign(new Error("cancelled"), { cancelled: true })); pending.current = null; };
  const saveCrop = async data => {
    setFile(null); setError("");
    const wait = pending.current; pending.current = null;
    wait?.progress(0.6);
    try { apply(await api("", "PATCH", { photo: data })); wait?.resolve(); }
    catch (e) { setError(e.message); wait?.reject(e); }
  };
  const save = async () => { apply(await api("", "PATCH", { name: form.name, phone: form.phone, city: form.city, bio: form.bio, website: form.website, gender: form.gender })); return "Profile saved."; };

  return <>
    <Navbar menu={menu} loading={false} />
    <main className="acc pf">
      {error && <p role="alert" className="acc-err">{error}</p>}
      {!user ? !error && <ProfileLoader /> : <div className="pf-grid">
        <div className="pf-nav-slot"><SideNav user={user} tab={tab} onTab={setTab} onLogout={() => { clearStudent(); window.location.assign("/"); }} /></div>
        <div className="pf-main">
          {tab === "classes" && <MyClasses />}
          {tab === "templates" && <MyTemplates />}
          {tab === "payments" && <Payments user={user} type="classes" />}
          {tab === "packs" && <Payments user={user} type="templates" />}
          {tab === "info" && <>
            <EditProfile user={user} form={form} set={set} onSave={save} onUpload={pick} onAvatar={id => photo({ avatarId: id })} />
          <Security email={user.email} api={api} onEmail={apply} />
          </>}
        </div>
      </div>}
    </main>
    {file && <div className="acc"><CropDialog file={file} onCancel={cancelCrop} onSave={saveCrop} /></div>}
    <SiteFooter menu={menu} />
  </>;
}

