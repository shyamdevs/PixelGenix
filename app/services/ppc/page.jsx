import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Paid Advertising (PPC) Services | PIXELGenix",
  description: "Performance marketing and paid advertising services across Google, Meta, LinkedIn, YouTube and programmatic channels, with structured measurement and ROAS-focused optimisation.",
  openGraph: {
    title: "Paid Advertising (PPC) Services | PIXELGenix",
    description: "Build measurable paid acquisition campaigns with PIXELGenix performance marketing services.",
    type: "website",
  },
};

export default function PPCServicePage() {
  return <MarketingPageMotion><DynamicPageClient slug="ppc" /></MarketingPageMotion>;
}