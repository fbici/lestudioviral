// Isolated fixtures only; never imported by a public route.
import { ProjectCase } from "../../components/project-case";
import { ProjectUnavailable } from "../../components/project-unavailable";
import { ProductDetail } from "../../components/product-detail";
import NotFound from "../../app/not-found";
import EnglishNotFound from "../../app/en/not-found";
import type { CatalogItem } from "../../features/catalog/types";
export const plainAbout =
  "L’intelligence artificielle transforme progressivement les méthodes de travail, la création de contenu et le développement des entreprises.\n\nMais face à la multitude d’outils disponibles, une question revient souvent : quels outils choisir et comment les utiliser efficacement ?\n\nLe Guide Pratique de l’IA pour Entrepreneurs a été conçu pour répondre à cette problématique.\n\nIl présente plus de 40 outils comparés et classés selon leurs domaines d’utilisation.\n\nLe guide couvre huit grands domaines :\n\nRédaction et création de contenu.\n\nCréation d’images et de visuels.\n\nGénération de vidéos.\n\nVoix et production audio.\n\nMarketing et ventes.\n\nAutomatisation.\n\nProductivité et organisation du travail.\n\nProgrammation et création de sites Web.\n\nTu y trouveras également des comparatifs d’outils, des recommandations selon différents profils professionnels et des conseils pour avancer avec méthode.";
export const communicationProject: CatalogItem = {
  id: "fixture-communication",
  item_type: "project",
  progress_status: "in_progress",
  featured: true,
  start_date: null,
  completion_date: null,
  translation: {
    locale: "fr",
    title: "Un projet qui prend forme",
    slug: "projet-test",
    excerpt: "Une nouvelle expérience numérique se prépare au studio.",
    description: "DESCRIPTION-COMPLETE-RESERVEE\n\nUne présentation détaillée.",
    objectives: "OBJECTIFS-RESERVES",
    problem_statement: "CONTEXTE-RESERVE",
    solution: "SOLUTION-RESERVEE",
    features: ["FONCTIONNALITE-RESERVEE"],
    target_audience: "PUBLIC-RESERVE",
    seo_title: null,
    seo_description: null,
  },
  technologies: [],
  categories: [],
  links: [
    {
      id: "fixture-link",
      label: "Visiter le projet",
      url: "https://project.example.test",
      link_type: "website",
    },
  ],
  media: [
    {
      url: "/images/studio-interior.jpg",
      mime_type: "image/jpeg",
      alt: "Couverture du projet",
      role: "cover",
      caption: null,
    },
    {
      url: "/images/digital-suite.jpg",
      mime_type: "image/jpeg",
      alt: "Capture du projet",
      role: "gallery",
      caption: "Un aperçu du projet",
    },
  ],
};
export const relatedProjectFixtures: CatalogItem[] = [
  "LSV.ai — La création numérique accessible à tous",
  "AutoZone 229 — La plateforme de vente et d’achat de véhicules en ligne",
  "Orientia — La plateforme intelligente d’orientation universitaire",
].map((title, i) => ({
  ...communicationProject,
  id: `related-${i}`,
  progress_status: i === 1 ? "completed" : "in_progress",
  translation: {
    ...communicationProject.translation,
    title,
    slug: `related-${i}`,
    excerpt:
      "Une expérience numérique imaginée pour simplifier le quotidien et ouvrir de nouvelles perspectives.",
  },
  media:
    i === 2
      ? []
      : [
          {
            ...communicationProject.media[0],
            url:
              i === 0
                ? "/images/digital-suite.jpg"
                : "/images/studio-interior.jpg",
          },
        ],
}));
export const communicationFixtures = Object.fromEntries(
  (["fr", "en"] as const).flatMap((locale) => [
    [
      `detail-communication-dev-${locale}`,
      <ProjectCase
        item={communicationProject}
        related={relatedProjectFixtures}
        locale={locale}
      />,
    ],
    [
      `detail-communication-live-${locale}`,
      <ProjectCase
        item={{ ...communicationProject, progress_status: "completed" }}
        related={relatedProjectFixtures}
        locale={locale}
      />,
    ],
    [
      `detail-communication-wait-${locale}`,
      <>
        <header className="site-header--global">Header test</header>
        <footer className="global-footer">Footer test</footer>
        <ProjectUnavailable
          title={communicationProject.translation.title}
          slug={communicationProject.translation.slug}
          locale={locale}
        />
      </>,
    ],
    [
      `detail-communication-about-${locale}`,
      <ProductDetail
        locale={locale}
        product={{
          id: "fixture-about",
          title: "Guide pratique de l’IA pour entrepreneurs",
          slug: "guide-test",
          productType: "ebook",
          contentLocale: "fr",
          storeKey: "lsv",
          availability: "available",
          price: { amount: 4900, currency: "XOF" },
          purchaseUrl: "https://shop.example.test",
          coverImageUrl: "/images/shop-mockup.png",
          description: plainAbout,
          excerpt: "Un guide pour choisir ses outils.",
          features: [],
          faq: [],
          targetAudience: null,
        }}
      />,
    ],
    [
      `detail-communication-404-${locale}`,
      locale === "en" ? <EnglishNotFound /> : <NotFound />,
    ],
  ]),
);
