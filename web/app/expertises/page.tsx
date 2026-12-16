import { type Locale } from "../../lib/i18n";
import { translator, localizedPath } from "../../lib/i18n";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../../components/managed-page-content";
import { listExpertises } from "../../features/offers/repository";
import { ExpertiseCatalog } from "../../components/expertise-catalog";
export const metadata = {
  title: "Expertises — Le Studio Viral",
  description:
    "Création, développement et technologie : les expertises du Studio Viral.",
};
export default async function ExpertiseIndexPage({
  locale = "fr",
  searchParams,
}: {
  locale?: Locale;
  searchParams?: Promise<{ categorie?: string }>;
} = {}) {
  const t = translator(locale);
  const category = (await searchParams)?.categorie;
  const { configured, items } = await listExpertises(locale);
  return (
    <main className="lux-expertises">
      <header>
        <h1>
          <PageTitle pageKey="expertises" locale={locale}>
            {t("Nos Expertises")}
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="expertises" locale={locale}>
            {null}
          </PageIntro>
        </p>
      </header>
      <ExpertiseCatalog
        key={category || "all"}
        items={items}
        configured={configured}
        locale={locale}
        initialCategory={category}
      />
      <ManagedPageContent pageKey="expertises" locale={locale} />
    </main>
  );
}
