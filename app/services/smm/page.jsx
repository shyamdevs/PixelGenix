import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Social Media Marketing Services | PIXELGenix",
  description:
    "Build brand authority, reach your audience and turn social engagement into qualified leads with PIXELGenix social media marketing services.",
  openGraph: {
    title: "Social Media Marketing Services | PIXELGenix",
    description:
      "Full-funnel social media strategy, creative production, community management and performance analytics by PIXELGenix.",
    type: "website",
  },
};

export default function SMMServicePage() {
  // Navbar and footer come from the shared DynamicPageClient layout.
  return <MarketingPageMotion><DynamicPageClient slug="smm" /></MarketingPageMotion>;
}