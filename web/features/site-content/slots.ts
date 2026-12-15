import { aboutDepthData } from "./about-copy";
import {
  legalDocument,
  legalRoutes,
  legalCompletion,
  type LegalKind,
} from "./legal-documents";
export type ContentSlot = {
  label: string;
  type: "text" | "image" | "link";
  value: string;
};
export const contentSlots: Record<string, Record<string, ContentSlot>> = {
  "home:fr": {
    "text-1": {
      label: "Découvrir le studio",
      type: "text",
      value: "Découvrir le studio",
    },
    "text-2": {
      label: "Une sélection du studio",
      type: "text",
      value: "Une sélection du studio",
    },
    "text-3": {
      label: "Tous les projets ↗",
      type: "text",
      value: "Tous les projets ↗",
    },
    "text-4": {
      label: "Le prochain chapitre commence avec vous.",
      type: "text",
      value: "Le prochain chapitre commence avec vous.",
    },
    "text-5": {
      label:
        "Nos projets publiés seront présentés ici. En attendant, imaginons le vôtre.",
      type: "text",
      value:
        "Nos projets publiés seront présentés ici. En attendant, imaginons le vôtre.",
    },
    "text-6": {
      label: "Parlons de votre projet ↗",
      type: "text",
      value: "Parlons de votre projet ↗",
    },
    "image-7": {
      type: "image",
      label: "Image : lsv-crest.jpg",
      value: "/brand/lsv-crest.jpg",
    },
    "text-8": {
      label: "UNE IDÉE. UNE AMBITION.",
      type: "text",
      value: "UNE IDÉE. UNE AMBITION.",
    },
    "link-1": {
      type: "link",
      label: "Destination : /projets",
      value: "/projets",
    },
    "link-2": {
      type: "link",
      label: "Destination : /a-propos",
      value: "/a-propos",
    },
    "link-3": {
      type: "link",
      label: "Destination : /projets",
      value: "/projets",
    },
    "link-4": {
      type: "link",
      label: "Destination : /contact",
      value: "/contact",
    },
    "link-5": {
      type: "link",
      label: "Destination : /contact",
      value: "/contact",
    },
    "explore-label": {
      label: "Explorer nos projets",
      type: "text",
      value: "Explorer nos projets",
    },
    "principle-0": {
      label: "Une vision singulière",
      type: "text",
      value: "Une vision singulière",
    },
    "principle-1": {
      label: "Création & technologie",
      type: "text",
      value: "Création & technologie",
    },
    "principle-2": {
      label: "Le sens du détail",
      type: "text",
      value: "Le sens du détail",
    },
    "discover-products": {
      label: "Des ressources pour passer à l’action.",
      type: "text",
      value: "Des ressources pour passer à l’action.",
    },
    "discover-journal": {
      label: "Dans le journal du studio.",
      type: "text",
      value: "Dans le journal du studio.",
    },
    "discover-testimonials": {
      label: "Des regards sur notre travail.",
      type: "text",
      value: "Des regards sur notre travail.",
    },
    "discover-intro": {
      label:
        "Explorez l’univers des produits et ressources numériques du studio et d’Academi Digital.",
      type: "text",
      value:
        "Explorez l’univers des produits et ressources numériques du studio et d’Academi Digital.",
    },
    "discover-label": {
      label: "Découvrir la boutique ↗",
      type: "text",
      value: "Découvrir la boutique ↗",
    },
    "discover-title": {
      label: "Titre de présentation de la boutique",
      type: "text",
      value: "Créer. Apprendre. Aller plus loin.",
    },
    "image-discovery": {
      type: "image",
      label: "Image de présentation de la boutique",
      value: "/images/shop-mockup.png",
    },
  },
  "about:fr": {
    "image-1": {
      type: "image",
      label: "Image : studio-interior.jpg",
      value: "/images/studio-interior.jpg",
    },
    "text-2": {
      label: "Notre mission",
      type: "text",
      value: "Notre mission",
    },
    "text-3": {
      label:
        "Donner vie aux idées en réunissant création, design et technologie. Nous imaginons de",
      type: "text",
      value:
        "Donner vie aux idées en réunissant création, design et technologie. Nous imaginons des expériences numériques utiles, cohérentes et mémorables.",
    },
    "text-4": {
      label: "L’aspiration",
      type: "text",
      value: "L’aspiration",
    },
    "text-5": {
      label:
        "Un studio indépendant où chaque projet se construit avec intention. Comprendre votre ",
      type: "text",
      value:
        "Un studio indépendant où chaque projet se construit avec intention. Comprendre votre vision et lui donner une forme singulière, sans compromis sur le détail.",
    },
    "text-6": {
      label: "Nos valeurs",
      type: "text",
      value: "Nos valeurs",
    },
    "text-7": {
      label: "Votre prochaine histoire s’écrit ici.",
      type: "text",
      value: "Votre prochaine histoire s’écrit ici.",
    },
    "text-8": {
      label: "Rencontrons-nous ↗",
      type: "text",
      value: "Rencontrons-nous ↗",
    },
    "link-1": {
      type: "link",
      label: "Destination : /contact",
      value: "/contact",
    },
    "value-title-0": {
      label: "Excellence",
      type: "text",
      value: "Excellence",
    },
    "value-body-0": {
      label:
        "Soigner chaque détail, de la première intention à l’expérience finale.",
      type: "text",
      value:
        "Soigner chaque détail, de la première intention à l’expérience finale.",
    },
    "value-title-1": {
      label: "Audace",
      type: "text",
      value: "Audace",
    },
    "value-body-1": {
      label:
        "Explorer les possibles et créer des expériences qui sortent du cadre.",
      type: "text",
      value:
        "Explorer les possibles et créer des expériences qui sortent du cadre.",
    },
    "value-title-2": {
      label: "Engagement",
      type: "text",
      value: "Engagement",
    },
    "value-body-2": {
      label: "Écouter, comprendre et construire une relation de confiance.",
      type: "text",
      value: "Écouter, comprendre et construire une relation de confiance.",
    },
  },
  "expertises:fr": {},
  "projects:fr": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "← Accueil",
      type: "text",
      value: "← Accueil",
    },
    "text-3": {
      label: "Réinitialiser",
      type: "text",
      value: "Réinitialiser",
    },
    "text-4": {
      label: "Catalogue en préparation",
      type: "text",
      value: "Catalogue en préparation",
    },
    "text-5": {
      label:
        "La base de contenus n’est pas encore configurée. Les projets ne seront affichés qu’ap",
      type: "text",
      value:
        "La base de contenus n’est pas encore configurée. Les projets ne seront affichés qu’après leur publication.",
    },
    "text-6": {
      label: "Aucun projet publié",
      type: "text",
      value: "Aucun projet publié",
    },
    "text-7": {
      label: "← Précédent",
      type: "text",
      value: "← Précédent",
    },
    "text-8": {
      label: "Suivant →",
      type: "text",
      value: "Suivant →",
    },
    "link-1": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-2": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-3": {
      type: "link",
      label: "Destination : /projets",
      value: "/projets",
    },
  },
  "products:fr": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "Accueil",
      type: "text",
      value: "Accueil",
    },
    "text-3": {
      label: "Les boutiques",
      type: "text",
      value: "Les boutiques",
    },
    "text-4": {
      label: "Contact",
      type: "text",
      value: "Contact",
    },
    "text-5": {
      label: "← Les boutiques",
      type: "text",
      value: "← Les boutiques",
    },
    "text-6": {
      label: "Visiter la boutique Chariow ↗",
      type: "text",
      value: "Visiter la boutique Chariow ↗",
    },
    "text-7": {
      label: "Le Studio Viral",
      type: "text",
      value: "Le Studio Viral",
    },
    "text-8": {
      label: "Academi Digital",
      type: "text",
      value: "Academi Digital",
    },
    "text-9": {
      label: "Voir sur Chariow ↗",
      type: "text",
      value: "Voir sur Chariow ↗",
    },
    "text-10": {
      label: "Découvrir la boutique Chariow ↗",
      type: "text",
      value: "Découvrir la boutique Chariow ↗",
    },
    "link-1": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-2": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-3": {
      type: "link",
      label: "Destination : /boutique",
      value: "/boutique",
    },
    "link-4": {
      type: "link",
      label: "Destination : /contact",
      value: "/contact",
    },
    "link-5": {
      type: "link",
      label: "Destination : /boutique",
      value: "/boutique",
    },
    "link-6": {
      type: "link",
      label: "Destination : /produits?boutique=lsv",
      value: "/produits?boutique=lsv",
    },
    "link-7": {
      type: "link",
      label: "Destination : /produits?boutique=academi-digital",
      value: "/produits?boutique=academi-digital",
    },
  },
  "shop:fr": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "← Accueil",
      type: "text",
      value: "← Accueil",
    },
    "text-3": {
      label: "Ouvrir la boutique Chariow ↗",
      type: "text",
      value: "Ouvrir la boutique Chariow ↗",
    },
    "text-4": {
      label: "Suivre les nouvelles du studio",
      type: "text",
      value: "Suivre les nouvelles du studio",
    },
    "text-5": {
      label: "Le canal officiel de la communauté est sur WhatsApp.",
      type: "text",
      value: "Le canal officiel de la communauté est sur WhatsApp.",
    },
    "text-6": {
      label: "Rejoindre le canal WhatsApp ↗",
      type: "text",
      value: "Rejoindre le canal WhatsApp ↗",
    },
    "link-1": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-2": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-3": {
      type: "link",
      label:
        "Destination : https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
      value: "https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
    },
    "store-0-name": {
      label: "Le Studio Viral",
      type: "text",
      value: "Le Studio Viral",
    },
    "store-0-description": {
      label:
        "Les créations et ressources numériques du Studio Viral, entre idées, technologie et u",
      type: "text",
      value:
        "Les créations et ressources numériques du Studio Viral, entre idées, technologie et univers créatif.",
    },
    "store-0-url": {
      label: "https://rxorzera.mychariow.shop",
      type: "link",
      value: "https://rxorzera.mychariow.shop",
    },
    "store-1-name": {
      label: "Academi Digital",
      type: "text",
      value: "Academi Digital",
    },
    "store-1-description": {
      label:
        "Des ressources digitales pour apprendre, progresser et développer de nouvelles compét",
      type: "text",
      value:
        "Des ressources digitales pour apprendre, progresser et développer de nouvelles compétences.",
    },
    "store-1-url": {
      label: "https://blgbiwds.mychariow.shop",
      type: "link",
      value: "https://blgbiwds.mychariow.shop",
    },
  },
  "studio:fr": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "← Accueil",
      type: "text",
      value: "← Accueil",
    },
    "text-3": {
      label: "Tout",
      type: "text",
      value: "Tout",
    },
    "text-4": {
      label: "Vidéo &amp; 3D",
      type: "text",
      value: "Vidéo &amp; 3D",
    },
    "text-5": {
      label: "Musique &amp; audio",
      type: "text",
      value: "Musique &amp; audio",
    },
    "text-6": {
      label: "Galeries",
      type: "text",
      value: "Galeries",
    },
    "text-7": {
      label: "Éditions",
      type: "text",
      value: "Éditions",
    },
    "text-8": {
      label: "Ouvrir l’édition ↗",
      type: "text",
      value: "Ouvrir l’édition ↗",
    },
    "text-9": {
      label:
        "Les œuvres et productions apparaîtront ici lorsqu’elles auront été publiées dans le c",
      type: "text",
      value:
        "Les œuvres et productions apparaîtront ici lorsqu’elles auront été publiées dans le catalogue.",
    },
    "link-1": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-2": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-3": {
      type: "link",
      label: "Destination : /studio",
      value: "/studio",
    },
    "link-4": {
      type: "link",
      label: "Destination : /studio?type=video",
      value: "/studio?type=video",
    },
    "link-5": {
      type: "link",
      label: "Destination : /studio?type=audio",
      value: "/studio?type=audio",
    },
    "link-6": {
      type: "link",
      label: "Destination : /studio?type=gallery",
      value: "/studio?type=gallery",
    },
    "link-7": {
      type: "link",
      label: "Destination : /studio?type=document",
      value: "/studio?type=document",
    },
  },
  "blog:fr": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "← Accueil",
      type: "text",
      value: "← Accueil",
    },
    "link-1": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-2": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
  },
  "contact:fr": {
    "image-1": {
      type: "image",
      label: "Image : studio-interior.jpg",
      value: "/images/studio-interior.jpg",
    },
    "text-2": {
      label: "◉ &nbsp; CANAL WHATSAPP OFFICIEL ↗",
      type: "text",
      value: "◉ &nbsp; CANAL WHATSAPP OFFICIEL ↗",
    },
    "text-3": {
      label: "Créons la suite.",
      type: "text",
      value: "Créons la suite.",
    },
    "link-1": {
      type: "link",
      label:
        "Destination : https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
      value: "https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
    },
  },
  "legal:fr": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "← Accueil",
      type: "text",
      value: "← Accueil",
    },
    "text-3": {
      label: "01. Éditeur du site",
      type: "text",
      value: "01. Éditeur du site",
    },
    "text-4": {
      label: "02. Hébergement",
      type: "text",
      value: "02. Hébergement",
    },
    "text-5": {
      label: "03. Propriété intellectuelle",
      type: "text",
      value: "03. Propriété intellectuelle",
    },
    "text-6": {
      label: "04. Données personnelles",
      type: "text",
      value: "04. Données personnelles",
    },
    "text-7": {
      label: "05. Cookies",
      type: "text",
      value: "05. Cookies",
    },
    "text-8": {
      label: "Éditeur du site",
      type: "text",
      value: "Éditeur du site",
    },
    "text-9": {
      label:
        "La dénomination légale, l’adresse, les coordonnées de contact et le responsable de pu",
      type: "text",
      value:
        "La dénomination légale, l’adresse, les coordonnées de contact et le responsable de publication doivent être renseignés par l’éditeur avant mise en production.",
    },
    "text-10": {
      label: "Hébergement",
      type: "text",
      value: "Hébergement",
    },
    "text-11": {
      label:
        "Les informations du prestataire d’hébergement, son adresse et ses coordonnées doivent",
      type: "text",
      value:
        "Les informations du prestataire d’hébergement, son adresse et ses coordonnées doivent être complétées avant mise en production.",
    },
    "text-12": {
      label: "Propriété intellectuelle",
      type: "text",
      value: "Propriété intellectuelle",
    },
    "text-13": {
      label:
        "Les éléments graphiques, textes, marques, interfaces et contenus publiés sur ce site ",
      type: "text",
      value:
        "Les éléments graphiques, textes, marques, interfaces et contenus publiés sur ce site restent protégés par les droits applicables. Toute reproduction doit faire l’objet d’une autorisation préalable.",
    },
    "text-14": {
      label: "Données personnelles",
      type: "text",
      value: "Données personnelles",
    },
    "text-15": {
      label:
        "Les données transmises via le formulaire de contact sont utilisées pour répondre à un",
      type: "text",
      value:
        "Les données transmises via le formulaire de contact sont utilisées pour répondre à une demande. Les informations relatives au responsable du traitement et aux droits des personnes doivent être complétées par l’éditeur.",
    },
    "text-16": {
      label: "Cookies",
      type: "text",
      value: "Cookies",
    },
    "text-17": {
      label:
        "Les cookies strictement nécessaires au fonctionnement du site peuvent être utilisés. ",
      type: "text",
      value:
        "Les cookies strictement nécessaires au fonctionnement du site peuvent être utilisés. Les éventuels outils de mesure doivent être présentés et configurés conformément aux obligations applicables.",
    },
    "link-1": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-2": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
  },
  "privacy:fr": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "← Accueil",
      type: "text",
      value: "← Accueil",
    },
    "text-3": {
      label: "01. Formulaire de contact",
      type: "text",
      value: "01. Formulaire de contact",
    },
    "text-4": {
      label: "02. Protection anti-spam",
      type: "text",
      value: "02. Protection anti-spam",
    },
    "text-5": {
      label: "03. Conservation",
      type: "text",
      value: "03. Conservation",
    },
    "text-6": {
      label: "04. Vos droits",
      type: "text",
      value: "04. Vos droits",
    },
    "text-7": {
      label: "Formulaire de contact",
      type: "text",
      value: "Formulaire de contact",
    },
    "text-8": {
      label:
        "Les informations envoyées sont utilisées pour répondre à une demande. Elles sont enre",
      type: "text",
      value:
        "Les informations envoyées sont utilisées pour répondre à une demande. Elles sont enregistrées dans la base de données du studio et accessibles aux personnes autorisées à traiter les demandes.",
    },
    "text-9": {
      label: "Protection anti-spam",
      type: "text",
      value: "Protection anti-spam",
    },
    "text-10": {
      label:
        "Le formulaire utilise Cloudflare Turnstile pour limiter les envois automatisés. La vé",
      type: "text",
      value:
        "Le formulaire utilise Cloudflare Turnstile pour limiter les envois automatisés. La vérification est requise pour transmettre le formulaire.",
    },
    "text-11": {
      label: "Conservation",
      type: "text",
      value: "Conservation",
    },
    "text-12": {
      label:
        "La durée de conservation des demandes doit être définie par l’éditeur avant mise en p",
      type: "text",
      value:
        "La durée de conservation des demandes doit être définie par l’éditeur avant mise en production. Aucun délai fictif n’est affiché dans cette version.",
    },
    "text-13": {
      label: "Vos droits",
      type: "text",
      value: "Vos droits",
    },
    "text-14": {
      label:
        "L’identité du responsable du traitement, les coordonnées de contact et la procédure p",
      type: "text",
      value:
        "L’identité du responsable du traitement, les coordonnées de contact et la procédure pour exercer vos droits doivent être complétées par l’éditeur.",
    },
    "link-1": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
    "link-2": {
      type: "link",
      label: "Destination : /",
      value: "/",
    },
  },
  "home:en": {
    "text-1": {
      label: "Ideas in motion.",
      type: "text",
      value: "Ideas in motion.",
    },
    "text-2": {
      label: "Notes from the studio.",
      type: "text",
      value: "Notes from the studio.",
    },
    "text-3": {
      label:
        "We bring ideas to life through creativity, design and technology. Every project begin",
      type: "text",
      value:
        "We bring ideas to life through creativity, design and technology. Every project begins with listening and grows into a useful, coherent and memorable digital experience.",
    },
    "text-4": {
      label: "Discover our vision · FR ↗",
      type: "text",
      value: "Discover our vision · FR ↗",
    },
    "text-5": {
      label: "HAVE AN IDEA?",
      type: "text",
      value: "HAVE AN IDEA?",
    },
    "text-6": {
      label: "Let’s make it real.",
      type: "text",
      value: "Let’s make it real.",
    },
    "link-1": {
      type: "link",
      label: "Destination : /en/projects",
      value: "/en/projects",
    },
    "link-2": {
      type: "link",
      label: "Destination : /contact",
      value: "/contact",
    },
    "link-3": {
      type: "link",
      label: "Destination : /en/blog",
      value: "/en/blog",
    },
    "link-4": {
      type: "link",
      label: "Destination : /a-propos",
      value: "/a-propos",
    },
    "link-5": {
      type: "link",
      label: "Destination : /contact",
      value: "/contact",
    },
  },
  "projects:en": {
    "text-1": {
      label: "Only published projects with an English translation appear here.",
      type: "text",
      value: "Only published projects with an English translation appear here.",
    },
  },
  "blog:en": {
    "text-1": {
      label: "LE STUDIO VIRAL",
      type: "text",
      value: "LE STUDIO VIRAL",
    },
    "text-2": {
      label: "← Home · FR",
      type: "text",
      value: "← Home · FR",
    },
    "text-3": {
      label: "English articles will appear here when published.",
      type: "text",
      value: "English articles will appear here when published.",
    },
    "link-1": {
      type: "link",
      label: "Destination : /en",
      value: "/en",
    },
    "link-2": {
      type: "link",
      label: "Destination : /en",
      value: "/en",
    },
  },
  "global:fr": {
    "nav-0-label": {
      type: "text",
      label: "Navigation 1 — libellé",
      value: "Accueil",
    },
    "nav-0-url": {
      type: "link",
      label: "Navigation 1 — destination",
      value: "/",
    },
    "nav-1-label": {
      type: "text",
      label: "Navigation 2 — libellé",
      value: "Expertises",
    },
    "nav-1-url": {
      type: "link",
      label: "Navigation 2 — destination",
      value: "/expertises",
    },
    "nav-2-label": {
      type: "text",
      label: "Navigation 3 — libellé",
      value: "Projets",
    },
    "nav-2-url": {
      type: "link",
      label: "Navigation 3 — destination",
      value: "/projets",
    },
    "nav-3-label": {
      type: "text",
      label: "Navigation 4 — libellé",
      value: "À propos",
    },
    "nav-3-url": {
      type: "link",
      label: "Navigation 4 — destination",
      value: "/a-propos",
    },
    "nav-4-label": {
      type: "text",
      label: "Navigation 5 — libellé",
      value: "Studio",
    },
    "nav-4-url": {
      type: "link",
      label: "Navigation 5 — destination",
      value: "/studio",
    },
    "nav-5-label": {
      type: "text",
      label: "Navigation 6 — libellé",
      value: "Boutique",
    },
    "nav-5-url": {
      type: "link",
      label: "Navigation 6 — destination",
      value: "/boutique",
    },
    "nav-6-label": {
      type: "text",
      label: "Navigation 7 — libellé",
      value: "Journal",
    },
    "nav-6-url": {
      type: "link",
      label: "Navigation 7 — destination",
      value: "/blog",
    },
    "footer-description": {
      type: "text",
      label: "Présentation du pied de page",
      value: "Studio indépendant · Création & technologie",
    },
    "footer-location": {
      type: "text",
      label: "Localisation (facultatif)",
      value: "",
    },
    "store-0-url": {
      type: "link",
      label: "Boutique Le Studio Viral",
      value: "https://rxorzera.mychariow.shop",
    },
    "store-1-url": {
      type: "link",
      label: "Boutique Academi Digital",
      value: "https://blgbiwds.mychariow.shop",
    },
    "whatsapp-url": {
      type: "link",
      label: "Canal WhatsApp",
      value: "https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
    },
  },
  "global:en": {
    "nav-0-label": {
      type: "text",
      label: "Navigation 1 — libellé",
      value: "Home",
    },
    "nav-0-url": {
      type: "link",
      label: "Navigation 1 — destination",
      value: "/en",
    },
    "nav-1-label": {
      type: "text",
      label: "Navigation 2 — libellé",
      value: "Expertise",
    },
    "nav-1-url": {
      type: "link",
      label: "Navigation 2 — destination",
      value: "/expertises",
    },
    "nav-2-label": {
      type: "text",
      label: "Navigation 3 — libellé",
      value: "Projects",
    },
    "nav-2-url": {
      type: "link",
      label: "Navigation 3 — destination",
      value: "/en/projects",
    },
    "nav-3-label": {
      type: "text",
      label: "Navigation 4 — libellé",
      value: "About",
    },
    "nav-3-url": {
      type: "link",
      label: "Navigation 4 — destination",
      value: "/en#about",
    },
    "nav-4-label": {
      type: "text",
      label: "Navigation 5 — libellé",
      value: "Studio",
    },
    "nav-4-url": {
      type: "link",
      label: "Navigation 5 — destination",
      value: "/studio",
    },
    "nav-5-label": {
      type: "text",
      label: "Navigation 6 — libellé",
      value: "Boutique",
    },
    "nav-5-url": {
      type: "link",
      label: "Navigation 6 — destination",
      value: "/boutique",
    },
    "nav-6-label": {
      type: "text",
      label: "Navigation 7 — libellé",
      value: "Journal",
    },
    "nav-6-url": {
      type: "link",
      label: "Navigation 7 — destination",
      value: "/en/blog",
    },
    "footer-description": {
      type: "text",
      label: "Présentation du pied de page",
      value: "Independent creative studio",
    },
    "footer-location": {
      type: "text",
      label: "Localisation (facultatif)",
      value: "",
    },
    "store-0-url": {
      type: "link",
      label: "Boutique Le Studio Viral",
      value: "https://rxorzera.mychariow.shop",
    },
    "store-1-url": {
      type: "link",
      label: "Boutique Academi Digital",
      value: "https://blgbiwds.mychariow.shop",
    },
    "whatsapp-url": {
      type: "link",
      label: "Canal WhatsApp",
      value: "https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
    },
  },
};

// Shared source of truth for new editorial defaults and their CMS form fields.
for (const locale of ["fr", "en"] as const) {
  for (const kind of Object.keys(legalRoutes) as LegalKind[]) {
    const doc = legalDocument(kind, locale);
    const slots: Record<string, ContentSlot> = {};
    const add = (field: string, value: string) => {
      slots[`document-${field}`] = {
        type: "text",
        label: value.slice(0, 90),
        value,
      };
    };
    add("title", doc.title);
    add("intro", doc.intro);
    for (const section of doc.sections) {
      add(`${section.id}-title`, section.title);
      add(`${section.id}-body`, section.body);
    }
    if (kind === "legal") add("completion", legalCompletion[locale]);
    contentSlots[`${kind}:${locale}`] = slots;
  }
  const copy = aboutDepthData(locale);
  const slots = (contentSlots[`about:${locale}`] ||= {});
  const add = (field: string, value: string) => {
    slots[`depth-${field}`] = {
      type: "text",
      label: value.slice(0, 90),
      value,
    };
  };
  for (const [field, value] of Object.entries(copy.texts)) add(field, value);
  for (const [i, [title, body]] of copy.capabilities.entries()) {
    add(`practice-${i}-title`, title);
    add(`practice-${i}-body`, body);
  }
  for (const [i, [title, body]] of copy.steps.entries()) {
    add(`step-${i}-title`, title);
    add(`step-${i}-body`, body);
  }
}
