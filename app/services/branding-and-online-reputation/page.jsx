import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Branding & Online Reputation Services | PIXELGenix",
  description: "Brand strategy, visual identity and review and reputation management to build trust online.",
  openGraph: {
    title: "Branding & Online Reputation Services | PIXELGenix",
    description: "Brand strategy, visual identity and review and reputation management to build trust online.",
    type: "website",
  },
};

export default function BrandingAndOnlineReputationServicePage() {
  // Navbar, footer, hero video (admin Design Studio) and the code sections all come from the shared DynamicPageClient.
  return <MarketingPageMotion><DynamicPageClient slug="branding-and-online-reputation" /></MarketingPageMotion>;
}
