import { ExpertiseDetail } from "../../../components/expertise-detail";
import { notFound } from "next/navigation";
import { getExpertise } from "../../../features/offers/repository";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getExpertise(slug, "fr");
  return item
    ? {
        title: item.seoTitle || `${item.title} — Le Studio Viral`,
        description: item.seoDescription || item.description || undefined,
      }
    : { title: "Expertise introuvable — Le Studio Viral" };
}

export default async function ExpertiseDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getExpertise(slug, "fr");
  if (!item) notFound();
  return <ExpertiseDetail item={item} />;
}
