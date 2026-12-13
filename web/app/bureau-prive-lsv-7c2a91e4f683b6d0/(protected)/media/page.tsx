"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../../../../components/ui/icon";
import styles from "../../../../features/catalog/catalog.module.css";
type MediaItem = {
  id: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  altText: Record<string, string>;
  createdAt: string;
  url: string;
};
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export default function AdminMediaPage() {
  const router = useRouter();
  const [items, setItems] = useState<MediaItem[]>([]),
    [selectedId, setSelectedId] = useState(""),
    [query, setQuery] = useState(""),
    [kind, setKind] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [showUpload, setShowUpload] = useState(false),
    [notice, setNotice] = useState(""),
    [error, setError] = useState("");
  const [capabilities, setCapabilities] = useState({
      update: false,
      delete: false,
    }),
    [altFr, setAltFr] = useState(""),
    [altEn, setAltEn] = useState(""),
    [dimensions, setDimensions] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const data = (await response.json()) as {
        items?: MediaItem[];
        capabilities?: { update?: boolean; delete?: boolean };
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error || "Médiathèque indisponible.");
      const media = data.items ?? [];
      setItems(media);
      setSelectedId((current) =>
        media.some((item) => item.id === current)
          ? current
          : (media[0]?.id ?? ""),
      );
      setCapabilities({
        update: data.capabilities?.update === true,
        delete: data.capabilities?.delete === true,
      });
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Chargement impossible.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => {
    void load();
  }, [load]);
  const selected = items.find((item) => item.id === selectedId);
  useEffect(() => {
    setAltFr(selected?.altText.fr || "");
    setAltEn(selected?.altText.en || "");
    setDimensions("");
  }, [selected]);
  const filtered = items.filter(
    (item) =>
      (!kind || item.mimeType.startsWith(kind)) &&
      `${item.fileName} ${item.altText.fr || ""}`
        .toLocaleLowerCase("fr")
        .includes(query.toLocaleLowerCase("fr")),
  );
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: new FormData(form),
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const result = (await response.json()) as {
        id?: string;
        error?: string;
        warning?: string;
      };
      if (!response.ok || !result.id)
        throw new Error(result.error || "Téléversement impossible.");
      form.reset();
      await load();
      setSelectedId(result.id);
      setShowUpload(false);
      setNotice(result.warning || "Média importé dans la médiathèque.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Import impossible.");
    } finally {
      setBusy(false);
    }
  }
  async function mutate(method: "PATCH" | "DELETE") {
    if (!selected || !capabilities[method === "PATCH" ? "update" : "delete"])
      return;
    if (
      method === "DELETE" &&
      !window.confirm(
        `Supprimer définitivement « ${selected.fileName} » ? Cette opération doit être refusée par l’API si le fichier est encore utilisé.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        method === "DELETE"
          ? `/api/admin/media?id=${encodeURIComponent(selected.id)}`
          : "/api/admin/media",
        {
          method,
          ...(method === "PATCH"
            ? {
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  id: selected.id,
                  altText: { ...selected.altText, fr: altFr, en: altEn },
                }),
              }
            : {}),
        },
      );
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error || "La modification a été refusée.");
      }
      await load();
      setNotice(
        method === "PATCH"
          ? "Textes alternatifs enregistrés."
          : "Média supprimé.",
      );
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Modification impossible.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={`${styles.page} media-library-page`}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>BIBLIOTHÈQUE / MÉDIAS</p>
        <h1>Médiathèque</h1>
        <p>Un espace pour tous vos visuels, vos films et vos ressources.</p>
      </section>
      <div className="resource-toolbar">
        <label className="admin-search">
          <Icon name="search" width="18" height="18" />
          <span className="sr-only">Rechercher un média</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un fichier…"
          />
        </label>
        <label className="resource-filter">
          <span className="sr-only">Format du fichier</span>
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value)}
          >
            <option value="">Tous les formats</option>
            <option value="image/">Images</option>
            <option value="video/">Vidéos</option>
            <option value="audio/">Audio</option>
            <option value="application/pdf">Documents PDF</option>
          </select>
        </label>
        <button
          className="admin-refresh"
          type="button"
          onClick={() => void load()}
          disabled={loading || busy}
          aria-label="Actualiser les médias"
        >
          <Icon name="history" width="17" height="17" />
        </button>
        <button
          className="contact-submit resource-toolbar__add"
          type="button"
          aria-expanded={showUpload}
          onClick={() => setShowUpload(!showUpload)}
        >
          <Icon name="plus" width="18" height="18" />
          {showUpload ? "Fermer l’import" : "Importer un fichier"}
        </button>
      </div>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="contact-notice contact-notice--success" role="status">
          {notice}
        </p>
      )}
      {showUpload && (
        <form
          className="contact-form admin-editor admin-media-upload media-import-panel"
          onSubmit={upload}
        >
          <label className="admin-field media-import-file">
            <Icon name="upload" width="32" height="32" />
            Choisissez un fichier à importer
            <input
              name="file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,audio/mpeg,audio/ogg,audio/wav,application/pdf"
              required
            />
            <small>Images, vidéo, audio ou PDF · 50 Mo max.</small>
          </label>
          <label className="admin-field">
            Texte alternatif français
            <input name="altFr" maxLength={500} />
          </label>
          <label className="admin-field">
            Texte alternatif anglais
            <input name="altEn" maxLength={500} />
          </label>
          <label className="admin-field">
            ID de fiche catalogue (facultatif)
            <input name="itemId" pattern="[0-9a-fA-F-]{36}" />
          </label>
          <label className="admin-field">
            Rôle du média
            <select name="role" defaultValue="gallery">
              <option value="cover">Couverture</option>
              <option value="gallery">Galerie</option>
              <option value="video">Vidéo</option>
              <option value="audio">Audio</option>
              <option value="document">Document</option>
            </select>
          </label>
          <button className="contact-submit" disabled={busy}>
            {busy ? "Import en cours…" : "Ajouter à la médiathèque"}
          </button>
        </form>
      )}
      {loading ? (
        <p className="admin-loading" role="status">
          Chargement des fichiers…
        </p>
      ) : items.length ? (
        <section className="admin-media-layout">
          <div>
            <p className="media-file-count">{filtered.length} fichier(s)</p>
            <div className="admin-media-grid">
              {filtered.map((item) => (
                <button
                  type="button"
                  className="admin-media-card"
                  aria-pressed={item.id === selectedId}
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                >
                  {item.mimeType.startsWith("image/") ? (
                    <img
                      src={item.url}
                      alt={item.altText.fr || item.fileName}
                      loading="lazy"
                    />
                  ) : (
                    <span className="admin-media-card__placeholder">
                      <Icon
                        name={
                          item.mimeType.startsWith("audio/") ? "inbox" : "file"
                        }
                        width="36"
                        height="36"
                      />
                      {item.mimeType.split("/")[0].toUpperCase()}
                    </span>
                  )}
                  <span>
                    <b>{item.fileName}</b>
                    <small>{(item.fileSize / 1048576).toFixed(1)} Mo</small>
                  </span>
                  {item.id === selectedId && (
                    <i className="media-selected-check">
                      <Icon name="check" width="12" height="12" />
                    </i>
                  )}
                </button>
              ))}
            </div>
            {!filtered.length && (
              <div className="audit-empty">
                <h2>Aucun fichier pour cette recherche</h2>
                <p>Essayez un autre nom ou un autre format.</p>
              </div>
            )}
          </div>
          {selected && (
            <aside className="admin-media-detail">
              <header>
                <p className={styles.eyebrow}>DÉTAILS DU MÉDIA</p>
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Ouvrir le fichier original"
                >
                  ↗
                </a>
              </header>
              {selected.mimeType.startsWith("image/") ? (
                <img
                  key={selected.url}
                  src={selected.url}
                  alt={selected.altText.fr || selected.fileName}
                  onLoad={(event) =>
                    setDimensions(
                      `${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight}`,
                    )
                  }
                />
              ) : selected.mimeType.startsWith("video/") ? (
                <video controls preload="metadata" src={selected.url} />
              ) : selected.mimeType.startsWith("audio/") ? (
                <audio controls preload="none" src={selected.url} />
              ) : (
                <div className="media-document-preview">
                  <Icon name="file" width="48" height="48" />
                  <a href={selected.url} target="_blank" rel="noreferrer">
                    Ouvrir le document ↗
                  </a>
                </div>
              )}
              <h2>{selected.fileName}</h2>
              <dl>
                <div>
                  <dt>Taille</dt>
                  <dd>{(selected.fileSize / 1048576).toFixed(1)} Mo</dd>
                </div>
                {dimensions && (
                  <div>
                    <dt>Dimensions</dt>
                    <dd>{dimensions}</dd>
                  </div>
                )}
                <div>
                  <dt>Format</dt>
                  <dd>{selected.mimeType}</dd>
                </div>
                <div>
                  <dt>Importé le</dt>
                  <dd>
                    {new Date(selected.createdAt).toLocaleDateString("fr-FR")}
                  </dd>
                </div>
              </dl>
              <label>
                Texte alternatif français
                <textarea
                  rows={3}
                  maxLength={500}
                  value={altFr}
                  readOnly={!capabilities.update}
                  onChange={(event) => setAltFr(event.target.value)}
                />
              </label>
              <label>
                Texte alternatif anglais
                <textarea
                  rows={3}
                  maxLength={500}
                  value={altEn}
                  readOnly={!capabilities.update}
                  onChange={(event) => setAltEn(event.target.value)}
                />
              </label>
              <button
                className="admin-secondary media-save-alt"
                type="button"
                disabled={
                  !capabilities.update ||
                  busy ||
                  (altFr === (selected.altText.fr || "") &&
                    altEn === (selected.altText.en || ""))
                }
                onClick={() => void mutate("PATCH")}
              >
                Enregistrer les textes
              </button>
              {!capabilities.update && (
                <p className="admin-data-note">
                  Édition des métadonnées à raccorder côté API.
                </p>
              )}
              <button
                type="button"
                className="media-delete-button"
                disabled={!capabilities.delete || busy}
                title={
                  capabilities.delete
                    ? "Supprimer le fichier"
                    : "Suppression à raccorder côté API"
                }
                onClick={() => void mutate("DELETE")}
              >
                <Icon name="trash" width="18" height="18" />
                Supprimer le fichier
              </button>
              {!capabilities.delete && (
                <p className="admin-data-note">
                  La suppression sera activée lorsque l’API l’autorisera.
                </p>
              )}
            </aside>
          )}
        </section>
      ) : (
        <section className={styles.empty}>
          <Icon name="image" width="38" height="38" />
          <h2>
            {error
              ? "Médiathèque indisponible"
              : "Votre bibliothèque attend ses premiers visuels"}
          </h2>
          <p>Importez un fichier pour commencer à composer votre univers.</p>
        </section>
      )}
    </main>
  );
}
