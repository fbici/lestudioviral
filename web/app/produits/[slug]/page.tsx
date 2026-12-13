import { notFound } from "next/navigation";
import { getProduct } from "../../../features/offers/repository";
import { ProductDetail } from "../../../components/product-detail";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getProduct(slug, "fr");
  return item
    ? {
        title: `${item.title} — Le Studio Viral`,
        description: item.excerpt || item.description || undefined,
      }
    : { title: "Produit introuvable" };
}
export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getProduct(slug, "fr");
  if (!item) notFound();
  return <ProductDetail product={item} />;
}
