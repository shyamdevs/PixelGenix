"use client";
import { useEffect, useState } from "react";
import { Check, Download, Loader2 } from "lucide-react";
import { getStudent, onStudentChange } from "../../../lib/studentAuth";
import { listVideos, saveVideo } from "../../../lib/offlineVideos";
import "./saveButton.css";

export default function SaveButton({ id }) {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  useEffect(() => {
    // "Saved" belongs to the signed-in account only, so check again when the account changes
    const check = () => listVideos().then(list => setState(list.some(v => v.key.endsWith(`:${id}`)) ? "saved" : "idle")).catch(() => setState("idle"));
    check();
    return onStudentChange(check);
  }, [id]);
  const save = async () => {
    if (!getStudent()) return window.location.assign("/account");
    setState("busy"); setError("");
    try { await saveVideo(id); setState("saved"); }
    catch (e) { setState("idle"); setError(e.message); }
  };
  const [Icon, label] = { idle: [Download, "Download"], busy: [Loader2, "Saving"], saved: [Check, "Saved"] }[state];
  return <>
    <button type="button" className="cl-btn" onClick={save} disabled={state !== "idle"}><Icon size={14} className={state === "busy" ? "sv-spin" : ""} />{label}</button>
    {error && <small role="alert" className="sv-err">{error}</small>}
  </>;
}
