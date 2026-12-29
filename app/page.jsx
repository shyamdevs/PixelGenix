"use client";

import { useEffect, useState } from "react";
import HomeSections from "../src/components/home/Home";
import HeroSection from "../src/components/HeroSection";
import Navbar from "../src/components/Navbar";
import SiteFooter from "../src/components/SiteFooter";
import { request } from "../src/api";

const fallbackMenu = [
  {
    id: "digital-market",
    label: "Digital Market",
    type: "dropdown",
    items: [
      { id: "seo", label: "SEO", href: "#seo" },
      { id: "smm", label: "SMM", href: "#smm" },
      { id: "smo", label: "SMO", href: "#smo" },
      { id: "meta-ads", label: "Meta Ads", href: "#meta-ads" },
    ],
  },
  {
    id: "website",
    label: "Website",
    type: "dropdown",
    items: [
      { id: "web-design", label: "Web Design", href: "#web-design" },
      {
        id: "web-development",
        label: "Web Development",
        href: "#web-development",
      },
    ],
  },
  {
    id: "app-development",
    label: "App Development",
    type: "dropdown",
    items: [
      { id: "android-apps", label: "Android Apps", href: "#android-apps" },
      { id: "ios-apps", label: "iOS Apps", href: "#ios-apps" },
    ],
  },
  {
    id: "software",
    label: "Software",
    type: "dropdown",
    items: [
      {
        id: "custom-software",
        label: "Custom Software",
        href: "#custom-software",
      },
      { id: "crm", label: "CRM Solutions", href: "#crm" },
    ],
  },
  {
    id: "courses",
    label: "Courses",
    type: "link",
    href: "#courses",
    items: [],
  },
  {
    id: "student-form",
    label: "Student Form",
    type: "link",
    href: "#student-form",
    items: [],
  },
];

export default function HomePage() {
  const [menu, setMenu] = useState(fallbackMenu);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    request("/menu")
      .then((data) => {
        if (active) setMenu(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <>
      <Navbar menu={menu} loading={loading} />
      <main>
        <HeroSection />
      <HomeSections menu={menu} />
      
      </main>
      <SiteFooter menu={menu} />
    </>
  );
}