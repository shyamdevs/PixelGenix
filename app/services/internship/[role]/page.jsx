import Internship from "../../../../src/components/internship/Internship";
export const metadata = {
  title: "Internship opportunity | PixelGenix IT Solutions",
};
export default async function Page({ params }) {
  const { role } = await params;
  return <Internship roleId={role} />;
}
