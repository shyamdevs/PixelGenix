"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

const ThemeContext = createContext({ theme: "light", toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);
const KEY = "pg-theme";

/** Keeps <html data-theme> in sync. The admin panel is always light. The first paint is set by the script in layout.jsx. */
export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [ready, setReady] = useState(false); // stops the first render (always "light") from undoing the saved dark theme
  const pathname = usePathname() || "";
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    try { setTheme(localStorage.getItem(KEY) === "dark" ? "dark" : "light"); } catch { /* storage blocked */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    if (theme === "dark" && !isAdmin) root.dataset.theme = "dark"; else delete root.dataset.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" && !isAdmin ? "#071229" : "#ffffff");
  }, [theme, isAdmin, ready]);

  const toggle = useCallback(() => {
    const root = document.documentElement;
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 600);
    setTheme(current => {
      const next = current === "dark" ? "light" : "dark";
      try { localStorage.setItem(KEY, next); } catch { /* storage blocked */ }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
