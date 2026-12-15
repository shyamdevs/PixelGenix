import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Lead Generation Services | PIXELGenix",
  description: "Landing pages, paid lead campaigns, nurturing and CRM integration for a steady flow of qualified leads.",
  openGraph: {
    title: "Lead Generation Services | PIXELGenix",
    description: "Landing pages, paid lead campaigns, nurturing and CRM integration for a steady flow of qualified leads.",
    type: "website",
  },
};

export default function LeadGenerationServicePage() {
  // Navbar, footer, hero video (admin Design Studio) and the code sections all come from the shared DynamicPageClient.
  return <MarketingPageMotion><DynamicPageClient slug="lead-generation" /></MarketingPageMotion>;
}
