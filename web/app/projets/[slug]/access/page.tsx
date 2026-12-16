import { LocaleAlternate } from "../../../../lib/i18n/alternate";
import { notFound, redirect } from "next/navigation";
import { getCatalogItem } from "../../../../features/catalog/repository";
import {
  isProject,
  isProjectDevelopment,
} from "../../../../features/catalog/project-publication";
import { ProjectUnavailable } from "../../../../components/project-unavailable";
export const metadata = {
  title: "Accès au projet — Le Studio Viral",
  robots: { index: false, follow: true },
};
export default async function ProjectAccess({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getCatalogItem(slug, "fr", true);
  if (!item || !isProject(item)) notFound();
  // No arbitrary redirect, no stale access route once the project has launched.
  if (!isProjectDevelopment(item) && item.links.length)
    redirect(`/projets/${encodeURIComponent(item.translation.slug)}`);
  return (
    <>
      <LocaleAlternate
        kind="project"
        id={item.id}
        locale="fr"
        suffix="/access"
      />
      <ProjectUnavailable
        title={item.translation.title}
        slug={item.translation.slug}
        development={isProjectDevelopment(item)}
      />
    </>
  );
}
