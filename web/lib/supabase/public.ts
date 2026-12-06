export function getPublicSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

export async function queryPublicRest<T>(path: string, params: URLSearchParams, preferCount = false) {
  const config = getPublicSupabaseConfig();
  if (!config) return { configured: false as const, data: null, count: 0, error: null };

  const response = await fetch(`${config.url}/rest/v1/${path}?${params.toString()}`, {
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      ...(preferCount ? { Prefer: "count=exact" } : {}),
    },
    cache: "no-store",
  }).catch(() => null);

  if (!response) return { configured: true as const, data: null, count: 0, error: "network" };
  if (!response.ok) {
    console.error("Supabase public query failed", response.status);
    return { configured: true as const, data: null, count: 0, error: "query" };
  }

  const contentRange = response.headers.get("content-range");
  const countPart = contentRange?.split("/")[1];
  const count = countPart && countPart !== "*" ? Number(countPart) : 0;
  const data = await response.json().catch(() => null) as T | null;
  return { configured: true as const, data, count, error: null };
}
