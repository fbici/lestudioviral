export type BrandIdentity = {
  name: string;
  slogan: string;
  logoUrl: string;
  faviconUrl: string;
  showLogo: boolean;
  watermark: boolean;
  hideName: boolean;
};
export const defaultIdentity: BrandIdentity = {
  name: "Le Studio Viral",
  slogan: "L’innovation prend vie.",
  logoUrl: "/brand/lsv-crest.jpg",
  faviconUrl: "/favicon.ico",
  showLogo: true,
  watermark: false,
  hideName: false,
};
export function safeAssetUrl(value: unknown, fallback = ""): string {
  if (typeof value !== "string" || /[\\\u0000-\u001f]/.test(value))
    return fallback;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : fallback;
  } catch {
    return fallback;
  }
}
export function normalizeIdentity(value: unknown): BrandIdentity {
  const data =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  return {
    name:
      typeof data.name === "string" && data.name.trim()
        ? data.name.trim().slice(0, 80)
        : defaultIdentity.name,
    slogan:
      typeof data.slogan === "string"
        ? data.slogan.slice(0, 180)
        : defaultIdentity.slogan,
    logoUrl: safeAssetUrl(data.logoUrl, defaultIdentity.logoUrl),
    faviconUrl: safeAssetUrl(data.faviconUrl, defaultIdentity.faviconUrl),
    showLogo: data.showLogo !== false,
    watermark: data.watermark === true,
    hideName: data.hideName === true,
  };
}
