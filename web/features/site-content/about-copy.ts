import type { Locale } from "../../lib/i18n";
type Copy = {
  capabilities: string[][];
  steps: string[][];
  texts: Record<string, string>;
};
const copy: Record<Locale, Copy> = {
  fr: {
    capabilities: [
      [
        "Analyse & architecture",
        "Comprendre le besoin avant de choisir l’outil. Analyse fonctionnelle, parcours utilisateurs et fondations techniques claires.",
      ],
      [
        "Web & mobile",
        "Des sites, interfaces et applications pensés pour les usages réels, avec une attention portée à la lisibilité, à l’adaptation aux écrans et à la maintenance.",
      ],
      [
        "Contenu & identité",
        "Relier un message à son public par la création de contenu, la direction visuelle et des expériences numériques cohérentes.",
      ],
      [
        "Produits numériques",
        "Transformer les connaissances pratiques en ressources et en outils utiles, à travers Le Studio Viral et l’univers Academi Digital.",
      ],
    ],
    steps: [
      [
        "Écouter",
        "Clarifier le contexte, le public et les contraintes. Définir ensemble ce que le projet doit accomplir.",
      ],
      [
        "Concevoir",
        "Structurer les informations, explorer la direction et valider ensemble les choix essentiels.",
      ],
      [
        "Construire",
        "Développer et créer par étapes, partager l’avancement et laisser une place aux retours utiles.",
      ],
      [
        "Affiner",
        "Tester l’expérience, préparer la prise en main et définir l’accompagnement dans le périmètre convenu.",
      ],
    ],
    texts: {
      "practice-title": "Une vision. Plusieurs façons de lui donner vie.",
      "practice-intro":
        "Porté par SALAOU Souleyman Akorédé, le studio relie la rigueur de l’analyste-programmeur à la sensibilité du créateur. Technologie, contenu et produits numériques sont les facettes d’une même démarche, pas des services isolés.",
      "method-title": "Un chemin clair, de l’intention à l’expérience.",
      "method-intro":
        "Un cadre de travail adapté à chaque projet, avec des décisions prises ensemble plutôt que des promesses à l’aveugle.",
      "dialogue-title": "Pour les idées qui méritent d’avancer.",
      "dialogue-body":
        "Un entrepreneur qui structure sa première présence, une équipe qui améliore un outil existant ou un créateur qui prépare une ressource numérique : les points de départ peuvent varier. Le premier échange permet d’évaluer l’adéquation, les priorités et le périmètre possible. Livrables, délais, droits d’utilisation et accompagnement sont précisés avant l’engagement.",
    },
  },
  en: {
    capabilities: [
      [
        "Analysis & architecture",
        "Understanding the need before choosing the tool. Functional analysis, user journeys and a clear technical foundation.",
      ],
      [
        "Web & mobile",
        "Websites, interfaces and applications designed around real uses, with attention to readability, responsiveness and maintainability.",
      ],
      [
        "Content & identity",
        "Connecting a message to its audience through editorial content, visual direction and coherent digital experiences.",
      ],
      [
        "Digital products",
        "Turning practical knowledge into resources and useful tools, through Le Studio Viral and the Academi Digital universe.",
      ],
    ],
    steps: [
      [
        "Listen",
        "Clarify the context, audience and constraints. Agree on what the project needs to achieve.",
      ],
      [
        "Design",
        "Structure the information, explore the direction and validate the essential choices together.",
      ],
      [
        "Build",
        "Develop and create in stages, sharing progress and keeping room for useful feedback.",
      ],
      [
        "Refine",
        "Test the experience, prepare the handover and define any ongoing support in the agreed scope.",
      ],
    ],
    texts: {
      "practice-title": "One vision. Several ways to bring it to life.",
      "practice-intro":
        "Led by SALAOU Souleyman Akorédé, the studio connects the analytical mindset of a programmer with the sensitivity of a creator. Technology, content and digital products are parts of the same approach, not isolated services.",
      "method-title": "A clear path, from intention to experience.",
      "method-intro":
        "A working framework adapted to each project, with decisions made together rather than promises made in the dark.",
      "dialogue-title": "For ideas that deserve to move forward.",
      "dialogue-body":
        "An entrepreneur shaping a first presence, a team improving an existing tool, or a creator building a digital resource: the starting point can be different. The first conversation helps us assess the fit, priorities and possible scope. Deliverables, deadlines, usage rights and support are agreed before a commitment.",
    },
  },
};
export const aboutDepthData = (locale: Locale) => copy[locale];
