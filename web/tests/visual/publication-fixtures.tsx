import { StorefrontHero } from "../../components/storefront-hero";
import { ProductCards } from "../../components/product-cards";
import { ProductCover } from "../../components/product-cover";
// Isolated regression fixtures; never imported by a production route.
import { HomeExpertises } from "../../components/home-expertises";
import { ExpertiseCatalog } from "../../components/expertise-catalog";
import { ProductPreviewGrid } from "../../components/product-preview-grid";
import type { Expertise, Product } from "../../features/offers/repository";
const description =
  "Nous concevons des applications web et mobiles qui répondent à vos usages et accompagnent vos projets. ".repeat(
    30,
  );
const cat = (id: string, name: string, sortOrder: number) => ({
  id,
  name,
  slug: id,
  sortOrder,
  contentLocale: "fr",
});
const expertise = (
  id: string,
  title: string,
  categories: Expertise["categories"],
  iconName: Expertise["iconName"],
): Expertise => ({
  id,
  slug: id,
  title,
  categories,
  iconName,
  description,
  contentLocale: "fr",
  benefits: [],
  featured: false,
  illustrationUrl: "/images/studio-interior.jpg",
});
export const publicationExpertises = [
  expertise(
    "web1",
    "Développement d’applications web et mobiles",
    [cat("web", "Développement", 1)],
    "code",
  ),
  expertise(
    "web2",
    "Conception de sites web et plateformes digitales",
    [cat("web", "Développement", 1)],
    "grid",
  ),
  expertise(
    "ia",
    "Automatisation intelligente",
    [cat("ia", "Intelligence artificielle", 2)],
    "cpu",
  ),
  expertise(
    "design",
    "Identité visuelle",
    [cat("design", "Design & création", 3)],
    "camera",
  ),
  expertise("other", "Un accompagnement sur mesure", [], "users"),
];
export const publicationProducts: Product[] = ["lsv", "academi-digital"].map(
  (key, i) => ({
    id: key,
    slug: `ebook-${i}`,
    title: `Ebook ${key === "lsv" ? "Le Studio Viral" : "Academi Digital"}`,
    excerpt: "Une ressource de test pour apprendre et construire.",
    description: "Description complète",
    features: [],
    targetAudience: null,
    productType: "ebook",
    availability: "available",
    price: { amount: 4900, currency: "XOF" },
    purchaseUrl: "https://shop.example.test/ebook",
    storeKey: key as Product["storeKey"],
    coverImageUrl: "/images/shop-mockup.png",
    faq: [],
    contentLocale: "fr",
  }),
);
export const publicationFixtures: Record<string, React.ReactNode> = {
  "detail-storefront-lsv": (
    <main className="storefront-page">
      <StorefrontHero
        name="Le Studio Viral"
        intro="Les créations numériques et ressources pratiques du Studio Viral."
        url="https://shop.example.test/lsv"
        store="lsv"
        count={1}
      />
      <section className="storefront-selection">
        <ProductCards
          items={[
            {
              ...publicationProducts[0],
              title:
                "Guide pratique de l’IA pour entrepreneurs — 40 outils comparés et classés",
              excerpt: description,
              coverCandidates: ["/images/shop-mockup.png"],
            },
          ]}
        />
      </section>
    </main>
  ),
  "detail-storefront-en": (
    <main className="storefront-page">
      <StorefrontHero
        name="Academi Digital"
        intro="Practical resources to learn and build."
        url="https://shop.example.test/ad"
        store="academi-digital"
        count={1}
        locale="en"
      />
      <section className="storefront-selection">
        <ProductCards items={[publicationProducts[1]]} locale="en" />
      </section>
    </main>
  ),
  "detail-home-ebooks": (
    <main style={{ padding: 24 }}>
      <h1>Accueil de test</h1>
      <ProductCards
        items={[
          ...publicationProducts,
          { ...publicationProducts[0], id: "third-ebook" },
        ]}
        variant="home"
      />
    </main>
  ),
  "detail-cover-recovery": (
    <main>
      <h1>Couverture de test</h1>
      <ProductCover
        src="/fixture-missing-cover.png"
        candidates={["/images/shop-mockup.png"]}
        alt="Couverture réelle liée"
        fallback="Couverture à venir"
      />
    </main>
  ),

  "detail-home-categories": (
    <main className="lux-home">
      <section className="lux-home__craft">
        <HomeExpertises items={publicationExpertises} />
      </section>
      <div className="lux-home__story">
        <h1>Accueil · recette isolée</h1>
      </div>
    </main>
  ),
  "detail-home-categories-en": (
    <main className="lux-home">
      <section className="lux-home__craft">
        <HomeExpertises items={publicationExpertises} locale="en" />
      </section>
      <div className="lux-home__story">
        <h1>Home · isolated validation</h1>
      </div>
    </main>
  ),
  "detail-icons-catalog": (
    <main className="lux-expertises">
      <h1>Expertises</h1>
      <ExpertiseCatalog items={publicationExpertises} configured />
    </main>
  ),
  "detail-icons-filtered": (
    <main className="lux-expertises">
      <h1>Expertises</h1>
      <ExpertiseCatalog
        items={publicationExpertises}
        configured
        initialCategory="web"
      />
    </main>
  ),
  "detail-published-products": (
    <main style={{ padding: 24 }}>
      <h1>Publications de test</h1>
      <ProductPreviewGrid items={publicationProducts} locale="en" />
    </main>
  ),
};
