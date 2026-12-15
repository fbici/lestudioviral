import SharedPage, {
  generateMetadata as sharedMetadata,
} from "../../../expertises/[slug]/page";
type Props = { params: Promise<{ slug: string }> };
export const generateMetadata = (props: Props) =>
  sharedMetadata({ ...props, locale: "en" });
export default function EnglishDetail(props: Props) {
  return <SharedPage {...props} locale="en" />;
}
