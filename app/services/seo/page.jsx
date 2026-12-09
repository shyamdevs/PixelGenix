import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Enterprise Search Engine Optimization (SEO) Services | PIXELGenix",
  description:
    "Enterprise SEO services by PIXELGenix. Improve technical SEO, search visibility, keyword rankings, organic traffic and qualified business enquiries.",
  openGraph: {
    title: "Enterprise Search Engine Optimization (SEO) Services | PIXELGenix",
    description:
      "Engineering-led SEO strategies designed to improve search visibility, attract qualified visitors and grow your business.",
    type: "website",
  },
};

export default function SEOServicePage() {
  // The shared page client supplies the site's existing Navbar and Footer.
  // The SEO page component itself contains only the page sections, not its own chrome.
  return <MarketingPageMotion><DynamicPageClient slug="seo" /></MarketingPageMotion>;
}
