"use client";
import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import SupportChat from "./SupportChat";
import { request } from "../api";
import { getStudent, clearStudent } from "../lib/studentAuth";
import { showDeletedAlert, showBlockedAlert, showRecoveredAlert, WATCH_KEY } from "../lib/accountAlerts";

const NOTICE = "pg-account-notice"; // kept in sessionStorage so the notice survives a page reload

export default function SessionGuard() {
  const path = usePathname() || "/";
  const admin = path.startsWith("/admin");
  const showing = useRef(false);

  const notice = useCallback(async data => {
    if (showing.current) return;
    showing.current = true;
    try {
      if (data.state === "blocked") await showBlockedAlert();
      else {
        const choice = await showDeletedAlert({
          reason: data.reason,
          recover: () => request("/learn/auth/recover-request", { method: "POST", body: JSON.stringify({ recoverToken: data.recoverToken }) }),
        });
        if (choice === "new") window.location.assign("/account?mode=signup");
      }
    } finally { showing.current = false; sessionStorage.removeItem(NOTICE); }
  }, []);

  // A notice saved just before a reload (other pages reload when the login is cleared) is shown here.
  useEffect(() => {
    if (admin) return;
    try { const saved = sessionStorage.getItem(NOTICE); if (saved) notice(JSON.parse(saved)); } catch { /* ignore */ }
  }, [admin, notice]);

  useEffect(() => {
    if (admin) return;
    let busy = false;
    // tokenFromRequest: a request just got 401 with this token, so find out whether the admin deleted or blocked the account.
    const check = async tokenFromRequest => {
      const token = tokenFromRequest || getStudent()?.token;
      if (!token || busy) return;
      busy = true;
      try {
        const data = await request("/learn/auth/status", { token });
        if (data.state === "active" || (tokenFromRequest && data.state === "gone")) return; // gone + request token: not a student token (e.g. admin), leave the login alone
        if (data.state !== "gone") sessionStorage.setItem(NOTICE, JSON.stringify(data));
        clearStudent();
        if (data.state !== "gone") notice(data);
      } catch { /* offline: try again later */ }
      finally { busy = false; }
    };
    const onRequest = e => check(typeof e.detail === "string" ? e.detail : undefined);
    const onFocus = () => check();
    check();
    const timer = setInterval(check, 10000);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pg-session-check", onRequest);
    return () => { clearInterval(timer); window.removeEventListener("focus", onFocus); window.removeEventListener("pg-session-check", onRequest); };
  }, [admin, notice]);

  // After "Recover account" the admin may recover it later: tell the user as soon as that happens.
  useEffect(() => {
    if (admin) return;
    let busy = false;
    const watch = async () => {
      let token = null;
      try { token = localStorage.getItem(WATCH_KEY); } catch { /* ignore */ }
      if (!token || busy || showing.current) return;
      busy = true;
      try {
        const data = await request("/learn/auth/recovery-status", { token });
        if (data.state === "pending") return;
        localStorage.removeItem(WATCH_KEY); // recovered (or the request expired): stop watching
        if (data.state === "recovered") {
          showing.current = true;
          try { if (await showRecoveredAlert() && !window.location.pathname.startsWith("/account")) window.location.assign("/account"); }
          finally { showing.current = false; }
        }
      } catch { /* offline: try again later */ }
      finally { busy = false; }
    };
    watch();
    const timer = setInterval(watch, 10000);
    window.addEventListener("focus", watch);
    return () => { clearInterval(timer); window.removeEventListener("focus", watch); };
  }, [admin]);

  if (admin) return null;
  return <SupportChat />;
}
