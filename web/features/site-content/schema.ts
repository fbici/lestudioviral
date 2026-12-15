export const pageRegistry = [
  { key: "global", path: "/", label: "Navigation & pied de page" },
  { key: "home", path: "/", label: "Accueil" },
  { key: "about", path: "/a-propos", label: "À propos / CEO" },
  { key: "expertises", path: "/expertises", label: "Expertises" },
  { key: "projects", path: "/projets", label: "Projets" },
  { key: "products", path: "/produits", label: "Produits" },
  { key: "shop", path: "/boutique", label: "Boutique" },
  { key: "studio", path: "/studio", label: "Studio" },
  { key: "blog", path: "/blog", label: "Journal" },
  { key: "contact", path: "/contact", label: "Contact" },
  { key: "legal", path: "/mentions-legales", label: "Mentions légales" },
  { key: "privacy", path: "/confidentialite", label: "Confidentialité" },
  {
    key: "terms",
    path: "/conditions-utilisation",
    label: "Conditions d’utilisation",
  },
  { key: "cookies", path: "/cookies", label: "Cookies & services externes" },
  {
    key: "purchases",
    path: "/informations-achats",
    label: "Achats & prestations",
  },
] as const;
export type SiteSection = {
  id: string;
  type: "text" | "image" | "cards" | "faq" | "cta";
  title: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  linkLabel: string;
  linkUrl: string;
  items: { title: string; body: string }[];
  visible: boolean;
};
export type SiteDocument = {
  elements?: Record<string, string>;
  title: string;
  intro: string;
  sections: SiteSection[];
};
export const emptyDocument: SiteDocument = {
  title: "",
  intro: "",
  sections: [],
};
export function contentUrl(value: unknown, image = false): string {
  if (typeof value !== "string" || /[\\\u0000-\u0020]/.test(value)) return "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}
export function validateDocument(value: unknown): SiteDocument {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Document invalide.");
  const d = value as Record<string, unknown>;
  const str = (v: unknown, max: number) => {
    if (typeof v !== "string" || v.length > max)
      throw new Error("Texte absent ou trop long.");
    return v;
  };
  if (!Array.isArray(d.sections) || d.sections.length > 30)
    throw new Error("30 sections maximum.");
  const elements: Record<string, string> = {};
  if (d.elements !== undefined) {
    if (
      !d.elements ||
      typeof d.elements !== "object" ||
      Array.isArray(d.elements) ||
      Object.keys(d.elements).length > 250
    )
      throw new Error("Champs éditoriaux invalides.");
    for (const [key, value] of Object.entries(d.elements)) {
      if (!/^[a-z0-9-]{1,80}$/.test(key))
        throw new Error("Clé éditoriale invalide.");
      elements[key] = str(value, 15000);
      if (
        (key.startsWith("image-") ||
          key.startsWith("link-") ||
          key.endsWith("-url")) &&
        elements[key] &&
        !contentUrl(elements[key], true)
      )
        throw new Error("Image non sécurisée.");
    }
  }
  return {
    elements,
    title: str(d.title, 180),
    intro: str(d.intro, 1500),
    sections: d.sections.map((raw: unknown) => {
      if (!raw || typeof raw !== "object") throw new Error("Section invalide.");
      const s = raw as Record<string, unknown>;
      if (!["text", "image", "cards", "faq", "cta"].includes(String(s.type)))
        throw new Error("Type de section invalide.");
      if (!Array.isArray(s.items) || s.items.length > 20)
        throw new Error("20 éléments maximum par section.");
      const imageUrl = str(s.imageUrl, 1500),
        linkUrl = str(s.linkUrl, 1500);
      if (
        (imageUrl && !contentUrl(imageUrl, true)) ||
        (linkUrl && !contentUrl(linkUrl))
      )
        throw new Error("Les liens doivent être HTTPS ou locaux.");
      return {
        id: str(s.id, 80),
        type: s.type as SiteSection["type"],
        title: str(s.title, 180),
        body: str(s.body, 15000),
        imageUrl,
        imageAlt: str(s.imageAlt, 500),
        linkLabel: str(s.linkLabel, 100),
        linkUrl,
        visible: s.visible !== false,
        items: s.items.map((v: unknown) => {
          if (!v || typeof v !== "object") throw new Error("Élément invalide.");
          const x = v as Record<string, unknown>;
          return { title: str(x.title, 180), body: str(x.body, 5000) };
        }),
      };
    }),
  };
}
