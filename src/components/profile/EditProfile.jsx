"use client";
import { useState } from "react";
import { Avatar, AVATAR_IDS, ProfileImage } from "../Avatar";
import { Field, Section } from "./ProfileForms";
import UploadPill from "../admin/UploadPill";

export default function EditProfile({ user, form, set, onSave, onUpload, onAvatar }) {
  const [choose, setChoose] = useState(false);
  return <>
    <div className="pf-card pf-head">
      <ProfileImage student={user} size={56} />
      <div><b>{user.name}</b><p>{user.email}</p></div>
      <button type="button" className="acc-btn" aria-expanded={choose} onClick={() => setChoose(v => !v)}>Change photo</button>
      {choose && <>
        <div className="pf-upload"><UploadPill accept="image/jpeg,image/png,image/webp" idleText="Drop photo to upload" overText="Release to upload" onUpload={onUpload} /></div>
        <div className="pf-avatars">
          {AVATAR_IDS.map(id => <button type="button" className="pf-av" key={id} aria-label={`Use avatar ${id.slice(1)}`} onClick={() => onAvatar(id)}><Avatar id={id} size={36} /></button>)}
        </div>
      </>}
    </div>
    <Section title="Edit profile" button="Submit" onSubmit={onSave}>
      <Field label="Full name" maxLength={60} value={form.name || ""} onChange={set("name")} />
      <Field label="Website" type="url" maxLength={120} value={form.website || ""} onChange={set("website")} />
      <Field label={`Bio · ${(form.bio || "").length} / 150`} area rows={3} maxLength={150} value={form.bio || ""} onChange={set("bio")} />
      <label className="acc-field"><span>Gender</span><select value={form.gender || ""} onChange={e => set("gender")(e.target.value)}>
        {["", "Male", "Female", "Other"].map(g => <option key={g} value={g}>{g || "Prefer not to say"}</option>)}</select></label>
      <Field label="Phone" type="tel" maxLength={20} value={form.phone || ""} onChange={set("phone")} />
      <Field label="City" maxLength={60} value={form.city || ""} onChange={set("city")} />
    </Section>
  </>;
}
