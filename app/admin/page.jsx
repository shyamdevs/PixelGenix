"use client";
import { useEffect, useState } from "react";
import AdminDashboard from "../../src/components/admin/AdminDashboard";
import { RecoverySheet } from "../../src/components/admin/AdminSecurity";
import { post } from "../../src/components/admin/adminAccess";
import AdminLogin from "../../src/components/admin/AdminLogin";
import { request } from "../../src/api";

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [codes, saveCodes] = useState(null);
  const [notice, say] = useState("");
  useEffect(() => {
    try {
      sessionStorage.removeItem("pg_admin_token");
    } catch {}
  }, []);
  useEffect(() => {
    if (!session) return;
    const expire = () => {
      setSession(null);
      say("Your session has ended. Please sign in again.");
    };
    const check = (e) => {
      if (e.detail === session.token) expire();
    };
    const timer = setTimeout(expire, Math.max(0, session.expires - Date.now()));
    const leave = () => setSession(null);
    window.addEventListener("pg-session-check", check);
    window.addEventListener("pagehide", leave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pg-session-check", check);
      window.removeEventListener("pagehide", leave);
    };
  }, [session]);
  useEffect(() => {
    if (!session && !codes) return;
    let activity = Date.now(),
      synced = activity,
      hidden = document.hidden ? activity : 0,
      checking = false,
      closed = false,
      lastCheck = 0;
    function timedOut() {
      if (closed) return true;
      const now = Date.now();
      if (now - activity < 15 * 60000 && (!hidden || now - hidden < 10 * 60000))
        return false;
      closed = true;
      if (session)
        request("/auth/logout", { method: "POST", token: session.token }).catch(
          () => {},
        );
      setSession(null);
      saveCodes(null);
      say("Signed out for inactivity. Please sign in again.");
      return true;
    }
    function touch(e) {
      if (e.isTrusted && !document.hidden && !timedOut()) activity = Date.now();
    }
    async function check(force = false) {
      if (
        timedOut() ||
        !session ||
        document.hidden ||
        checking ||
        (!force && Date.now() - lastCheck < 30000)
      )
        return;
      checking = true;
      lastCheck = Date.now();
      const stamp = activity,
        active = stamp > synced;
      try {
        await post("presence", { active }, session.token);
        synced = stamp;
      } catch (err) {
        if (!closed && err.data?.message === "Session revoked.")
          setSession(null);
      } finally {
        checking = false;
      }
    }
    function visibility() {
      if (timedOut()) return;
      hidden = document.hidden ? Date.now() : 0;
      if (!hidden) check(true);
    }
    const events = [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "pointermove",
    ];
    events.forEach((name) =>
      window.addEventListener(name, touch, { passive: true }),
    );
    const task = setInterval(() => check(), 3000);
    document.addEventListener("visibilitychange", visibility);
    const clearCodes = () => saveCodes(null);
    window.addEventListener("pagehide", clearCodes);
    return () => {
      closed = true;
      clearInterval(task);
      events.forEach((name) => window.removeEventListener(name, touch));
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", clearCodes);
    };
  }, [session, codes]);
  function login(data) {
    if (!data.token || !Number.isFinite(Date.parse(data.expiresAt)))
      throw Error("Update the admin API before signing in.");
    say("");
    setSession({ token: data.token, expires: Date.parse(data.expiresAt) });
  }
  async function logout() {
    const token = session.token;
    setSession(null);
    try {
      await request("/auth/logout", { method: "POST", token });
    } catch {
      say(
        "Signed out locally. The server could not confirm session revocation.",
      );
    }
  }
  if (codes)
    return (
      <main className="pg-access">
        <RecoverySheet codes={codes} onLogout={() => saveCodes(null)} />
      </main>
    );
  if (session)
    return (
      <AdminDashboard
        onCodes={(list) => {
          setSession(null);
          saveCodes(list);
        }}
        token={session.token}
        onLogout={logout}
      />
    );
  return (
    <>
      {notice && (
        <p role="status" className="bg-pg-bg p-3 text-center text-pg-ink">
          {notice}
        </p>
      )}
      <AdminLogin onLogin={login} />
    </>
  );
}

