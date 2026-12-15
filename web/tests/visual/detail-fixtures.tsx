// Fictional public content. These fixtures exist only in the Vite test harness.
import { ProjectCase } from "../../components/project-case";
import { ProductDetail } from "../../components/product-detail";
import { ExpertiseCatalog } from "../../components/expertise-catalog";
import { ExpertiseDetail } from "../../components/expertise-detail";
import { HomeJournal } from "../../components/home-journal";
import { JournalCard } from "../../components/journal-card";
import { ArticleDetail } from "../../components/article-detail";
import type { CatalogItem } from "../../features/catalog/types";
const body =
  "Une expérience de test pour vérifier le rendu des contenus du studio.\n\n## Une idée prend forme\n\nUn texte **important**, un passage *en italique* et un [lien sûr](https://example.com).\n\n- Concevoir une expérience claire\n- Respecter chaque détail\n- Construire pour durer\n\n> La précision fait la différence.\n\n![Illustration de test](/images/studio-interior.jpg)\n\n<script>alert('unsafe')</script>\n\n[Unsafe](javascript:alert)";
const project: CatalogItem = {
  id: "test-only",
  item_type: "project",
  progress_status: "completed",
  featured: true,
  start_date: "2026-01-01",
  completion_date: "2026-12-01",
  translation: {
    locale: "fr",
    title: "Une autre idée du numérique",
    slug: "test-only",
    excerpt:
      "Une réalisation fictive pour vérifier les compositions du site, sans publier de contenu de démonstration.",
    description: body,
    objectives:
      "Réunir une vision claire, une identité forte et une expérience utile.",
    problem_statement:
      "Comment transformer une intuition en une expérience accessible et durable ?",
    solution: "Une démarche sur mesure, de la conception au dernier détail.",
    features: [
      "Design soigné",
      "Interface accessible",
      "Expérience responsive",
    ],
    target_audience: "Les équipes qui souhaitent donner forme à leurs idées.",
    seo_title: null,
    seo_description: null,
  },
  technologies: [
    { id: "a", name: "React", slug: "react" },
    { id: "b", name: "Design", slug: "design" },
  ],
  categories: [{ id: "c", name: "Création numérique", slug: "creation" }],
  links: [
    {
      id: "d",
      label: "Explorer le projet de test",
      url: "https://example.com",
      link_type: "website",
    },
  ],
  media: [
    {
      url: "/images/studio-interior.jpg",
      mime_type: "image/jpeg",
      alt: "Illustration fictive du studio",
      role: "cover",
      caption: null,
    },
  ],
};
const journalPost = {
  id: "fixture-journal",
  slug: "fixture-journal",
  title: "L’art du détail : quand une idée devient une expérience",
  excerpt:
    "Créer avec intention, raconter autrement et donner du sens à chaque interaction.",
  body,
  featured: true,
  publishedAt: "2026-12-13T10:00:00Z",
  categories: [{ name: "Création", slug: "creation" }],
  seoTitle: null,
  seoDescription: null,
  coverUrl: "/images/studio-interior.jpg",
};
export const detailFixtures = {
  ...Object.fromEntries(
    ["fr", "en"].map((language) => {
      const locale = language as "fr" | "en";
      const item = {
        id: "fixture-service",
        slug: "illustrated-service",
        title:
          locale === "en"
            ? "Digital experiences designed to last"
            : "Des expériences numériques pensées pour durer",
        description:
          locale === "en"
            ? "A considered approach to useful digital experiences."
            : "Une démarche soignée pour des expériences numériques utiles.",
        benefits:
          locale === "en"
            ? ["A clear vision", "Bespoke support"]
            : ["Une vision claire", "Un accompagnement sur mesure"],
        featured: true,
        illustrationUrl: "/images/studio-interior.jpg",
        illustrationAlt:
          locale === "en" ? "Studio illustration" : "Illustration du studio",
      };
      return [
        `detail-illustrated-expertise-${locale}`,
        <ExpertiseDetail item={item} locale={locale} />,
      ];
    }),
  ),
  ...Object.fromEntries(
    ["fr", "en"].map((language) => {
      const locale = language as "fr" | "en";
      return [
        `detail-expertise-catalog-${locale}`,
        <main className="lux-expertises">
          <h1>{locale === "en" ? "Our Expertise" : "Nos Expertises"}</h1>
          <ExpertiseCatalog
            configured
            locale={locale}
            items={[
              {
                id: "image-service",
                categories: [
                  {
                    id: "development",
                    name: locale === "en" ? "Development" : "Développement",
                    slug: "development",
                  },
                ],
                slug: "image-service",
                title:
                  locale === "en"
                    ? "Bespoke web development"
                    : "Développement web sur mesure",
                description:
                  locale === "en"
                    ? "Useful digital experiences."
                    : "Des expériences numériques utiles.",
                benefits: [],
                featured: true,
                illustrationUrl: "/images/studio-interior.jpg",
                illustrationAlt: "",
              },
              {
                id: "no-image",
                slug: "no-image",
                title:
                  locale === "en"
                    ? "Artificial intelligence"
                    : "Intelligence artificielle",
                description: null,
                benefits: [],
                featured: false,
              },
            ]}
          />
        </main>,
      ];
    }),
  ),

  ...Object.fromEntries(
    [0, 1, 2, 3].flatMap((count) =>
      [false, true].map((cover) => [
        `detail-home-journal-${count}-${cover ? "cover" : "empty"}`,
        <main
          className="homepage"
          style={{ padding: "30px 0", minHeight: "100vh" }}
        >
          <div className="home-discoveries">
            <HomeJournal
              posts={Array.from({ length: count }, (_, i) => ({
                ...journalPost,
                id: `home-fixture-${i}`,
                slug: `home-fixture-${i}`,
                title:
                  i === 0
                    ? "Du concept à la réalité : pourquoi la technologie et la créativité doivent avancer ensemble"
                    : "Les coulisses d’une expérience numérique pensée pour durer",
                coverUrl: cover ? journalPost.coverUrl : null,
              }))}
            />
          </div>
        </main>,
      ]),
    ),
  ),
  "detail-journal": (
    <main style={{ padding: "30px var(--page-gutter)", minHeight: "100vh" }}>
      <h1 style={{ font: "44px var(--font-display)", marginBottom: 30 }}>
        Idées en mouvement.
      </h1>
      <div className="journal-feature">
        <JournalCard post={journalPost} featured />
      </div>
      <section className="journal-feed">
        <JournalCard
          post={{
            ...journalPost,
            id: "two",
            title: "Du code à l’émotion : créer autrement",
            featured: false,
          }}
        />
        <JournalCard
          post={{
            ...journalPost,
            id: "three",
            title: "Les coulisses d’une expérience numérique",
            featured: false,
          }}
        />
      </section>
    </main>
  ),
  "detail-project": (
    <ProjectCase
      item={project}
      related={[
        {
          ...project,
          id: "related",
          translation: {
            ...project.translation,
            title: "L’atelier des possibles",
          },
        },
      ]}
    />
  ),
  "detail-fallback-expertises": (
    <main className="lux-expertises">
      <h1>Our Expertise</h1>
      <ExpertiseCatalog
        configured
        locale="en"
        items={[
          {
            id: "fixture-ai",
            slug: "ia-fr",
            title: "Développement intelligent",
            description: "Développement web et programmation",
            benefits: [],
            featured: true,
            contentLocale: "fr",
            categories: [
              { id: "ai", name: "Intelligence artificielle", slug: "ia" },
            ],
          },
          {
            id: "fixture-design",
            slug: "design-fr",
            title: "Développement créatif",
            description: "Un autre développement web",
            benefits: [],
            featured: false,
            contentLocale: "fr",
            categories: [{ id: "design", name: "Design", slug: "design" }],
          },
          {
            id: "fixture-none",
            slug: "none-fr",
            title: "Développement sans catégorie",
            description: "Web mobile programmation",
            benefits: [],
            featured: false,
            contentLocale: "fr",
          },
        ]}
      />
    </main>
  ),
  "detail-fallback-journal": (
    <JournalCard post={{ ...journalPost, contentLocale: "fr" }} locale="en" />
  ),
  "detail-fallback-article": (
    <ArticleDetail post={{ ...journalPost, contentLocale: "fr" }} locale="en" />
  ),
  "detail-fallback-project": <ProjectCase item={project} locale="en" />,
  "detail-project-en": (
    <ProjectCase
      item={{
        ...project,
        translation: {
          ...project.translation,
          title: "A new perspective on digital",
          locale: "en",
        },
      }}
      locale="en"
    />
  ),
  "detail-product": (
    <ProductDetail
      product={{
        id: "test-only",
        slug: "test-only",
        title: "Le guide des idées qui prennent vie",
        excerpt:
          "Une ressource fictive pour vérifier la présentation des produits du studio.",
        description: body,
        features: [
          "Des méthodes concrètes",
          "Une démarche pas à pas",
          "Des ressources pour progresser",
          "Une nouvelle perspective",
        ],
        targetAudience: "Créateurs, indépendants et équipes ambitieuses.",
        productType: "digital",
        availability: "available",
        price: { amount: 19000, currency: "XOF" },
        purchaseUrl: "https://example.com",
        storeKey: "lsv",
        coverImageUrl: "/images/shop-mockup.png",
        faq: [
          {
            question: "Comment accéder au produit ?",
            answer: "La commande est gérée par la boutique officielle.",
          },
          {
            question: "À qui s’adresse cette ressource ?",
            answer: "Aux personnes qui souhaitent apprendre et créer.",
          },
        ],
      }}
    />
  ),
  "detail-expertise": (
    <ExpertiseDetail
      item={{
        id: "test-only",
        slug: "test-only",
        title: "Des expériences pensées pour durer.",
        description: body,
        benefits: [
          "Une vision qui vous ressemble",
          "Un accompagnement sur mesure",
          "Une réalisation exigeante",
        ],
        featured: true,
      }}
    />
  ),
  "detail-article": (
    <ArticleDetail
      post={{
        coverUrl: "/images/studio-interior.jpg",
        coverAlt: "Illustration du studio",
        id: "test-only",
        slug: "test-only",
        title: "L’art du détail : quand une idée devient une expérience",
        excerpt:
          "Prendre le temps de penser, de concevoir et de raconter autrement.",
        body,
        publishedAt: "2026-12-01T12:00:00Z",
        featured: true,
        seoTitle: null,
        seoDescription: null,
        categories: [{ name: "Création", slug: "creation" }],
      }}
    />
  ),
};
