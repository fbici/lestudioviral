import { notFound } from "next/navigation";
import Link from "next/link";
import { getCreative } from "../../../../features/creative/repository";
import { CreativeCards } from "../../../../components/creative-cards";
import { LocaleAlternate } from "../../../../lib/i18n/alternate";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getCreative(slug, "en");
  return {
    title: item ? `${item.title} — Studio` : "Studio",
    description: item?.excerpt || undefined,
  };
}
export default async function CreativeDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getCreative(slug, "en");
  if (!item) notFound();
  return (
    <main className="studio-detail-page">
      <LocaleAlternate kind="creative" id={item.id} locale="en" />
      <Link className="lux-button lux-button--outline" href="/en/studio">
        ← Back to Studio
      </Link>
      <CreativeCards items={[item]} locale="en" detail />
    </main>
  );
}
