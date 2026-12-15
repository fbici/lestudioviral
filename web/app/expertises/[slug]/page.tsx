import { LocaleAlternate } from "../../../lib/i18n/alternate";
import type { Locale } from "../../../lib/i18n";
import { ExpertiseDetail } from "../../../components/expertise-detail";
import { notFound } from "next/navigation";
import { getExpertise } from "../../../features/offers/repository";
type Props = {
  params: Promise<{
    slug: string;
  }>;
  locale?: Locale;
};
export async function generateMetadata({ params, locale = "fr" }: Props) {
  const { slug } = await params;
  const item = await getExpertise(slug, locale);
  return item
    ? {
        title: item.seoTitle || `${item.title} — Le Studio Viral`,
        description: item.seoDescription || item.description || undefined,
      }
    : {
        title:
          locale === "en"
            ? "Expertise not found — Le Studio Viral"
            : "Expertise introuvable — Le Studio Viral",
      };
}
export default async function ExpertiseDetailPage({
  params,
  locale = "fr",
}: Props) {
  const { slug } = await params;
  const item = await getExpertise(slug, locale);
  if (!item) notFound();
  return (
    <>
      <LocaleAlternate kind="expertise" id={item.id} locale={locale} />
      <ExpertiseDetail item={item} locale={locale} />
    </>
  );
}
