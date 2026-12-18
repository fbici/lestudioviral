import { validateCreative } from "../../features/creative/schema";
import { contentUrl } from "../../features/site-content/schema";
import { validUuid } from "../uuid";
export function text(value: unknown, max = 20000) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string" || value.length > max)
    throw new Error("Texte invalide ou trop long.");
  return value.trim();
}
export function lines(value: unknown, max = 50): string[] {
  const rows = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split("\n")
      : [];
  if (rows.length > max) throw new Error("Trop d’éléments.");
  return [...new Set(rows.map((v) => text(v, 500)).filter(Boolean))];
}
export function ids(value: unknown): string[] {
  if (
    !Array.isArray(value) ||
    value.length > 100 ||
    value.some((v) => !validUuid(v))
  )
    throw new Error("Identifiants invalides.");
  return [...new Set(value as string[])];
}
export function url(value: unknown) {
  const s = text(value, 1500);
  if (s && !contentUrl(s))
    throw new Error("Lien non sécurisé : utilisez HTTPS ou un chemin local.");
  return s;
}
export function translations(
  body: Record<string, unknown>,
  kind: "catalog" | "service" | "post",
) {
  const input = Array.isArray(body.translations)
    ? body.translations
    : [{ ...body, locale: "fr" }];
  if (!input.length || input.length > 2)
    throw new Error("Traductions invalides.");
  const result = input.map((raw) => {
    if (!raw || typeof raw !== "object")
      throw new Error("Traduction invalide.");
    const t = raw as Record<string, unknown>;
    const title = text(t.title, 180),
      slug = text(t.slug, 180).toLowerCase();
    if (
      !["fr", "en"].includes(String(t.locale)) ||
      title.length < 2 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    )
      throw new Error("Langue, titre ou slug invalide.");
    const fields: Record<string, unknown> = {
      locale: t.locale,
      title,
      slug,
      excerpt: text(t.excerpt, 500),
      description: text(t.description),
      seo_title: text(t.seo_title ?? t.seoTitle, 180),
      seo_description: text(t.seo_description ?? t.seoDescription, 320),
    };
    if (kind === "catalog")
      Object.assign(fields, {
        problem_statement: text(t.problem_statement),
        objectives: text(t.objectives),
        solution: text(t.solution),
        target_audience: text(t.target_audience),
        features: lines(t.features),
      });
    if (kind === "service") fields.benefits = lines(t.benefits);
    if (kind === "post") {
      fields.body = text(t.body, 50000);
      if (String(fields.body).length < 10)
        throw new Error("L’article doit contenir au moins 10 caractères.");
    }
    return fields;
  });
  if (
    new Set(result.map((t) => t.locale)).size !== result.length ||
    !result.some((t) => t.locale === "fr")
  )
    throw new Error(
      "Une version française et des langues distinctes sont requises.",
    );
  return result;
}
export function common(body: Record<string, unknown>, patch = false) {
  const result: Record<string, unknown> = {};
  if (patch) {
    if (!validUuid(body.id)) throw new Error("Identifiant invalide.");
    result.id = body.id;
  }
  const status = body.status ?? "draft";
  if (!["draft", "published", "scheduled", "archived"].includes(String(status)))
    throw new Error("Statut invalide.");
  result.status = status;
  result.featured = body.featured === true;
  if (status === "scheduled") {
    const date = Date.parse(String(body.publishedAt));
    if (!Number.isFinite(date) || date <= Date.now())
      throw new Error("La programmation nécessite une date future.");
    result.publishedAt = new Date(date).toISOString();
  }
  return result;
}
export function validateCatalog(body: Record<string, unknown>, patch = false) {
  const data = {
    ...common(body, patch),
    translations: translations(body, "catalog"),
  } as Record<string, unknown>;
  if (
    !patch &&
    !["project", "product", "creative", "experiment"].includes(
      String(body.type),
    )
  )
    throw new Error("Type invalide.");
  if (!patch) data.type = body.type;
  const visibility = body.visibility ?? "private";
  if (!["public", "private", "unlisted"].includes(String(visibility)))
    throw new Error("Visibilité invalide.");
  if (
    ["published", "scheduled"].includes(String(data.status)) &&
    visibility !== "public"
  )
    throw new Error("Une publication doit être publique.");
  data.visibility = visibility;
  const progress = body.progressStatus ?? "unspecified";
  if (
    !["unspecified", "planned", "in_progress", "paused", "completed"].includes(
      String(progress),
    )
  )
    throw new Error("Avancement invalide.");
  data.progressStatus = progress;
  for (const key of ["startDate", "completionDate"]) {
    const v = text(body[key], 10);
    if (
      v &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(v) ||
        !Number.isFinite(Date.parse(v)) ||
        new Date(v).toISOString().slice(0, 10) !== v)
    )
      throw new Error("Date invalide.");
    data[key] = v;
  }
  if (
    data.startDate &&
    data.completionDate &&
    String(data.completionDate) < String(data.startDate)
  )
    throw new Error("La livraison doit suivre le début.");
  data.productType = text(body.productType, 80) || "digital";
  data.storeKey = body.storeKey ?? "lsv";
  if (!["lsv", "academi-digital"].includes(String(data.storeKey)))
    throw new Error("Boutique invalide.");
  data.coverImageUrl = url(body.coverImageUrl);
  data.purchaseUrl = url(body.purchaseUrl);
  data.availability = body.availability ?? "unavailable";
  if (
    !["available", "coming_soon", "unavailable", "discontinued"].includes(
      String(data.availability),
    )
  )
    throw new Error("Disponibilité invalide.");
  data.priceAmount =
    body.priceAmount === undefined ? "" : text(String(body.priceAmount), 20);
  if (
    data.priceAmount !== "" &&
    (!Number.isFinite(Number(data.priceAmount)) ||
      Number(data.priceAmount) < 0 ||
      !["XOF", "EUR", "USD"].includes(String(body.currency)))
  )
    throw new Error("Prix ou devise invalide.");
  data.currency = body.currency ?? "XOF";
  if (body.categoryIds !== undefined) data.categoryIds = ids(body.categoryIds);
  if (body.technologyIds !== undefined) {
    const selected = ids(body.technologyIds);
    if (selected.length > 30)
      throw new Error("Sélectionnez au maximum 30 technologies.");
    data.technologyIds = selected;
  }
  if (body.technologies !== undefined)
    data.technologies = lines(body.technologies, 30);
  if (body.media !== undefined) {
    if (!Array.isArray(body.media) || body.media.length > 60)
      throw new Error("Galerie invalide.");
    data.media = body.media.map((m: unknown, i: number) => {
      if (!m || typeof m !== "object") throw new Error("Média invalide.");
      const a = m as Record<string, unknown>;
      if (
        !validUuid(a.media_id) ||
        !["cover", "gallery", "video", "audio", "document"].includes(
          String(a.media_role),
        )
      )
        throw new Error("Association média invalide.");
      return {
        media_id: a.media_id,
        media_role: a.media_role,
        sort_order: i,
        caption: {
          fr: text((a.caption as Record<string, unknown>)?.fr, 500),
          en: text((a.caption as Record<string, unknown>)?.en, 500),
        },
      };
    });
  }
  if (body.links !== undefined) {
    if (!Array.isArray(body.links) || body.links.length > 20)
      throw new Error("Liens invalides.");
    data.links = body.links
      .map((v: Record<string, unknown>) => {
        if (!v || typeof v !== "object")
          throw new Error("Lien de projet invalide.");
        const label = text(v.label, 120),
          link = url(v.url);
        if (Boolean(label) !== Boolean(link))
          throw new Error("Chaque lien doit avoir un libellé et une URL.");
        return { label, url: link };
      })
      .filter((v) => v.label && v.url);
  }
  const faq = body.faq ?? [];
  if (!Array.isArray(faq) || faq.length > 30) throw new Error("FAQ invalide.");
  data.faq = faq
    .map((v: Record<string, unknown>) => ({
      question: text(v.question, 300),
      answer: text(v.answer, 5000),
    }))
    .filter((v) => v.question && v.answer);
  if (body.creative !== undefined) {
    data.creative = validateCreative(body.creative);
    if (["published", "scheduled"].includes(String(data.status))) {
      if (
        !(data.translations as { locale: string; description: string }[]).some(
          (t) => t.locale === "fr" && t.description.trim(),
        )
      )
        throw new Error("Ajoutez une description française avant publication.");
      const detail = data.creative as ReturnType<typeof validateCreative>;
      if (["video", "series"].includes(detail.format) && !detail.videoUrl)
        throw new Error(
          "Ajoutez le lien de la vidéo ou de l’épisode 1 avant publication.",
        );
      const media = (data.media || []) as { media_role: string }[];
      if (!media.some((m) => m.media_role === "cover"))
        throw new Error("Ajoutez une image de couverture avant publication.");
      if (
        detail.format === "music" &&
        !media.some((m) => m.media_role === "audio")
      )
        throw new Error("Importez le fichier audio avant publication.");
    }
  }
  return data;
}
