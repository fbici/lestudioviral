import { cache } from "react";
import { queryPublicRest } from "../../lib/supabase/public";
import { defaultIdentity, normalizeIdentity } from "./identity";
export const getBrandIdentity = cache(async () => {
  const result = await queryPublicRest<{ setting_value: unknown }[]>(
    "site_settings",
    new URLSearchParams({
      select: "setting_value",
      setting_key: "eq.brand.identity",
      is_public: "eq.true",
      limit: "1",
    }),
  );
  return result.data?.[0]
    ? normalizeIdentity(result.data[0].setting_value)
    : defaultIdentity;
});
