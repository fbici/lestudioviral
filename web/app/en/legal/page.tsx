import SharedPage from "../../mentions-legales/page";
export const metadata = {
  title: "Legal notice — Le Studio Viral",
  description:
    "Independent technology and creative studio. Ideas, digital experiences and useful products.",
  robots: { index: false, follow: true },
};
export default function EnglishPage() {
  return <SharedPage locale="en" />;
}
