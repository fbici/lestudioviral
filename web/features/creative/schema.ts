export const creativeKinds = [
  "video",
  "series",
  "music",
  "gallery",
  "edition",
] as const;
export type CreativeKind = (typeof creativeKinds)[number];
export type CreativeDetails = {
  format: CreativeKind;
  video_url: string | null;
  video_url_secondary?: string | null;
  episode_count: number | null;
};
export function socialVideo(
  value: unknown,
): { url: string; platform: "YouTube" | "TikTok" | "Facebook" } | null {
  if (typeof value !== "string" || /[\\\u0000-\u0020]/.test(value)) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password || u.port)
      return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    let platform: "YouTube" | "TikTok" | "Facebook";
    if (["youtube.com", "m.youtube.com", "youtu.be"].includes(host)) {
      if (
        host === "youtu.be"
          ? !/^\/[\w-]{6,}\/?$/.test(u.pathname)
          : !(
              u.pathname === "/watch" &&
              /^[\w-]{6,}$/.test(u.searchParams.get("v") || "")
            ) && !/^\/(shorts|live|embed)\/[\w-]{6,}\/?$/.test(u.pathname)
      )
        return null;
      platform = "YouTube";
    } else if (
      ["tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"].includes(
        host,
      )
    ) {
      if (
        !/^\/@[^/]+\/video\/\d+\/?$/.test(u.pathname) &&
        !(
          ["vm.tiktok.com", "vt.tiktok.com"].includes(host) &&
          u.pathname.length > 2
        ) &&
        !/^\/t\/[\w-]+\/?$/.test(u.pathname)
      )
        return null;
      platform = "TikTok";
    } else if (
      [
        "facebook.com",
        "m.facebook.com",
        "web.facebook.com",
        "fb.watch",
      ].includes(host)
    ) {
      if (
        !(host === "fb.watch" && u.pathname.length > 2) &&
        !u.pathname.includes("/videos/") &&
        !/^\/reel\/\d+/.test(u.pathname) &&
        !/^\/share\/(v|r)\//.test(u.pathname) &&
        !(u.pathname === "/watch/" && u.searchParams.has("v"))
      )
        return null;
      platform = "Facebook";
    } else return null;
    u.hash = "";
    return { url: u.href, platform };
  } catch {
    return null;
  }
}
export function validateCreative(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Informations Studio invalides.");
  const v = value as Record<string, unknown>;
  if (!creativeKinds.includes(v.format as CreativeKind))
    throw new Error("Choisissez le format de la création.");
  const format = v.format as CreativeKind;
  const raw = typeof v.videoUrl === "string" ? v.videoUrl.trim() : "";
  const video = raw ? socialVideo(raw) : null;
  if (raw.length > 1500 || (raw && !video))
    throw new Error(
      "Utilisez le lien HTTPS d’une vidéo YouTube, TikTok ou Facebook.",
    );
  const raw2 = typeof v.videoUrl2 === "string" ? v.videoUrl2.trim() : "";
  const video2 = raw2 ? socialVideo(raw2) : null;
  if (raw2.length > 1500 || (raw2 && !video2))
    throw new Error(
      "Le second lien doit être une vidéo HTTPS YouTube, TikTok ou Facebook.",
    );
  if (raw2 && !video)
    throw new Error("Renseignez d’abord le premier lien vidéo.");
  if (video2 && video?.url === video2.url)
    throw new Error("Les deux liens vidéo doivent être différents.");
  const count =
    v.episodeCount === "" || v.episodeCount == null
      ? null
      : Number(v.episodeCount);
  if (
    format === "series" &&
    (count === null || !Number.isInteger(count) || count < 1 || count > 10000)
  )
    throw new Error("Indiquez le nombre d’épisodes (1 à 10 000).");
  return {
    format,
    videoUrl: format === "video" || format === "series" ? video?.url || "" : "",
    ...(v.videoUrl2 !== undefined
      ? {
          videoUrl2:
            format === "video" || format === "series" ? video2?.url || "" : "",
        }
      : {}),
    episodeCount: format === "series" ? count : null,
  };
}
