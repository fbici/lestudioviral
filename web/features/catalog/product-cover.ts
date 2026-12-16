import { contentUrl } from "../site-content/schema";
export type ProductMedia = {
  media_role: string;
  sort_order?: number;
  asset?: { storage_key: string; mime_type?: string } | null;
};
// Only real image attachments from this product; no synthetic cover or PDF.
export function productCoverCandidates(
  value: unknown,
  media: ProductMedia[] = [],
): string[] {
  const explicit = contentUrl(value, true);
  const images = media.filter(
    (m) =>
      m.asset &&
      (m.asset.mime_type?.startsWith("image/") ||
        (!m.asset.mime_type &&
          /\.(png|jpe?g|webp|avif)$/i.test(m.asset.storage_key))) &&
      ["cover", "gallery"].includes(m.media_role),
  );
  images.sort(
    (a, b) =>
      Number(b.media_role === "cover") - Number(a.media_role === "cover") ||
      (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );
  return [
    ...new Set(
      [
        explicit,
        ...images.map(
          (m) =>
            `/api/media/${m.asset!.storage_key.split("/").map(encodeURIComponent).join("/")}`,
        ),
      ].filter(Boolean),
    ),
  ];
}
export function resolveProductCover(
  value: unknown,
  media: ProductMedia[] = [],
): string | null {
  return productCoverCandidates(value, media)[0] || null;
}
