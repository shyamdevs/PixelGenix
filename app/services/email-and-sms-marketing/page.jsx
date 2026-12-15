import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Email & SMS Marketing Services | PIXELGenix",
  description: "Email campaigns, automation flows and SMS broadcasts that bring customers back, with consent and compliance built in.",
  openGraph: {
    title: "Email & SMS Marketing Services | PIXELGenix",
    description: "Email campaigns, automation flows and SMS broadcasts that bring customers back, with consent and compliance built in.",
    type: "website",
  },
};

export default function EmailAndSmsMarketingServicePage() {
  // Navbar, footer, hero video (admin Design Studio) and the code sections all come from the shared DynamicPageClient.
  return <MarketingPageMotion><DynamicPageClient slug="email-and-sms-marketing" /></MarketingPageMotion>;
}
