import SharedPage from "../../studio/page";
export const metadata = {
  title: "Creative studio — Le Studio Viral",
  description:
    "Independent technology and creative studio. Ideas, digital experiences and useful products.",
};
export default function EnglishPage(props: {
  searchParams: Promise<{ type?: string }>;
}) {
  return <SharedPage {...props} locale="en" />;
}
