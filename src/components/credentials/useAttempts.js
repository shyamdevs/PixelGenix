"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { request } from "../../api";
const name = "pgInternDevice";
function stored() {
  const cookie = document.cookie
    .split("; ")
    .find((c) => c.startsWith(name + "="))
    ?.slice(name.length + 1);
  if (cookie) return cookie;
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}
function persist(value) {
  try {
    localStorage.setItem(name, value);
  } catch {}
  try {
    document.cookie =
      name +
      "=" +
      value +
      "; Path=/; Max-Age=31536000; SameSite=Lax" +
      (location.protocol === "https:" ? "; Secure" : "");
  } catch {}
}
let pending;
function check() {
  if (!pending)
    pending = request("/intern-credentials/status", {
      method: "POST",
      body: JSON.stringify({ device: stored() }),
    })
      .then((data) => {
        if (!data.device) throw Error("Update the verification server.");
        persist(data.device);
        if (stored() !== data.device)
          throw Error("Enable site storage to verify your certificate.");
        return data;
      })
      .finally(() => {
        pending = null;
      });
  return pending;
}
export function useAttempts() {
  const [device, set] = useState(""),
    [info, update] = useState(null),
    [error, fail] = useState(""),
    [seconds, tick] = useState(0);
  const generation = useRef(0);
  const apply = useCallback((data) => {
    generation.current++;
    update(data);
    tick(data.retryAfter || 0);
    if (data.device) set(data.device);
    fail("");
  }, []);
  const refresh = useCallback(async () => {
    const n = ++generation.current;
    try {
      const data = await check();
      if (n === generation.current) apply(data);
    } catch (e) {
      if (n === generation.current) {
        set("");
        fail(e.message);
      }
    }
  }, [apply]);
  useEffect(() => {
    refresh();
    const sync = (e) => {
      if (e.key === name + "-change" || e.key === name) refresh();
    };
    window.addEventListener("storage", sync);
    window.addEventListener("focus", refresh);
    return () => {
      generation.current++;
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);
  useEffect(() => {
    if (!info?.retryAfter) return;
    const end = Date.now() + info.retryAfter * 1000;
    const timer = setInterval(() => {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left <= 0) {
        clearInterval(timer);
        set("");
        refresh();
      } else tick(left);
    }, 1000);
    return () => clearInterval(timer);
  }, [info, refresh]);
  function result(data) {
    if (data?.code === "DEVICE_MISSING") {
      refresh();
      return;
    }
    if (typeof data?.remaining !== "number") return;
    apply(data);
    try {
      localStorage.setItem(name + "-change", String(Date.now()));
    } catch {}
  }
  const timer = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
  return { device, locked: seconds > 0, timer, info, result, refresh, error };
}
