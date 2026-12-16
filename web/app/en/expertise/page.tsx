import SharedPage from "../../expertises/page";
export const metadata = {
  title: "Expertise — Le Studio Viral",
  description:
    "Independent technology and creative studio. Ideas, digital experiences and useful products.",
};
export default function EnglishPage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  return <SharedPage locale="en" searchParams={searchParams} />;
}
