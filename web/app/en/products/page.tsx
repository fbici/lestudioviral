import SharedPage from "../../produits/page";
export const metadata = {
  title: "Products — Le Studio Viral",
  description:
    "Independent technology and creative studio. Ideas, digital experiences and useful products.",
};
export default function EnglishPage(props: {
  searchParams: Promise<{ boutique?: string }>;
}) {
  return <SharedPage {...props} locale="en" />;
}
