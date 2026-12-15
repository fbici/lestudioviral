import { translator, localizedPath } from "../../lib/i18n";
import { emptyDocument, type SiteDocument, type SiteSection } from "./schema";
const section = (
  id: string,
  type: SiteSection["type"],
  title: string,
  body = "",
  extra: Partial<SiteSection> = {},
): SiteSection => ({
  id,
  type,
  title,
  body,
  imageUrl: "",
  imageAlt: "",
  linkLabel: "",
  linkUrl: "",
  items: [],
  visible: true,
  ...extra,
});
export const ceoBiography =
  "Fondateur et CEO du Studio Viral, SALAOU Souleyman Akorédé est analyste-programmeur et développeur d’applications web et mobiles. Il réunit la rigueur de l’analyse, le sens de la conception et une sensibilité créative pour donner une forme concrète aux idées.\n\nSon activité s’étend à la création de contenu et de produits numériques : penser une expérience, construire un outil, transmettre un savoir ou faire émerger une identité. Une même intention relie ces disciplines : créer avec clarté, utilité et exigence.\n\nÀ travers Le Studio Viral, il porte une vision où la technologie ne se limite pas au code. Elle devient un levier pour entreprendre, communiquer et construire des expériences qui ont du sens. Du premier échange au détail final, il privilégie une démarche attentive aux besoins réels de chaque projet.";
export const defaultDocuments: Record<string, SiteDocument> = {
  about: {
    title: "",
    intro: "",
    sections: [
      section("founder", "image", "SALAOU Souleyman Akorédé", ceoBiography, {
        imageUrl: "/images/ceo-souleyman.png",
        imageAlt:
          "SALAOU Souleyman Akorédé, fondateur et CEO du Studio Viral, dans son bureau",
        linkLabel: "Parlons de votre vision",
        linkUrl: "/contact",
      }),
    ],
  },
  home: {
    title: "",
    intro: "",
    sections: [
      section(
        "approach",
        "cards",
        "De l’idée à une expérience qui compte.",
        "Une démarche claire pour avancer ensemble, sans perdre de vue l’essentiel.",
        {
          items: [
            {
              title: "Comprendre",
              body: "Échanger sur votre ambition, vos usages et les besoins auxquels répondre.",
            },
            {
              title: "Concevoir",
              body: "Donner une direction au projet : parcours, identité et choix techniques.",
            },
            {
              title: "Créer & faire évoluer",
              body: "Construire une expérience soignée, la mettre à l’épreuve et l’améliorer.",
            },
          ],
        },
      ),
      section(
        "founder-teaser",
        "image",
        "Une vision. Plusieurs façons de créer.",
        "Derrière Le Studio Viral, SALAOU Souleyman Akorédé réunit développement web et mobile, création de contenu et produits numériques. Un même fil conducteur : transformer une intention en quelque chose d’utile et de singulier.",
        {
          imageUrl: "/images/ceo-souleyman.png",
          imageAlt: "SALAOU Souleyman Akorédé au Studio Viral",
          linkLabel: "Rencontrer le fondateur",
          linkUrl: "/a-propos",
        },
      ),
      section("home-faq", "faq", "Avant de commencer…", "", {
        items: [
          {
            title: "Quels projets peut-on imaginer ensemble ?",
            body: "Des applications web et mobiles, des expériences numériques, du contenu et des produits digitaux. Présentez votre besoin pour définir un périmètre adapté.",
          },
          {
            title:
              "Mon idée n’est pas encore complètement définie. Est-ce le bon moment ?",
            body: "Oui. Un premier échange permet de clarifier vos objectifs, vos usages et les prochaines étapes.",
          },
          {
            title: "Comment démarrer une collaboration ?",
            body: "Présentez votre projet depuis la page Contact. Indiquez votre contexte et vos attentes pour préparer un échange utile.",
          },
        ],
      }),
    ],
  },
};
export function documentDefaults(key: string, locale = "fr"): SiteDocument {
  const source = defaultDocuments[key] || emptyDocument;
  if (locale !== "en") return source;
  const translate = translator("en");
  // Translate only bundled defaults, never silently reuse French CMS content.
  const visit = (value: unknown): unknown => {
    if (typeof value === "string") return localizedPath(translate(value), "en");
    if (Array.isArray(value)) return value.map(visit);
    if (value && typeof value === "object")
      return Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, visit(v)]),
      );
    return value;
  };
  return visit(source) as SiteDocument;
}
