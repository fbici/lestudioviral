import { LocaleAlternate } from "../../../lib/i18n/alternate";
import { notFound } from "next/navigation";
import {
  getCatalogItem,
  listCatalog,
} from "../../../features/catalog/repository";
import { ProjectCase } from "../../../components/project-case";
type Props = {
  params: Promise<{
    slug: string;
  }>;
};
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getCatalogItem(slug, "fr", true);
  return item && ["project", "experiment"].includes(item.item_type)
    ? {
        title:
          item.translation.seo_title ||
          `${item.translation.title} — Le Studio Viral`,
        description:
          item.translation.seo_description ||
          item.translation.excerpt ||
          undefined,
      }
    : {
        title: "Projet introuvable",
      };
}
export default async function ProjectDetail({ params }: Props) {
  const { slug } = await params;
  const item = await getCatalogItem(slug, "fr", true);
  if (!item || !["project", "experiment"].includes(item.item_type)) notFound();
  const related = await listCatalog({
    locale: "fr",
    type: item.item_type,
    pageSize: 4,
  });
  return (
    <>
      <LocaleAlternate kind="project" id={item.id} locale="fr" />
      <ProjectCase
        item={item}
        related={related.items
          .filter((entry) => entry.id !== item.id)
          .slice(0, 3)}
        locale="fr"
      />
    </>
  );
}
