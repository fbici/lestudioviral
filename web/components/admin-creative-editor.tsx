"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MediaImageField } from "./media-image-field";
import { oneRelation } from "../lib/supabase/relation";
import { resolveProductCover } from "../features/catalog/product-cover";
import { datetimeInput, datetimePayload } from "../lib/cms/dates";
import {
  socialVideo,
  type CreativeKind,
  type CreativeDetails,
} from "../features/creative/schema";
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
type Translation = {
  locale: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
};
type Media = {
  media_id: string;
  media_role: string;
  asset?: { storage_key: string; mime_type: string };
};
type LibraryAsset = {
  id: string;
  fileName: string;
  mimeType: string;
  url: string;
};
type CreativeRecord = {
  id: string;
  creative: CreativeDetails | CreativeDetails[];
  media: Media[];
  categories?: { category_id: string }[];
  translations: Translation[];
  status: string;
  visibility: string;
  featured: boolean;
  published_at: string | null;
};
type ApiData = {
  id?: string;
  key?: string;
  error?: string;
  items?: CreativeRecord[];
};
const blank = (locale: string): Translation => ({
  locale,
  title: "",
  slug: "",
  excerpt: "",
  description: "",
});
export function AdminCreativeEditor({
  id,
  onTypeChange,
}: {
  id?: string;
  onTypeChange: (type: string) => void;
}) {
  const router = useRouter(),
    [loading, setLoading] = useState(!!id),
    [loadError, setLoadError] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [kind, setKind] = useState<CreativeKind>("video"),
    [translations, setTranslations] = useState<Translation[]>([blank("fr")]),
    [locale, setLocale] = useState("fr"),
    [cover, setCover] = useState(""),
    [media, setMedia] = useState<Media[]>([]),
    [videoUrl, setVideoUrl] = useState(""),
    [videoUrl2, setVideoUrl2] = useState(""),
    [episodes, setEpisodes] = useState(""),
    [status, setStatus] = useState("draft"),
    [visibility, setVisibility] = useState("private"),
    [featured, setFeatured] = useState(false),
    [publishedAt, setPublishedAt] = useState(""),
    [library, setLibrary] = useState<
      { id: string; fileName: string; mimeType: string; url: string }[]
    >([]),
    [legacy, setLegacy] = useState(false),
    [categoryOptions, setCategoryOptions] = useState<
      {
        id: string;
        category_type?: string | null;
        is_active?: boolean;
        translations: { locale: string; name: string }[];
      }[]
    >([]),
    [categoryIds, setCategoryIds] = useState<string[]>([]),
    [categoryError, setCategoryError] = useState("");
  useEffect(() => {
    let active = true;
    void fetch("/api/admin/workspace?resource=categories", {
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok)
          throw Error(
            "Impossible de charger les catégories. Rechargez la page pour modifier le classement.",
          );
        const d = (await r.json()) as { items?: typeof categoryOptions };
        if (active) setCategoryOptions(d.items || []);
      })
      .catch((e) => {
        if (active)
          setCategoryError(
            e instanceof Error ? e.message : "Chargement impossible.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    if (id)
      void fetch(`/api/admin/catalog?id=${id}`)
        .then(async (r) => {
          const d = (await r.json()) as ApiData;
          if (!r.ok) throw Error(d.error || "Chargement impossible.");
          const item = d.items?.find((i: { id: string }) => i.id === id);
          if (!item) throw Error("Fiche introuvable.");
          if (!active) return;
          const detail = oneRelation(
            item.creative as CreativeDetails | CreativeDetails[],
          );
          const files = item.media || [];
          setLegacy(!detail);
          setKind(
            detail?.format ||
              (files.some((m: Media) => m.media_role === "audio")
                ? "music"
                : files.some((m: Media) => m.media_role === "video")
                  ? "video"
                  : files.some((m: Media) => m.media_role === "document")
                    ? "edition"
                    : "gallery"),
          );
          setVideoUrl(detail?.video_url || "");
          setVideoUrl2(detail?.video_url_secondary || "");
          setEpisodes(String(detail?.episode_count || ""));
          setTranslations(item.translations || [blank("fr")]);
          setCover(resolveProductCover(null, files) || "");
          setMedia(files);
          setCategoryIds((item.categories || []).map((c) => c.category_id));
          setStatus(item.status || "draft");
          setVisibility(item.visibility || "private");
          setFeatured(!!item.featured);
          setPublishedAt(
            item.published_at ? datetimeInput(item.published_at) : "",
          );
        })
        .catch((e) => {
          if (active) setLoadError(e.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    return () => {
      active = false;
    };
  }, [id]);
  const t = translations.find((t) => t.locale === locale) || blank(locale);
  function update(key: keyof Translation, value: string) {
    setTranslations((old) => [
      ...old.filter((t) => t.locale !== locale),
      { ...t, [key]: value },
    ]);
  }
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.set("file", file);
      data.set("altFr", file.name);
      const r = await fetch("/api/admin/media", { method: "POST", body: data });
      const d = (await r.json()) as {
        id?: string;
        key: string;
        error?: string;
      };
      if (!r.ok || !d.id) throw Error(d.error || "Import impossible.");
      const role = file.type.startsWith("audio/")
        ? "audio"
        : file.type.startsWith("video/")
          ? "video"
          : file.type === "application/pdf"
            ? "document"
            : "gallery";
      setMedia((old) => [
        ...old.filter((m) => role !== "audio" || m.media_role !== "audio"),
        {
          media_id: d.id!,
          media_role: role,
          asset: { storage_key: d.key, mime_type: file.type },
        },
      ]);
      setNotice("Fichier importé. Enregistrez la création pour le publier.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import impossible.");
    } finally {
      setUploading(false);
    }
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await fetch("/api/admin/catalog", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(id ? { id } : {}),
          type: "creative",
          categoryIds,
          creative: {
            format: kind,
            videoUrl,
            videoUrl2,
            episodeCount: episodes,
          },
          translations: translations.filter(
            (t) => t.locale === "fr" || t.title || t.slug,
          ),
          media: media.map(({ media_id, media_role }) => ({
            media_id,
            media_role,
          })),
          status,
          visibility,
          featured,
          publishedAt: datetimePayload(publishedAt),
        }),
      });
      const d = (await r.json()) as { id: string; error?: string };
      if (!r.ok) throw Error(d.error || "Enregistrement impossible.");
      setNotice(
        "Fiche enregistrée. Rechargez le Studio pour voir la publication.",
      );
      if (!id) router.push(`${root}/catalog/${d.id}`);
      else router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <main className="cms-admin-page">
        <p className="admin-loading">Chargement de la création…</p>
      </main>
    );
  if (loadError)
    return (
      <main className="cms-admin-page">
        <h1>Création indisponible</h1>
        <p role="alert">{loadError}</p>
      </main>
    );
  return (
    <main className="cms-admin-page studio-editor">
      <h1>{id ? "Modifier la création" : "Publier au Studio"}</h1>
      <p role="note" className="contact-notice">
        <strong>Destination publique : Studio.</strong> Un formulaire adapté à
        la musique, aux vidéos et aux séries. Aucun produit ou ebook ne sera
        ajouté au Studio.
      </p>
      {error && (
        <p role="alert" className="contact-notice contact-notice--error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="contact-notice">
          {notice}
        </p>
      )}
      {legacy && (
        <p className="contact-notice">
          Ancienne création : ses médias sont conservés. Choisissez son format
          et complétez les champs nécessaires avant de la republier.
        </p>
      )}
      <form onSubmit={save}>
        <fieldset disabled={busy || uploading} className="admin-panel">
          <label className="admin-field">
            Type de contenu
            <select
              name="type"
              value="creative"
              disabled={!!id}
              onChange={(e) => onTypeChange(e.target.value)}
            >
              <option value="creative">Création du studio</option>
              <option value="project">Projet</option>
              <option value="product">Produit / ebook</option>
              <option value="experiment">Expérimentation</option>
            </select>
          </label>
          <label className="admin-field">
            Format Studio
            <select
              name="creativeFormat"
              value={kind}
              onChange={(e) => setKind(e.target.value as CreativeKind)}
            >
              <option value="video">Vidéo indépendante</option>
              <option value="series">Série vidéo</option>
              <option value="music">Musique / audio</option>
              <option value="gallery">Galerie visuelle</option>
              <option value="edition">Édition / document</option>
            </select>
          </label>
          <div className="cms-locale-tabs">
            {["fr", "en"].map((l) => (
              <button
                type="button"
                key={l}
                aria-pressed={locale === l}
                onClick={() => setLocale(l)}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          {(["title", "slug", "excerpt", "description"] as const).map((key) => (
            <label className="admin-field" key={key}>
              {
                {
                  title: "Titre",
                  slug: "Slug",
                  excerpt: "Résumé",
                  description: "Description",
                }[key]
              }
              {["title", "slug"].includes(key) ? (
                <input
                  value={t[key]}
                  maxLength={key === "title" ? 240 : 180}
                  onChange={(e) => update(key, e.target.value)}
                  required={locale === "fr"}
                />
              ) : (
                <textarea
                  rows={key === "description" ? 6 : 3}
                  value={t[key]}
                  maxLength={key === "description" ? 20000 : 1000}
                  onChange={(e) => update(key, e.target.value)}
                />
              )}
            </label>
          ))}
          {["video", "series"].includes(kind) && (
            <>
              <label className="admin-field">
                {kind === "series" ? "Lien de l’épisode 1" : "Lien de la vidéo"}
                <input
                  name="videoUrl"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  type="url"
                  maxLength={1500}
                  placeholder="https://www.youtube.com/watch?v=…"
                />
              </label>
              <p>
                Liens YouTube, TikTok ou Facebook uniquement. Le visiteur ouvre
                la plateforme ; aucune vidéo ni traceur externe n’est chargé
                automatiquement.
              </p>
              {videoUrl && (
                <p className="studio-link-feedback">
                  {socialVideo(videoUrl)
                    ? `Plateforme : ${socialVideo(videoUrl)!.platform}`
                    : "Ce lien ne correspond pas à une vidéo prise en charge."}
                </p>
              )}
              <label className="admin-field">
                {kind === "series"
                  ? "Autre lien de l’épisode 1 (facultatif)"
                  : "Autre lien de la vidéo (facultatif)"}
                <input
                  name="videoUrl2"
                  value={videoUrl2}
                  onChange={(e) => setVideoUrl2(e.target.value)}
                  type="url"
                  maxLength={1500}
                  placeholder="https://www.tiktok.com/@…/video/…"
                />
              </label>
              <p>
                Proposez la même vidéo sur une deuxième plateforme, par exemple
                YouTube et TikTok. Un seul lien suffit ; le second est
                facultatif.
              </p>
              {videoUrl2 && (
                <p className="studio-link-feedback">
                  {socialVideo(videoUrl2)
                    ? `Deuxième plateforme : ${socialVideo(videoUrl2)!.platform}`
                    : "Ce second lien ne correspond pas à une vidéo prise en charge."}
                </p>
              )}
              {kind === "series" && (
                <>
                  <label className="admin-field">
                    Nombre d’épisodes
                    <input
                      name="episodeCount"
                      type="number"
                      min="1"
                      max="10000"
                      required
                      value={episodes}
                      onChange={(e) => setEpisodes(e.target.value)}
                    />
                  </label>
                  <p>
                    Une seule affiche et une seule fiche pour toute la série.
                    Les liens ouvrent le même épisode 1 ; les autres épisodes se
                    trouvent sur le compte de la plateforme.
                  </p>
                </>
              )}
            </>
          )}
          <MediaImageField
            label={
              kind === "series" ? "Affiche de la série" : "Image de couverture"
            }
            value={cover}
            allowUrl={false}
            onBusy={setUploading}
            onChange={(value, assetId) => {
              setCover(value);
              setMedia((old) => [
                ...old.filter(
                  (m) => m.media_role !== "cover" && m.media_id !== assetId,
                ),
                ...(assetId
                  ? [{ media_id: assetId, media_role: "cover" }]
                  : []),
              ]);
            }}
          />
          {kind === "music" && (
            <section className="cms-nested-section">
              <h2>Fichier audio</h2>
              <p>
                MP3, OGG ou WAV, 50 Mo maximum. Le morceau sera écoutable avec
                un lecteur public, sans lecture automatique.
              </p>
              <input
                type="file"
                aria-label="Importer le morceau audio"
                accept="audio/mpeg,audio/ogg,audio/wav"
                onChange={(e) => void upload(e.target.files?.[0])}
              />
              {media
                .filter((m) => m.media_role === "audio")
                .map((m) => (
                  <audio
                    key={m.media_id}
                    controls
                    preload="none"
                    src={
                      m.asset ? `/api/media/${m.asset.storage_key}` : undefined
                    }
                  />
                ))}
            </section>
          )}
          <section className="cms-nested-section">
            <h2>
              {kind === "music" ? "Médias associés" : "Galerie et documents"}
            </h2>
            <input
              type="file"
              aria-label="Importer dans la galerie"
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,audio/mpeg,audio/ogg,audio/wav,application/pdf"
              onChange={(e) => void upload(e.target.files?.[0])}
            />
            <button
              type="button"
              className="admin-secondary"
              onClick={async () => {
                try {
                  const r = await fetch("/api/admin/media");
                  const d = (await r.json()) as {
                    items: LibraryAsset[];
                    error?: string;
                  };
                  if (!r.ok) throw Error(d.error);
                  setLibrary(d.items || []);
                } catch {
                  setError("Médiathèque indisponible.");
                }
              }}
            >
              Choisir dans la médiathèque
            </button>
            {library.length > 0 && (
              <select
                aria-label="Ajouter un média existant"
                value=""
                onChange={(e) => {
                  const a = library.find((a) => a.id === e.target.value);
                  if (a && !media.some((m) => m.media_id === a.id))
                    setMedia((old) => [
                      ...old,
                      {
                        media_id: a.id,
                        media_role: a.mimeType.startsWith("audio/")
                          ? "audio"
                          : a.mimeType.startsWith("video/")
                            ? "video"
                            : a.mimeType === "application/pdf"
                              ? "document"
                              : "gallery",
                      },
                    ]);
                }}
              >
                <option value="">Sélectionner un fichier…</option>
                {library.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fileName}
                  </option>
                ))}
              </select>
            )}
            {media.map((m, i) => (
              <div className="cms-media-row" key={m.media_id}>
                <span>
                  {library.find((a) => a.id === m.media_id)?.fileName ||
                    `Média ${i + 1}`}
                </span>
                <select
                  aria-label={`Rôle du média ${i + 1}`}
                  value={m.media_role}
                  onChange={(e) =>
                    setMedia((old) =>
                      old.map((x) =>
                        x === m ? { ...x, media_role: e.target.value } : x,
                      ),
                    )
                  }
                >
                  {["cover", "gallery", "audio", "video", "document"].map(
                    (role) => (
                      <option key={role}>{role}</option>
                    ),
                  )}
                </select>
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={() => setMedia((old) => old.filter((x) => x !== m))}
                >
                  Retirer
                </button>
              </div>
            ))}
          </section>
          <section
            className="admin-technology-picker"
            aria-label="Catégories Studio"
          >
            <h2>Catégories Studio</h2>
            <p>
              Pour une vidéo motivationnelle, choisissez le format « Vidéo
              indépendante » ou « Série vidéo » et cochez « Vidéo de motivation
              ». Cette sélection alimente le filtre du Studio public, sans
              classement automatique par titre.
            </p>
            {categoryError && <p role="alert">{categoryError}</p>}
            {!categoryError &&
              !categoryOptions.some(
                (c) => c.category_type === "creative" || !c.category_type,
              ) && (
                <p>
                  Aucune catégorie Studio disponible. Vérifiez la migration 009
                  ou gérez les catégories.
                </p>
              )}
            <div className="admin-technology-options">
              {categoryOptions
                .filter(
                  (c) =>
                    c.category_type === "creative" ||
                    !c.category_type ||
                    categoryIds.includes(c.id),
                )
                .map((c) => (
                  <label className="contact-consent" key={c.id}>
                    <input
                      type="checkbox"
                      checked={categoryIds.includes(c.id)}
                      onChange={(e) =>
                        setCategoryIds((old) =>
                          e.target.checked
                            ? [...old, c.id]
                            : old.filter((id) => id !== c.id),
                        )
                      }
                    />
                    {c.translations.find((t) => t.locale === "fr")?.name ||
                      "Catégorie"}
                    {c.is_active === false ? " (inactive)" : ""}
                  </label>
                ))}
            </div>
            <Link
              className="editor-back"
              href={`${root}/categories`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Gérer les catégories ↗
            </Link>
          </section>
          <label className="admin-field">
            Statut
            <select
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
              <option value="scheduled">Programmé</option>
              <option value="archived">Archivé</option>
            </select>
          </label>
          <label className="admin-field">
            Visibilité
            <select
              name="visibility"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
            >
              <option value="private">Privée</option>
              <option value="public">Publique</option>
              <option value="unlisted">Non répertoriée</option>
            </select>
          </label>
          {status === "scheduled" && (
            <label className="admin-field">
              Date de publication
              <input
                name="publishedAt"
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                required
              />
            </label>
          )}
          <label>
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />{" "}
            À la une
          </label>
          <p>
            Pour publier : titre et slug FR, couverture, statut Publié et
            visibilité Publique. Musique : fichier audio. Vidéo/série : lien
            pris en charge. Une série nécessite son nombre d’épisodes.
          </p>
          <button className="contact-submit" disabled={busy || uploading}>
            {busy
              ? "Enregistrement…"
              : id
                ? "Enregistrer les modifications"
                : "Créer la fiche"}
          </button>
          <Link className="editor-back" href={`${root}/catalog`}>
            Retour au catalogue
          </Link>
        </fieldset>
      </form>
    </main>
  );
}
