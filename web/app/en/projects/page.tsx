import SharedPage from "../../projets/page";
export const metadata = {
  title: "Projects — Le Studio Viral",
  description:
    "Independent technology and creative studio. Ideas, digital experiences and useful products.",
};
export default function EnglishPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <SharedPage {...props} locale="en" />;
}
