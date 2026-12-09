"use client";
import { useEffect, useState } from "react";

/** "Local time: 05:35 (GMT+5:30)" for the office. Renders empty on the server to avoid a hydration mismatch. */
export default function LocalTime({ zone = "Asia/Kolkata", label = "GMT+5:30" }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, [zone]);
  return <span className="pgf-time"><i className="pgf-dot" aria-hidden="true" />Local time: <b suppressHydrationWarning>{time || "--:--"}</b> <span style={{ opacity: .6 }}>({label})</span></span>;
}
