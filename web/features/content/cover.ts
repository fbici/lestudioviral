// Resolve only the cover of a publicly visible, already-published article.
// Admin metadata privileges are never used to discover whether a post is public.
type CoverBindings = {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  MEDIA: {
    get: (key: string) => Promise<{ body: ReadableStream | null } | null>;
  };
};
const missing = () =>
  new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });
export async function handleBlogCover(
  id: string,
  env: CoverBindings,
  fetcher: typeof fetch = fetch,
) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))
    return missing();
  const base = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, ""),
    anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !anon)
    return new Response("Temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  async function read<T>(
    table: string,
    query: URLSearchParams,
    key: string,
  ): Promise<T[] | null> {
    const r = await fetcher(`${base}/rest/v1/${table}?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);
    if (!r?.ok) return null;
    const data: unknown = await r.json().catch(() => null);
    return Array.isArray(data) ? (data as T[]) : null;
  }
  const posts = await read<{ id: string; cover_media_id: string | null }>(
    "blog_posts",
    new URLSearchParams({
      select: "id,cover_media_id",
      id: `eq.${id}`,
      status: "eq.published",
      or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
      limit: "1",
    }),
    anon,
  );
  const post = posts?.[0];
  if (!post?.cover_media_id || post.id !== id) return missing();
  // A public post explicitly authorizes this one asset. Draft/library assets
  // are not exposed, even if the media table's public RLS join is incomplete.
  const assets = await read<{
    id: string;
    storage_key: string;
    mime_type: string;
  }>(
    "media_assets",
    new URLSearchParams({
      select: "id,storage_key,mime_type",
      id: `eq.${post.cover_media_id}`,
      limit: "1",
    }),
    env.SUPABASE_SERVICE_ROLE_KEY || anon,
  );
  const asset = assets?.[0];
  if (
    !asset ||
    asset.id !== post.cover_media_id ||
    !/^[a-zA-Z0-9_./-]+$/.test(asset.storage_key) ||
    asset.storage_key.split("/").some((s) => !s || s === "." || s === "..") ||
    !/^image\/(jpeg|png|webp|avif)$/.test(asset.mime_type)
  )
    return missing();
  const object = await env.MEDIA.get(asset.storage_key).catch(() => null);
  if (!object) return missing();
  return new Response(object.body, {
    headers: {
      "Content-Type": asset.mime_type,
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox; default-src 'none'",
    },
  });
}
