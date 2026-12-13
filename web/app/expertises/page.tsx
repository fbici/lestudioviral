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
export default async function ExpertiseIndexPage() {
  const { configured, items } = await listExpertises("fr");
  return (
    <main className="lux-expertises">
      <header>
        <h1>
          <PageTitle pageKey="expertises" locale="fr">
            Nos Expertises
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="expertises" locale="fr">
            {null}
          </PageIntro>
        </p>
      </header>
      <ExpertiseCatalog items={items} configured={configured} />
      <ManagedPageContent pageKey="expertises" locale="fr" />
    </main>
  );
}
