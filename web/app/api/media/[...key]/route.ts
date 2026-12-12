import { env } from "../../../../lib/worker-env";
import { queryPublicRest } from "../../../../lib/supabase/public";

type Params = { params: Promise<{ key: string[] }> };

export async function GET(_request: Request, { params }: Params) {
  const { key: segments } = await params;
  const key = segments.join("/");
  if (!key || key.split("/").some((segment) => !segment || segment === "." || segment === "..") || !/^[a-zA-Z0-9_./-]+$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  const query = new URLSearchParams({ select: "storage_key,mime_type", storage_key: `eq.${key}`, limit: "1" });
  const allowed = await queryPublicRest<{ storage_key: string; mime_type: string }[]>("media_assets", query);
  if (!allowed.data?.length) return new Response("Not found", { status: 404 });

  const object = await env.MEDIA.get(key);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("Content-Type", allowed.data[0].mime_type);
  headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Content-Security-Policy", "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:");
  return new Response(object.body, { headers });
}
