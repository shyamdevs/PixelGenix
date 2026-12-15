import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Analytics & Marketing Strategy Services | PIXELGenix",
  description: "GA4 and tracking setup, dashboards, attribution and a clear quarterly marketing roadmap.",
  openGraph: {
    title: "Analytics & Marketing Strategy Services | PIXELGenix",
    description: "GA4 and tracking setup, dashboards, attribution and a clear quarterly marketing roadmap.",
    type: "website",
  },
};

export default function AnalyticsAndMarketingStrategyServicePage() {
  // Navbar, footer, hero video (admin Design Studio) and the code sections all come from the shared DynamicPageClient.
  return <MarketingPageMotion><DynamicPageClient slug="analytics-and-marketing-strategy" /></MarketingPageMotion>;
}
