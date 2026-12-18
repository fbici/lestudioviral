import {
  adminFetch,
  adminJson,
  authorizeAdmin,
} from "../../../../../lib/admin-rest";

export async function GET(request: Request) {
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  try {
    const groups = {
      products: "eq.product",
      projects: "in.(project,experiment)",
      studio: "eq.creative",
    };
    const counts = await Promise.all(
      Object.entries(groups).map(async ([key, filter]) => {
        const params = new URLSearchParams({
          select: "id",
          item_type: filter,
          limit: "0",
        });
        const response = await adminFetch(auth, `catalog_items?${params}`, {
          headers: { Prefer: "count=exact" },
          cache: "no-store",
        });
        const match = response.headers.get("content-range")?.match(/\/(\d+)$/);
        if (!response.ok || !match) throw new Error("Count unavailable");
        const count = Number(match[1]);
        if (!Number.isSafeInteger(count)) throw new Error("Invalid count");
        return [key, count];
      }),
    );
    return adminJson({ stats: Object.fromEntries(counts) });
  } catch {
    return adminJson(
      { error: "Les compteurs sont momentanément indisponibles." },
      502,
    );
  }
}
