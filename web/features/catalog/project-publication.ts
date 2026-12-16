import type { CatalogItem } from "./types";
export function isProjectDevelopment(
  item: Pick<CatalogItem, "progress_status">,
): boolean {
  return ["planned", "in_progress", "paused"].includes(item.progress_status);
}
export function isProject(item: Pick<CatalogItem, "item_type">) {
  return item.item_type === "project" || item.item_type === "experiment";
}
export function projectAccessPath(slug: string, locale: "fr" | "en" = "fr") {
  return `${locale === "en" ? "/en/projects" : "/projets"}/${encodeURIComponent(slug)}/access`;
}
