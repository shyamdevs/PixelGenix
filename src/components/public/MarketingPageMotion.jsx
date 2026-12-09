"use client";

/** Float + hover polish for the marketing pages. Scroll reveals now come from the site-wide ScrollChoreo. */
export default function MarketingPageMotion({ children }) {
  return (
    <div className="pg-marketing-motion">
      <style>{`
        @keyframes pgSeoFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        .pg-marketing-motion .seo-float-card { animation: pgSeoFloat 7s ease-in-out infinite; }
        .pg-marketing-motion section article, .pg-marketing-motion section [data-motion-card] { transition: transform 300ms ease, box-shadow 300ms ease; }
        .pg-marketing-motion section article:hover, .pg-marketing-motion section [data-motion-card]:hover { transform: translateY(-4px); }
        @media (prefers-reduced-motion: reduce) { .pg-marketing-motion .seo-float-card, .pg-marketing-motion section article, .pg-marketing-motion section [data-motion-card] { transform: none !important; transition: none !important; } }
      `}</style>
      {children}
    </div>
  );
}
