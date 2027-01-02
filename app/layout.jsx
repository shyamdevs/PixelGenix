import {meta} from "../src/lib/siteSeo";
import "./globals.css";
import "./tokens.css";
import "./animations.css";
import "./design.css";
import "./scrollfx.css";
import "./theme.css";
import "lenis/dist/lenis.css";
import ClickSound from "../src/components/ClickSound";
import SessionGuard from "../src/components/SessionGuard";
import ThemeProvider from "../src/components/theme/ThemeProvider";
import SmoothScroll from "../src/components/motion/SmoothScroll";
import ScrollChoreo from "../src/components/motion/ScrollChoreo";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata = {
  ...meta("Web development, apps and digital marketing","Explore custom websites, mobile apps, software development, digital marketing and IT courses from PIXELGenix IT Solutions in Jaipur.","/"),
  alternates: undefined,
  icons: { icon: "/pixelgenix-mark.png" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

// Runs before the first paint so a saved dark theme never flashes white. "js" lets the scroll animations start hidden.
const earlyTheme = `try{var d=document.documentElement;d.classList.add("js");if(localStorage.getItem("pg-theme")==="dark"&&location.pathname.indexOf("/admin")!==0)d.dataset.theme="dark"}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <head><script dangerouslySetInnerHTML={{ __html: earlyTheme }} /></head>
      {/* <body><SmoothScroll /><ScrollChoreo /><ThemeProvider>{children}</ThemeProvider></body> */}
      <body suppressHydrationWarning><ClickSound /><SmoothScroll /><ScrollChoreo /><ThemeProvider>{children}<SessionGuard /></ThemeProvider></body>
    </html>
  );
}