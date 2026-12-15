import SharedPage from "../../confidentialite/page";
export const metadata = {
  title: "Privacy — Le Studio Viral",
  description:
    "Independent technology and creative studio. Ideas, digital experiences and useful products.",
  robots: { index: false, follow: true },
};
export default function EnglishPage() {
  return <SharedPage locale="en" />;
}
