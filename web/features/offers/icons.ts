// Persist only these identifiers, never user-provided SVG/HTML.
export const expertiseIcons = [
  { name: "layers", label: "Polyvalent" },
  { name: "code", label: "Développement" },
  { name: "cpu", label: "Intelligence artificielle" },
  { name: "phone", label: "Mobile" },
  { name: "camera", label: "Photo & vidéo" },
  { name: "image", label: "Design & image" },
  { name: "network", label: "Réseaux & connexions" },
  { name: "book", label: "Formation & ressources" },
  { name: "settings", label: "Automatisation" },
  { name: "shield", label: "Sécurité" },
  { name: "users", label: "Conseil & collaboration" },
  { name: "grid", label: "Interfaces" },
] as const;
export type ExpertiseIcon = (typeof expertiseIcons)[number]["name"];
export function isExpertiseIcon(value: unknown): value is ExpertiseIcon {
  return expertiseIcons.some((icon) => icon.name === value);
}
export const expertiseIcon = (value: unknown): ExpertiseIcon =>
  isExpertiseIcon(value) ? value : "layers";
