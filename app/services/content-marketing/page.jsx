import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
import MarketingPageMotion from "../../../src/components/public/MarketingPageMotion";

export const metadata = {
  title: "Content Marketing Services | PIXELGenix",
  description: "Content strategy, blog and website copy, video and distribution that turn attention into qualified enquiries.",
  openGraph: {
    title: "Content Marketing Services | PIXELGenix",
    description: "Content strategy, blog and website copy, video and distribution that turn attention into qualified enquiries.",
    type: "website",
  },
};

export default function ContentMarketingServicePage() {
  // Navbar, footer, hero video (admin Design Studio) and the code sections all come from the shared DynamicPageClient.
  return <MarketingPageMotion><DynamicPageClient slug="content-marketing" /></MarketingPageMotion>;
}
