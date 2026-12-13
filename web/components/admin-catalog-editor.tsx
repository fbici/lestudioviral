"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "./ui/icon";
import { MarkdownContent, safeContentUrl } from "./markdown-content";
import styles from "../features/catalog/catalog.module.css";
type CatalogRecord = {
  id: string;
  item_type: string;
  status: string;
  visibility: string;
  featured: boolean;
  translations: {
    locale: string;
    title: string;
    slug: string;
    excerpt: string | null;
    description: string | null;
  }[];
  product?: {
    product_type: string;
    availability: string;
    price_amount: number | null;
    currency: string | null;
    external_purchase_url: string | null;
    store_key: string;
    cover_image_url: string | null;
  }[];
};
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export function AdminCatalogEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [record, setRecord] = useState<CatalogRecord | null>(null),
    [loading, setLoading] = useState(!!id),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [type, setType] = useState("product"),
    [cover, setCover] = useState(""),
    [description, setDescription] = useState(""),
    [preview, setPreview] = useState(false);
  useEffect(() => {
    if (!id) return;
    let active = true;
    void fetch(`/api/admin/catalog?id=${encodeURIComponent(id)}`, {
      cache: "no-store",
    })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace(`${root}/login`);
          return;
        }
        const data = (await response.json()) as {
          items?: CatalogRecord[];
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "Chargement impossible.");
        const item = data.items?.find((entry) => entry.id === id);
        if (!item) throw new Error("Fiche introuvable.");
        if (active) {
          setRecord(item);
          setType(item.item_type);
          setCover(item.product?.[0]?.cover_image_url || "");
          setDescription(
            item.translations.find((entry) => entry.locale === "fr")
              ?.description || "",
          );
        }
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error ? reason.message : "Chargement impossible.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, router]);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/admin/catalog", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          ...(id ? { id } : {}),
          featured: values.featured === "on",
        }),
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const data = (await response.json()) as { id?: string; error?: string };
      if (!response.ok || (!id && !data.id))
        throw new Error(data.error || "Enregistrement impossible.");
      router.push(id ? `${root}/catalog` : `${root}/catalog/${data.id}`);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Enregistrement impossible.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <main className={styles.page}>
        <p className="admin-loading" role="status">
          Chargement de la fiche…
        </p>
      </main>
    );
  const translation = record?.translations.find(
      (entry) => entry.locale === "fr",
    ),
    product = record?.product?.[0];
  if (id && (!record || !translation))
    return (
      <main className={styles.page}>
        <section className={styles.intro}>
          <h1>Fiche indisponible</h1>
        </section>
        <p role="alert">
          {error || "La traduction française est introuvable."}
        </p>
        <Link className="admin-secondary" href={`${root}/catalog`}>
          Retour au catalogue
        </Link>
      </main>
    );
  return (
    <main className={`${styles.page} catalog-editor-page`}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>
          CATALOGUE / {id ? "ÉDITION" : "NOUVEAU CONTENU"}
        </p>
        <h1>{id ? "Modifier la fiche" : "Créer un nouveau contenu"}</h1>
        <p>
          Présentez vos projets et vos produits avec le même soin que leur
          conception.
        </p>
      </section>
      <form className="admin-form-layout" onSubmit={save}>
        <section className="admin-panel admin-editor-panel">
          <div className="editor-section-label">
            <span>Informations générales</span>
            <small>FR / FRANÇAIS</small>
          </div>
          <label className="admin-field admin-field--title">
            Titre
            <input
              name="title"
              required
              minLength={2}
              maxLength={180}
              placeholder="Saisir le titre du contenu…"
              defaultValue={translation?.title}
            />
          </label>
          <label className="admin-field">
            Slug
            <input
              name="slug"
              required
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              maxLength={180}
              placeholder="titre-du-contenu"
              defaultValue={translation?.slug}
            />
          </label>
          <label className="admin-field">
            Extrait
            <textarea
              name="excerpt"
              maxLength={500}
              rows={3}
              defaultValue={translation?.excerpt || ""}
            />
          </label>
          <label className="admin-field">
            Description
            <textarea
              name="description"
              maxLength={20000}
              rows={13}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Racontez le projet, sa démarche et ce qui le rend unique."
            />
          </label>
          <button
            className="admin-secondary"
            type="button"
            aria-expanded={preview}
            onClick={() => setPreview(!preview)}
          >
            Aperçu de la description
          </button>
          {preview && (
            <div className="editorial-body-preview">
              <MarkdownContent text={description} />
            </div>
          )}
        </section>
        <aside className="editor-sidebar">
          <section className="admin-panel admin-publish-panel">
            <h2>Publication</h2>
            {id ? (
              <>
                <label className="admin-field">
                  Statut
                  <select
                    name="status"
                    defaultValue={
                      record?.status === "published" ? "published" : "draft"
                    }
                  >
                    <option value="draft">Brouillon</option>
                    <option value="published">Publié</option>
                  </select>
                </label>
                <label className="admin-field">
                  Visibilité
                  <select
                    name="visibility"
                    defaultValue={
                      record?.visibility === "public" ? "public" : "private"
                    }
                  >
                    <option value="private">Privée</option>
                    <option value="public">Publique</option>
                  </select>
                </label>
                <label className="contact-consent">
                  <input
                    type="checkbox"
                    name="featured"
                    defaultChecked={record?.featured}
                  />
                  Mettre à la une
                </label>
              </>
            ) : (
              <p>
                Le contenu sera créé en brouillon privé. Sa publication se fera
                après relecture.
              </p>
            )}
            <button className="contact-submit" disabled={busy}>
              {busy
                ? "Enregistrement…"
                : id
                  ? "Enregistrer les modifications"
                  : "Créer le brouillon"}
            </button>
            <Link href={`${root}/catalog`} className="editor-back">
              Annuler
            </Link>
          </section>
          <section className="admin-panel">
            <h2>Type de contenu</h2>
            <label className="admin-field">
              Type
              <select
                name="type"
                value={type}
                disabled={!!id}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="product">Produit numérique</option>
                <option value="project">Projet</option>
                <option value="creative">Création</option>
                <option value="experiment">Expérimentation</option>
              </select>
            </label>
            {id && (
              <p className="admin-data-note">
                Le type ne change pas après création.
              </p>
            )}
          </section>
          {type === "product" && (
            <>
              <section className="admin-panel catalog-cover-panel">
                <h2>Image à la une</h2>
                <div>
                  {safeContentUrl(cover) ? (
                    <img
                      src={safeContentUrl(cover)!}
                      alt="Aperçu de la couverture"
                    />
                  ) : (
                    <Icon name="image" width="42" height="42" />
                  )}
                </div>
                <label className="admin-field">
                  URL HTTPS de la couverture
                  <input
                    name="coverImageUrl"
                    type="url"
                    pattern="https://.*"
                    value={cover}
                    onChange={(event) => setCover(event.target.value)}
                    placeholder="https://…"
                  />
                </label>
              </section>
              <section className="admin-panel">
                <h2>Boutique &amp; produit</h2>
                <label className="admin-field">
                  Boutique
                  <select
                    name="storeKey"
                    defaultValue={product?.store_key || "lsv"}
                  >
                    <option value="lsv">Le Studio Viral</option>
                    <option value="academi-digital">Academi Digital</option>
                  </select>
                </label>
                <label className="admin-field">
                  Type de produit
                  <input
                    name="productType"
                    maxLength={80}
                    defaultValue={product?.product_type || "digital"}
                  />
                </label>
                <label className="admin-field">
                  Lien d’achat HTTPS
                  <input
                    name="purchaseUrl"
                    type="url"
                    pattern="https://.*"
                    placeholder="https://…"
                    defaultValue={product?.external_purchase_url || ""}
                  />
                </label>
                {id && (
                  <>
                    <label className="admin-field">
                      Disponibilité
                      <select
                        name="availability"
                        defaultValue={product?.availability || "unavailable"}
                      >
                        <option value="available">Disponible</option>
                        <option value="coming_soon">Bientôt disponible</option>
                        <option value="unavailable">Indisponible</option>
                        <option value="discontinued">Retiré</option>
                      </select>
                    </label>
                    <div className="catalog-price-fields">
                      <label className="admin-field">
                        Prix
                        <input
                          name="priceAmount"
                          type="number"
                          min="0"
                          step="0.01"
                          defaultValue={product?.price_amount ?? ""}
                        />
                      </label>
                      <label className="admin-field">
                        Devise
                        <select
                          name="currency"
                          defaultValue={product?.currency || "XOF"}
                        >
                          <option value="XOF">XOF</option>
                          <option value="EUR">EUR</option>
                          <option value="USD">USD</option>
                        </select>
                      </label>
                    </div>
                  </>
                )}
              </section>
            </>
          )}
        </aside>
        {error && (
          <p className="contact-notice contact-notice--error" role="alert">
            {error}
          </p>
        )}
      </form>
    </main>
  );
}
