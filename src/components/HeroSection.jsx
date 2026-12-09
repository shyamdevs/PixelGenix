
"use client";

import { useEffect, useRef } from "react";


export default function HeroSection() {
  const videoRef = useRef(null);

  useEffect(() => {
    const preference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const syncPlayback = () => {
      const video = videoRef.current;
      if (!video) return;

      if (preference.matches) video.pause();
      else video.play().catch(() => {});
    };

    syncPlayback();
    preference.addEventListener?.("change", syncPlayback);

    return () => {
      preference.removeEventListener?.("change", syncPlayback);
    };
  }, []);

  return (
    <>
    <section data-nav-hero className="w-full overflow-hidden bg-black lg:h-[min(593px,calc(100svh-100px))]">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="block h-auto w-full object-contain lg:h-full lg:object-contain motion-reduce:hidden"
      >
        <source src="/herovideo.mp4" type="video/mp4" />
      </video>
    </section>
    
    </>
  );
}
