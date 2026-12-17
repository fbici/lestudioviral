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

  const range = request.headers.get("range");
  let partial: { offset: number; length: number } | undefined;
  let total: number | undefined;
  if (range && !request.headers.has("if-range")) {
    const metadata = await env.MEDIA.head(key);
    if (!metadata) return new Response("Not found", { status: 404 });
    total = metadata.size;
    const match = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!match || (!match[1] && !match[2]))
      return new Response(null, {
        status: 416,
        headers: {
          "Content-Range": `bytes */${total}`,
          "Cache-Control": "no-store",
        },
      });
    let start = match[1]
      ? Number(match[1])
      : Math.max(0, total - Number(match[2]));
    const end = match[1]
      ? match[2]
        ? Math.min(Number(match[2]), total - 1)
        : total - 1
      : total - 1;
    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start > end ||
      start >= total ||
      start < 0
    )
      return new Response(null, {
        status: 416,
        headers: {
          "Content-Range": `bytes */${total}`,
          "Cache-Control": "no-store",
        },
      });
    partial = { offset: start, length: end - start + 1 };
  }
  const object = await env.MEDIA.get(
    key,
    partial ? { range: partial } : undefined,
  );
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
  headers.set("Accept-Ranges", "bytes");
  if (partial) {
    headers.set(
      "Content-Range",
      `bytes ${partial.offset}-${partial.offset + partial.length - 1}/${total}`,
    );
    headers.set("Content-Length", String(partial.length));
  } else if (typeof object.size === "number")
    headers.set("Content-Length", String(object.size));
  return new Response(object.body, { headers, status: partial ? 206 : 200 });
}
