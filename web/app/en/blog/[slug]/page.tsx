import { notFound } from "next/navigation";
import { getBlogPost } from "../../../../features/content/repository";
import { ArticleDetail } from "../../../../components/article-detail";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getBlogPost(slug, "en");
  return item
    ? {
        title: item.seoTitle || `${item.title} — Journal`,
        description: item.seoDescription || item.excerpt || undefined,
      }
    : { title: "Article not found" };
}
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const item = await getBlogPost(slug, "en");
  if (!item) notFound();
  return <ArticleDetail post={item} locale="en" />;
}
