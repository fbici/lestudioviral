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
        <p className="lux-eyebrow">L’EXIGENCE AU SERVICE DE VOTRE VISION</p>
        <h1>Nos Expertises</h1>
      </header>
      <ExpertiseCatalog items={items} configured={configured} />
    </main>
  );
}
