import { documentDefaults } from "./defaults";
import { cache } from "react";
import { queryPublicRest } from "../../lib/supabase/public";
import { emptyDocument, validateDocument } from "./schema";
export const getSitePage = cache(async (key: string, locale = "fr") => {
  const result = await queryPublicRest<{ document: unknown }[]>(
    "site_page_publications",
    new URLSearchParams({
      select: "document",
      page_key: `eq.${key}`,
      locale: `eq.${locale}`,
      limit: "1",
    }),
  );
  try {
    return result.data?.[0]
      ? validateDocument(result.data[0].document)
      : documentDefaults(key, locale);
  } catch {
    return documentDefaults(key, locale);
  }
});
