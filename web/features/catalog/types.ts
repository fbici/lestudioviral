export const catalogTypes = [
  "project",
  "product",
  "creative",
  "experiment",
] as const;
export type CatalogType = (typeof catalogTypes)[number];

export type CatalogTranslation = {
  locale: "fr" | "en";
  title: string;
  slug: string;
  excerpt: string | null;
  description: string | null;
  objectives: string | null;
  problem_statement: string | null;
  solution: string | null;
  features: string[];
  target_audience: string | null;
  seo_title: string | null;
  seo_description: string | null;
};

export type CatalogItem = {
  id: string;
  item_type: CatalogType;
  progress_status:
    | "unspecified"
    | "planned"
    | "in_progress"
    | "paused"
    | "completed";
  featured: boolean;
  start_date: string | null;
  completion_date: string | null;
  translation: CatalogTranslation;
  technologies: {
    id: string;
    name: string;
    slug: string;
    icon_key?: string | null;
  }[];
  categories: { id: string; name: string; slug: string }[];
  links: { id: string; label: string; url: string; link_type: string }[];
  media: {
    url: string;
    mime_type: string;
    alt: string;
    role: string;
    caption: string | null;
  }[];
  product?: {
    store_key: "lsv" | "academi-digital";
    cover_image_url: string | null;
    external_purchase_url: string | null;
  } | null;
};

export type CatalogFilters = {
  locale: "fr" | "en";
  query?: string;
  type?: CatalogType;
  types?: CatalogType[];
  category?: string;
  technology?: string;
  year?: number;
  featured?: boolean;
  progress?: "planned" | "in_progress" | "paused" | "completed";
  page?: number;
  pageSize?: number;
};

export type CatalogPage = {
  items: CatalogItem[];
  total: number;
  page: number;
  pageSize: number;
  configured: boolean;
};
