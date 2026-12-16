import type { Expertise, ExpertiseCategory } from "./repository";

export function shortDescription(
  value: string | null | undefined,
  limit = 140,
) {
  const text = (value || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, "")
    .replace(/[#*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  const boundary = cut.lastIndexOf(" ");
  return (
    (boundary > limit * 0.6 ? cut.slice(0, boundary) : cut).trimEnd() + "…"
  );
}

export type ExpertiseGroup = {
  id: string;
  category: ExpertiseCategory | null;
  items: Expertise[];
  representative: Expertise;
};
// One preview per real category, not the first five offers matched to static
// labels. Featured offers are representatives, never a prerequisite to appear.
export function groupExpertises(items: Expertise[]): ExpertiseGroup[] {
  const groups = new Map<string, ExpertiseGroup>();
  for (const item of items) {
    for (const category of item.categories?.length ? item.categories : [null]) {
      const id = category?.id || "unclassified";
      const group = groups.get(id);
      if (group) {
        if (!group.items.some((entry) => entry.id === item.id))
          group.items.push(item);
        if (!group.representative.featured && item.featured)
          group.representative = item;
      } else
        groups.set(id, { id, category, items: [item], representative: item });
    }
  }
  return [...groups.values()].sort((a, b) => {
    if (!a.category) return 1;
    if (!b.category) return -1;
    return (a.category.sortOrder ?? 0) - (b.category.sortOrder ?? 0);
  });
}

// Keep the home short and avoid showing the same multi-category offer twice.
export function homeExpertiseGroups(items: Expertise[]): ExpertiseGroup[] {
  const groups = groupExpertises(items).sort(
    (a, b) =>
      Number(b.representative.featured) - Number(a.representative.featured),
  );
  const seen = new Set<string>();
  const chosen: ExpertiseGroup[] = [];
  for (const group of groups) {
    const representative =
      group.items.find((item) => !seen.has(item.id) && item.featured) ||
      group.items.find((item) => !seen.has(item.id));
    if (!representative) continue;
    chosen.push({ ...group, representative });
    seen.add(representative.id);
    if (chosen.length === 3) break;
  }
  return chosen;
}
