import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Website & Conversion Marketing Services | PIXELGenix",
  description: "Conversion audits, landing pages, A/B testing and speed optimisation to turn more visitors into leads.",
  openGraph: {
    title: "Website & Conversion Marketing Services | PIXELGenix",
    description: "Conversion audits, landing pages, A/B testing and speed optimisation to turn more visitors into leads.",
    type: "website",
  },
};

export default function WebsiteAndConversionMarketingServicePage() {
  // Navbar, footer, hero video (admin Design Studio) and the code sections all come from the shared DynamicPageClient.
  return <MarketingPageMotion><DynamicPageClient slug="website-and-conversion-marketing" /></MarketingPageMotion>;
}
