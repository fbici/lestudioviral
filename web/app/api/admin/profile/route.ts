import {
  adminFetch,
  adminJson,
  auditAdminAction,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
  validUuid,
  type AdminContext,
} from "../../../../lib/admin-rest";

type ProfileRow = {
  display_name: string;
  job_title?: string;
  bio?: string;
  avatar_media_id?: string | null;
  created_at: string;
};
type Asset = {
  id: string;
  storage_key: string;
  mime_type: string;
  file_size: number;
};
const images = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const migrationError =
  "Le profil nécessite la migration 202612130011_admin_profiles.sql. Aucun changement n’a été appliqué.";
const ownPath = (auth: AdminContext) =>
  `admin_users?id=eq.${encodeURIComponent(auth.adminId)}&auth_user_id=eq.${encodeURIComponent(auth.authUserId)}`;
function present(row: ProfileRow, avatar?: Asset | null) {
  return {
    displayName: row.display_name,
    jobTitle: row.job_title || "",
    bio: row.bio || "",
    avatarMediaId: row.avatar_media_id || null,
    avatarUrl:
      avatar && images.has(avatar.mime_type)
        ? `/api/media/${avatar.storage_key.split("/").map(encodeURIComponent).join("/")}`
        : "",
    createdAt: row.created_at,
  };
}
async function getAvatar(auth: AdminContext, id: string) {
  const response = await adminFetch(
    auth,
    `media_assets?id=eq.${encodeURIComponent(id)}&select=id,storage_key,mime_type,file_size&limit=1`,
    { cache: "no-store" },
  );
  if (!response.ok) throw Error("Media unavailable");
  return ((await response.json()) as Asset[])[0] || null;
}
export async function GET(request: Request) {
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  try {
    const r = await adminFetch(auth, `${ownPath(auth)}&select=*&limit=1`, {
      cache: "no-store",
    });
    if (!r.ok) throw Error("Profile unavailable");
    const row = ((await r.json()) as ProfileRow[])[0];
    if (!row) return adminJson({ error: "Profil introuvable." }, 404);
    const avatar = row.avatar_media_id
      ? await getAvatar(auth, row.avatar_media_id)
      : null;
    return adminJson({
      profile: present(row, avatar),
      editable: Object.prototype.hasOwnProperty.call(row, "avatar_media_id"),
    });
  } catch {
    return adminJson({ error: "Impossible de charger votre profil." }, 502);
  }
}
export async function PATCH(request: Request) {
  if (!hasSameOrigin(request))
    return adminJson({ error: "Requête refusée." }, 403);
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const body = await readJsonObject(request);
  const fields = new Set(["displayName", "jobTitle", "bio", "avatarMediaId"]);
  if (!body || Object.keys(body).some((key) => !fields.has(key)))
    return adminJson(
      {
        error:
          "Seules les informations de votre propre profil peuvent être modifiées.",
      },
      400,
    );
  const { displayName, jobTitle, bio, avatarMediaId } = body;
  if (
    typeof displayName !== "string" ||
    displayName.trim().length < 2 ||
    displayName.trim().length > 100 ||
    typeof jobTitle !== "string" ||
    jobTitle.trim().length > 120 ||
    typeof bio !== "string" ||
    bio.trim().length > 500 ||
    !(avatarMediaId === null || validUuid(avatarMediaId))
  )
    return adminJson(
      {
        error:
          "Vérifiez le nom (2 à 100 caractères), la fonction (120 maximum), la présentation (500 maximum) et la photo.",
      },
      400,
    );
  try {
    const avatar =
      typeof avatarMediaId === "string"
        ? await getAvatar(auth, avatarMediaId)
        : null;
    if (
      avatarMediaId &&
      (!avatar ||
        !images.has(avatar.mime_type) ||
        Number(avatar.file_size) > 10 * 1024 * 1024)
    )
      return adminJson(
        {
          error:
            "Choisissez une image JPEG, PNG, WebP ou AVIF de 10 Mo maximum dans la médiathèque.",
        },
        400,
      );
    const r = await adminFetch(auth, `${ownPath(auth)}&select=*`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        display_name: displayName.trim(),
        job_title: jobTitle.trim(),
        bio: bio.trim(),
        avatar_media_id: avatarMediaId,
      }),
    });
    if (!r.ok) {
      const failure = (await r.json().catch(() => ({}))) as { code?: string };
      return adminJson(
        {
          error: ["42703", "PGRST204"].includes(failure.code || "")
            ? migrationError
            : "Profil non enregistré. Aucune modification n’a été appliquée.",
        },
        502,
      );
    }
    const row = ((await r.json()) as ProfileRow[])[0];
    if (!row) return adminJson({ error: "Profil introuvable." }, 404);
    const audited = await auditAdminAction(
      auth,
      "profile.update",
      "admin_user",
      auth.adminId,
    );
    return adminJson({
      profile: present(row, avatar),
      ...(!audited
        ? {
            warning:
              "Profil enregistré, mais son entrée d’audit n’a pas pu être créée.",
          }
        : {}),
    });
  } catch {
    return adminJson(
      {
        error:
          "Profil non enregistré ou réponse non reçue. Rechargez votre profil pour vérifier son état avant de réessayer.",
      },
      502,
    );
  }
}
