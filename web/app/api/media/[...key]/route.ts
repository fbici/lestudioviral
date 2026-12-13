import { authorizeAdmin, adminFetch } from "../../../../lib/admin-rest";
import { env } from "../../../../lib/worker-env";
import { queryPublicRest } from "../../../../lib/supabase/public";

type Params = { params: Promise<{ key: string[] }> };

export async function GET(request: Request, { params }: Params) {
  const { key: segments } = await params;
  const key = segments.join("/");
  if (
    !key ||
    key
      .split("/")
      .some((segment) => !segment || segment === "." || segment === "..") ||
    !/^[a-zA-Z0-9_./-]+$/.test(key)
  ) {
    return new Response("Not found", { status: 404 });
  }

  const query = new URLSearchParams({
    select: "storage_key,mime_type",
    storage_key: `eq.${key}`,
    limit: "1",
  });
  const allowed = await queryPublicRest<
    { storage_key: string; mime_type: string }[]
  >("media_assets", query);
  let rows = allowed.data;
  let isPrivate = false;
  if (!rows?.length) {
    const auth = await authorizeAdmin(request);
    if (auth) {
      const response = await adminFetch(auth, `media_assets?${query}`);
      if (response.ok) rows = await response.json();
      isPrivate = true;
    }
  }
  if (!rows?.length) return new Response("Not found", { status: 404 });

  const object = await env.MEDIA.get(key);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("Content-Type", rows[0].mime_type);
  headers.set(
    "Cache-Control",
    isPrivate ? "private, no-store" : "public, max-age=0, must-revalidate",
  );
  headers.set("Vary", "Cookie");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set(
    "Content-Security-Policy",
    "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:",
  );
  return new Response(object.body, { headers });
}
