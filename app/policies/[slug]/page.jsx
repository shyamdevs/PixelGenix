import { cache } from "react";
import { notFound } from "next/navigation";
import PolicyText from "../../../src/components/PolicyText";
import SiteFooter from "../../../src/components/SiteFooter";
import { publicData, meta } from "../../../src/lib/siteSeo";
export const dynamic = "force-dynamic";
const load = cache(async (slug) => {
  if (!["privacy", "terms", "refund"].includes(slug)) notFound();
  const row = await publicData("/policies/" + slug);
  if (!row) notFound();
  return row;
});
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const row = await load(slug);
  return meta(
    row.title,
    "Read the PIXELGenix " + row.title + " effective " + row.effective + ".",
    "/policies/" + slug,
  );
}
export default async function Policy({ params }) {
  const { slug } = await params;
  const [row, menu] = await Promise.all([
    load(slug),
    publicData("/menu").catch(() => []),
  ]);
  return (
    <>
      <main className="min-h-screen bg-pg-bg px-4 py-10">
        <div className="mx-auto max-w-4xl">
          <a className="mb-6 inline-block font-bold text-pg-primary" href="/">
            ← Back to PIXELGenix
          </a>
          <div className="rounded-3xl border border-pg-primary/10 bg-white p-6 shadow-sm sm:p-12">
            <PolicyText {...row} />
          </div>
        </div>
      </main>
      <SiteFooter menu={menu || []} />
    </>
  );
}
