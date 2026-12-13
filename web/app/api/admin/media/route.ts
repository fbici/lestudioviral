import {
  hasSameOrigin,
  authorizeAdmin,
  readJsonObject,
  validUuid,
  adminFetch,
  auditAdminAction,
} from "../../../../lib/admin-rest";
import { env } from "../../../../lib/worker-env";

const cookieName = "lsv_admin";
const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const allowed = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "application/pdf",
]);
function hasExpectedSignature(type: string, bytes: Uint8Array) {
  const ascii = (start: number, length: number) =>
    String.fromCharCode(...bytes.slice(start, start + length));
  if (type === "image/jpeg")
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return ascii(0, 4) === "\x89PNG";
  if (type === "image/webp")
    return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP";
  if (type === "image/avif")
    return ascii(4, 4) === "ftyp" && ["avif", "avis"].includes(ascii(8, 4));
  if (type === "video/mp4") return ascii(4, 4) === "ftyp";
  if (type === "video/webm")
    return (
      bytes[0] === 0x1a &&
      bytes[1] === 0x45 &&
      bytes[2] === 0xdf &&
      bytes[3] === 0xa3
    );
  if (type === "audio/ogg") return ascii(0, 4) === "OggS";
  if (type === "audio/wav")
    return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE";
  if (type === "audio/mpeg")
    return (
      ascii(0, 3) === "ID3" || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
    );
  if (type === "application/pdf") return ascii(0, 5) === "%PDF-";
  return false;
}
async function authorize(request: Request) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  const url = (
      env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
    )?.replace(/\/$/, ""),
    anon =
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    service =
      env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !anon || !service) return null;
  const userResponse = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
  }).catch(() => null);
  if (!userResponse?.ok) return null;
  const user = (await userResponse.json()) as { id?: string };
  if (!user.id) return null;
  const adminResponse = await fetch(
    `${url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`,
    { headers: { apikey: service, Authorization: `Bearer ${service}` } },
  ).catch(() => null);
  const admins = adminResponse?.ok
    ? ((await adminResponse.json()) as { id: string }[])
    : [];
  return admins[0] ? { url, service, adminId: admins[0].id } : null;
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return json({ error: "Requête refusée." }, 403);
  const auth = await authorize(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 52_500_000)
    return json(
      { error: "Le fichier dépasse la taille maximale de 50 Mo." },
      413,
    );
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (
    !(file instanceof File) ||
    file.size < 1 ||
    file.size > 52_428_800 ||
    !allowed.has(file.type)
  )
    return json({ error: "Format refusé ou fichier supérieur à 50 Mo." }, 400);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasExpectedSignature(file.type, bytes))
    return json(
      { error: "Le contenu du fichier ne correspond pas à son type déclaré." },
      415,
    );
  const key = `uploads/${crypto.randomUUID()}`;
  const cleanName =
    file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "media";
  try {
    await env.MEDIA.put(key, bytes, {
      httpMetadata: { contentType: file.type, contentDisposition: "inline" },
    });
  } catch {
    return json({ error: "Le stockage média n’est pas disponible." }, 503);
  }
  const response = await fetch(`${auth.url}/rest/v1/media_assets`, {
    method: "POST",
    headers: {
      apikey: auth.service,
      Authorization: `Bearer ${auth.service}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      storage_key: key,
      file_name: cleanName,
      mime_type: file.type,
      file_size: file.size,
      alt_text: {
        fr: String(form?.get("altFr") ?? "").slice(0, 500),
        en: String(form?.get("altEn") ?? "").slice(0, 500),
      },
      uploaded_by: auth.adminId,
    }),
  }).catch(() => null);
  if (!response?.ok) {
    await env.MEDIA.delete(key).catch(() => undefined);
    return json(
      { error: "Les métadonnées du fichier n’ont pas pu être enregistrées." },
      502,
    );
  }
  const [asset] = (await response.json()) as { id: string }[];
  const itemId = form?.get("itemId");
  if (typeof itemId === "string" && /^[0-9a-f-]{36}$/i.test(itemId)) {
    const role = form?.get("role");
    const mediaRole = [
      "cover",
      "gallery",
      "video",
      "audio",
      "document",
    ].includes(String(role))
      ? role
      : "gallery";
    const linked = await fetch(`${auth.url}/rest/v1/catalog_item_media`, {
      method: "POST",
      headers: {
        apikey: auth.service,
        Authorization: `Bearer ${auth.service}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        item_id: itemId,
        media_id: asset.id,
        media_role: mediaRole,
      }),
    }).catch(() => null);
    if (!linked?.ok)
      return json(
        {
          id: asset.id,
          warning:
            "Fichier ajouté à la médiathèque, mais non associé à la fiche.",
        },
        201,
      );
  }
  return json({ id: asset.id, key }, 201);
}

export async function GET(request: Request) {
  const auth = await authorize(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const response = await fetch(
    `${auth.url}/rest/v1/media_assets?select=id,storage_key,file_name,mime_type,file_size,alt_text,created_at&order=created_at.desc&limit=100`,
    {
      headers: {
        apikey: auth.service,
        Authorization: `Bearer ${auth.service}`,
      },
    },
  ).catch(() => null);
  if (!response?.ok)
    return json({ error: "Impossible de charger la médiathèque." }, 502);
  const assets = (await response.json()) as {
    id: string;
    storage_key: string;
    file_name: string;
    mime_type: string;
    file_size: number;
    alt_text: Record<string, string>;
    created_at: string;
  }[];
  return json({
    capabilities: { update: true, delete: true },
    items: assets.map((asset) => ({
      id: asset.id,
      fileName: asset.file_name,
      mimeType: asset.mime_type,
      fileSize: Number(asset.file_size),
      altText: asset.alt_text,
      createdAt: asset.created_at,
      url: `/api/media/${asset.storage_key.split("/").map(encodeURIComponent).join("/")}`,
    })),
  });
}

export async function PATCH(request: Request) {
  if (!hasSameOrigin(request)) return json({ error: "Requête refusée." }, 403);
  const auth = await authorizeAdmin(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const body = await readJsonObject(request);
  if (
    !body ||
    !validUuid(body.id) ||
    !body.altText ||
    typeof body.altText !== "object" ||
    Array.isArray(body.altText)
  )
    return json({ error: "Métadonnées invalides." }, 400);
  const values = body.altText as Record<string, unknown>;
  if (
    Object.values(values).some(
      (v) => typeof v !== "string" || v.length > 500,
    ) ||
    Object.keys(values).some((k) => !["fr", "en"].includes(k))
  )
    return json({ error: "Textes alternatifs invalides." }, 400);
  const r = await adminFetch(auth, `media_assets?id=eq.${body.id}&select=id`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ alt_text: values }),
  });
  if (!r.ok) return json({ error: "Métadonnées non enregistrées." }, 502);
  if (!((await r.json()) as unknown[]).length)
    return json({ error: "Média introuvable." }, 404);
  const audited = await auditAdminAction(
    auth,
    "media.update",
    "media_asset",
    body.id,
  );
  return json({
    ok: true,
    ...(!audited
      ? { warning: "Métadonnées enregistrées, mais audit indisponible." }
      : {}),
  });
}
export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return json({ error: "Requête refusée." }, 403);
  const auth = await authorizeAdmin(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!validUuid(id)) return json({ error: "Identifiant invalide." }, 400);
  const r = await adminFetch(auth, "rpc/cms_remove_media", {
    method: "POST",
    body: JSON.stringify({ p_id: id, p_admin: auth.adminId }),
  });
  if (!r.ok) {
    const error = (await r.json().catch(() => ({}))) as { code?: string };
    return json(
      {
        error:
          error.code === "23503"
            ? "Ce média est utilisé. Retirez ses associations et ses références avant de le supprimer."
            : "Suppression refusée. Vérifiez que le média existe et que la migration CMS a été appliquée.",
      },
      409,
    );
  }
  const key = (await r.json()) as string;
  try {
    await env.MEDIA.delete(key);
    return json({ ok: true });
  } catch {
    return json({
      ok: true,
      warning:
        "Métadonnées supprimées. Un objet orphelin non accessible publiquement reste à nettoyer dans R2.",
    });
  }
}
