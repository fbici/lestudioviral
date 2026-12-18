"use client";

import { TechnologyLabel } from "./technology-label";
import { AdminCreativeEditor } from "./admin-creative-editor";
import { resolveProductCover } from "../features/catalog/product-cover";
import { oneRelation } from "../lib/supabase/relation";
import { datetimeInput, datetimePayload } from "../lib/cms/dates";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MediaImageField } from "./media-image-field";
import styles from "../features/catalog/catalog.module.css";
type Translation = {
  locale: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  objectives: string;
  problem_statement: string;
  solution: string;
  features: string[];
  target_audience: string;
  seo_title: string;
  seo_description: string;
};
type Media = {
  sort_order?: number;
  asset?: { storage_key: string; mime_type?: string } | null;
  media_id: string;
  media_role: string;
  caption?: { fr?: string; en?: string };
};
type RecordItem = {
  id: string;
  item_type: string;
  status: string;
  visibility: string;
  featured: boolean;
  progress_status: string;
  start_date: string | null;
  completion_date: string | null;
  published_at: string | null;
  translations: Translation[];
  product: ProductDetails | ProductDetails[] | null;
  media: Media[];
  categories: { category_id: string }[];
  technologies: { technology: { id: string; name: string } }[];
  links: { label: string; url: string }[];
};
type ProductDetails = {
  product_type: string;
  availability: string;
  price_amount: number | null;
  currency: string;
  external_purchase_url: string;
  store_key: string;
  cover_image_url: string;
  faq: { question: string; answer: string }[];
};
export function mediaRoleForMime(mime: string) {
  return mime.startsWith("video/")
    ? "video"
    : mime.startsWith("audio/")
      ? "audio"
      : mime === "application/pdf"
        ? "document"
        : "gallery";
}
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
const blank = (locale: string): Translation => ({
  locale,
  title: "",
  slug: "",
  excerpt: "",
  description: "",
  objectives: "",
  problem_statement: "",
  solution: "",
  features: [],
  target_audience: "",
  seo_title: "",
  seo_description: "",
});
export function AdminCatalogEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [record, setRecord] = useState<RecordItem | null>(null),
    [loading, setLoading] = useState(!!id),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [mediaBusy, setMediaBusy] = useState(false),
    [type, setType] = useState("product"),
    [cover, setCover] = useState(""),
    [progressStatus, setProgressStatus] = useState("unspecified"),
    [media, setMedia] = useState<Media[]>([]),
    [locale, setLocale] = useState("fr"),
    [translations, setTranslations] = useState<Translation[]>([blank("fr")]),
    [faq, setFaq] = useState<{ question: string; answer: string }[]>([]),
    [links, setLinks] = useState<{ label: string; url: string }[]>([]),
    [categories, setCategories] = useState<
      { id: string; translations: { locale: string; name: string }[] }[]
    >([]),
    [selected, setSelected] = useState<string[]>([]),
    [technologyOptions, setTechnologyOptions] = useState<
      { id: string; name: string; slug: string; icon_key?: string | null }[]
    >([]),
    [selectedTechnologyIds, setSelectedTechnologyIds] = useState<string[]>([]),
    [technologyLoading, setTechnologyLoading] = useState(true),
    [technologyError, setTechnologyError] = useState(""),
    [library, setLibrary] = useState<
      { id: string; fileName: string; mimeType: string; url: string }[]
    >([]);
  useEffect(() => {
    let active = true;
    if (id)
      void fetch(`/api/admin/catalog?id=${id}`, { cache: "no-store" })
        .then(async (r) => {
          const d = (await r.json()) as {
            items: RecordItem[];
            id: string;
            error?: string;
          };
          if (!r.ok) throw new Error(d.error);
          const item = d.items?.find((x: RecordItem) => x.id === id);
          if (!item) throw new Error("Fiche introuvable.");
          if (active) {
            setRecord(item);
            setType(item.item_type);
            setProgressStatus(item.progress_status || "unspecified");
            setCover(
              resolveProductCover(
                oneRelation(item.product)?.cover_image_url,
                item.media,
              ) || "",
            );
            setTranslations(item.translations);
            setFaq(oneRelation(item.product)?.faq || []);
            setMedia(item.media || []);
            setSelected(
              item.categories?.map(
                (x: { category_id: string }) => x.category_id,
              ) || [],
            );
            setLinks(item.links || []);
            setSelectedTechnologyIds(
              (item.technologies || []).flatMap((x) =>
                x.technology?.id ? [x.technology.id] : [],
              ),
            );
          }
        })
        .catch((e) => {
          if (active) setError(e.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    void fetch("/api/admin/workspace?resource=categories").then(async (r) => {
      if (r.ok && active)
        setCategories(
          ((await r.json()) as { items: typeof categories }).items || [],
        );
    });
    return () => {
      active = false;
    };
  }, [id]);
  useEffect(() => {
    void loadTechnologies();
  }, []);
  async function loadTechnologies() {
    setTechnologyLoading(true);
    setTechnologyError("");
    try {
      const response = await fetch(
        "/api/admin/workspace?resource=technologies",
        { cache: "no-store" },
      );
      const data = (await response.json()) as {
        items?: typeof technologyOptions;
        error?: string;
      };
      if (!response.ok)
        throw Error(data.error || "Chargement des technologies impossible.");
      setTechnologyOptions(data.items || []);
    } catch (e) {
      setTechnologyError(
        e instanceof Error
          ? e.message
          : "Chargement des technologies impossible.",
      );
    } finally {
      setTechnologyLoading(false);
    }
  }
  function tUpdate(key: keyof Translation, value: string | string[]) {
    setTranslations((current) => {
      const existing =
        current.find((t) => t.locale === locale) || blank(locale);
      return [
        ...current.filter((t) => t.locale !== locale),
        { ...existing, [key]: value },
      ];
    });
  }
  async function assets() {
    setError("");
    try {
      const r = await fetch("/api/admin/media");
      const d = (await r.json()) as { items: typeof library; error?: string };
      if (!r.ok) throw new Error(d.error);
      setLibrary(d.items || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Médiathèque indisponible.");
    }
  }
  async function attach(file?: File) {
    if (!file) return;
    setMediaBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("altFr", file.name);
      const r = await fetch("/api/admin/media", { method: "POST", body: form });
      const d = (await r.json()) as { id: string; error?: string };
      if (!r.ok || !d.id) throw new Error(d.error || "Import impossible.");
      setMedia((old) => [
        ...old,
        {
          media_id: d.id,
          media_role: mediaRoleForMime(file.type),
        },
      ]);
      setNotice("Média importé. Enregistrez la fiche pour l’associer.");
      await assets();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import impossible.");
    } finally {
      setMediaBusy(false);
    }
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const version = translations.filter(
      (t) => t.locale === "fr" || t.title.trim() || t.slug.trim(),
    );
    try {
      const r = await fetch("/api/admin/catalog", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          publishedAt: datetimePayload(values.publishedAt),
          ...(id ? { id } : {}),
          type,
          translations: version,
          featured: values.featured === "on",
          coverImageUrl: cover,
          media,
          categoryIds: selected,
          ...(["project", "experiment"].includes(type)
            ? { technologyIds: selectedTechnologyIds }
            : {
                technologies: String(values.technologies || "")
                  .split("\n")
                  .filter(Boolean),
              }),
          faq,
          links,
        }),
      });
      const d = (await r.json()) as { id: string; error?: string };
      if (!r.ok) throw new Error(d.error || "Enregistrement impossible.");
      if (!id) {
        router.push(`${root}/catalog/${d.id}`);
      } else {
        setNotice(
          "Fiche enregistrée. Les contenus publiés sont visibles après rechargement du site.",
        );
        router.refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  const t = translations.find((x) => x.locale === locale) || blank(locale),
    product = oneRelation(record?.product);
  if (!loading && type === "creative")
    return <AdminCreativeEditor id={id} onTypeChange={setType} />;
  if (loading)
    return (
      <main className={styles.page}>
        <p role="status" className="admin-loading">
          Chargement de la fiche…
        </p>
      </main>
    );
  if (id && !record)
    return (
      <main className={styles.page}>
        <h1>Fiche indisponible</h1>
        <p role="alert">{error}</p>
        <Link href={`${root}/catalog`}>Retour au catalogue</Link>
      </main>
    );
  return (
    <main className={`${styles.page} catalog-editor-page cms-admin-page`}>
      <section className={styles.intro}>
        <h1>{id ? "Modifier la fiche" : "Créer un contenu"}</h1>
        <p>
          Du catalogue à la page publique : informations, médias et publication
          au même endroit.
        </p>
      </section>
      <p className="contact-notice" role="note">
        <strong>Destination publique : </strong>
        {type === "product"
          ? "Boutique et Produits. Pour un ebook, choisissez le type de produit « ebook »."
          : type === "creative"
            ? "Studio, avec les médias de la galerie."
            : "Projets, dans la rubrique correspondante."}{" "}
        Pour apparaître : statut « Publié », visibilité « Publique » et version
        FR renseignée. « À la une » est facultatif.
        {id &&
          " Le type est fixé à la création pour préserver les relations de cette fiche."}
      </p>
      {error && (
        <p role="alert" className="contact-notice contact-notice--error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="contact-notice contact-notice--success">
          {notice}
        </p>
      )}
      <form className="admin-form-layout" onSubmit={save}>
        <fieldset
          disabled={busy || mediaBusy}
          className="admin-panel admin-editor-panel"
        >
          <div className="cms-language-tabs">
            {["fr", "en"].map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={locale === l}
                onClick={() => setLocale(l)}
              >
                {l === "fr" ? "Français" : "English"}
              </button>
            ))}
          </div>
          {locale === "en" && (
            <p>
              La version anglaise est facultative. Renseignez titre et slug pour
              la publier.
            </p>
          )}
          {[
            { key: "title", label: "Titre", max: 180 },
            { key: "slug", label: "Slug", max: 180 },
            { key: "excerpt", label: "Résumé", max: 500 },
            { key: "description", label: "Description", max: 20000 },
            {
              key: "problem_statement",
              label: "Contexte et problématique",
              max: 20000,
            },
            { key: "objectives", label: "Objectifs", max: 20000 },
            { key: "solution", label: "Solution", max: 20000 },
            { key: "target_audience", label: "Public concerné", max: 20000 },
            { key: "seo_title", label: "Titre SEO", max: 180 },
            { key: "seo_description", label: "Description SEO", max: 320 },
          ].map((f) => (
            <label
              className={`admin-field ${f.key === "title" ? "admin-field--title" : ""}`}
              key={f.key}
            >
              {f.label}
              {["title", "slug", "seo_title"].includes(f.key) ? (
                <input
                  value={String(t[f.key as keyof Translation] || "")}
                  maxLength={f.max}
                  required={
                    locale === "fr" && ["title", "slug"].includes(f.key)
                  }
                  pattern={
                    f.key === "slug" ? "[a-z0-9]+(?:-[a-z0-9]+)*" : undefined
                  }
                  onChange={(e) =>
                    tUpdate(f.key as keyof Translation, e.target.value)
                  }
                />
              ) : (
                <textarea
                  rows={f.key === "description" ? 8 : 3}
                  value={String(t[f.key as keyof Translation] || "")}
                  maxLength={f.max}
                  onChange={(e) =>
                    tUpdate(f.key as keyof Translation, e.target.value)
                  }
                />
              )}
            </label>
          ))}
          <label className="admin-field">
            Fonctionnalités / points forts (une ligne par élément)
            <textarea
              rows={4}
              value={(t.features || []).join("\n")}
              onChange={(e) => tUpdate("features", e.target.value.split("\n"))}
            />
          </label>
          <section className="cms-nested-section">
            <h2>Galerie et documents</h2>
            <p>
              Importez des images, vidéos, sons ou PDF puis choisissez leur
              rôle. Ces fichiers deviennent publics après publication. Pour un
              ebook payant, ajoutez sa couverture et son lien d’achat, pas le
              PDF intégral.
            </p>
            <input
              type="file"
              aria-label="Importer dans la galerie"
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,audio/mpeg,audio/ogg,audio/wav,application/pdf"
              onChange={(e) => void attach(e.target.files?.[0])}
            />
            <button
              className="admin-secondary"
              type="button"
              onClick={() => void assets()}
            >
              Choisir dans la médiathèque
            </button>
            {library.length > 0 && (
              <select
                aria-label="Ajouter un média existant"
                value=""
                onChange={(e) => {
                  if (
                    e.target.value &&
                    !media.some((m) => m.media_id === e.target.value)
                  )
                    setMedia([
                      ...media,
                      {
                        media_id: e.target.value,
                        media_role: mediaRoleForMime(
                          library.find((a) => a.id === e.target.value)
                            ?.mimeType || "",
                        ),
                      },
                    ]);
                }}
              >
                <option value="">Sélectionner un fichier…</option>
                {library.map((a) => (
                  <option value={a.id} key={a.id}>
                    {a.fileName}
                  </option>
                ))}
              </select>
            )}
            {media.map((m, i) => (
              <div className="cms-media-row" key={m.media_id + "-" + i}>
                <span>
                  {library.find((a) => a.id === m.media_id)?.fileName ||
                    `Média ${i + 1}`}
                </span>
                <select
                  aria-label={`Rôle du média ${i + 1}`}
                  value={m.media_role}
                  onChange={(e) =>
                    setMedia(
                      media.map((x, j) =>
                        j === i ? { ...x, media_role: e.target.value } : x,
                      ),
                    )
                  }
                >
                  {["cover", "gallery", "video", "audio", "document"].map(
                    (role) => (
                      <option key={role}>{role}</option>
                    ),
                  )}
                </select>
                <button
                  className="admin-secondary"
                  type="button"
                  onClick={() => setMedia(media.filter((_, j) => j !== i))}
                >
                  Retirer
                </button>
              </div>
            ))}
          </section>
          <section className="cms-nested-section">
            <h2>Liens du projet</h2>
            <p>
              Ajoutez le libellé et l’URL publique du projet. Ne renseignez
              aucun lien si le site n’est pas encore disponible ; la page
              d’attente est automatique.
            </p>
            {links.map((link, i) => (
              <div className="cms-item-editor" key={i}>
                <label className="admin-field">
                  Libellé
                  <input
                    value={link.label}
                    required={!!link.url.trim()}
                    maxLength={120}
                    onChange={(e) =>
                      setLinks(
                        links.map((x, j) =>
                          i === j ? { ...x, label: e.target.value } : x,
                        ),
                      )
                    }
                  />
                </label>
                <label className="admin-field">
                  URL HTTPS
                  <input
                    value={link.url}
                    required={!!link.label.trim()}
                    maxLength={1500}
                    placeholder="https://votre-projet.com"
                    onChange={(e) =>
                      setLinks(
                        links.map((x, j) =>
                          i === j ? { ...x, url: e.target.value } : x,
                        ),
                      )
                    }
                  />
                </label>
                <button
                  className="admin-secondary"
                  type="button"
                  onClick={() => setLinks(links.filter((_, j) => j !== i))}
                >
                  Retirer ce lien
                </button>
              </div>
            ))}
            <button
              className="admin-secondary"
              type="button"
              onClick={() => setLinks([...links, { label: "", url: "" }])}
            >
              Ajouter un lien
            </button>
          </section>
          {type === "product" && (
            <section className="cms-nested-section">
              <h2>Questions fréquentes du produit</h2>
              {faq.map((q, i) => (
                <div className="cms-item-editor" key={i}>
                  <label className="admin-field">
                    Question
                    <input
                      value={q.question}
                      onChange={(e) =>
                        setFaq(
                          faq.map((x, j) =>
                            j === i ? { ...x, question: e.target.value } : x,
                          ),
                        )
                      }
                    />
                  </label>
                  <label className="admin-field">
                    Réponse
                    <textarea
                      value={q.answer}
                      onChange={(e) =>
                        setFaq(
                          faq.map((x, j) =>
                            j === i ? { ...x, answer: e.target.value } : x,
                          ),
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="admin-secondary"
                    onClick={() => setFaq(faq.filter((_, j) => i !== j))}
                  >
                    Retirer la question
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setFaq([...faq, { question: "", answer: "" }])}
              >
                Ajouter une question
              </button>
            </section>
          )}
        </fieldset>
        <aside className="editor-sidebar">
          <fieldset disabled={busy || mediaBusy} className="admin-panel">
            <h2>Publication</h2>
            <label className="admin-field">
              Type
              <select
                name="type"
                value={type}
                disabled={!!id}
                onChange={(e) => {
                  setType(e.target.value);
                  if (!id)
                    setProgressStatus(
                      ["project", "experiment"].includes(e.target.value)
                        ? "in_progress"
                        : "unspecified",
                    );
                }}
              >
                <option value="product">Produit / ebook</option>
                <option value="project">Projet</option>
                <option value="creative">Création du studio</option>
                <option value="experiment">Expérimentation</option>
              </select>
            </label>
            <label className="admin-field">
              Statut
              <select name="status" defaultValue={record?.status || "draft"}>
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
                <option value="scheduled">Programmé</option>
                <option value="archived">Archivé</option>
              </select>
            </label>
            <label className="admin-field">
              Date de programmation
              <input
                type="datetime-local"
                name="publishedAt"
                defaultValue={
                  record?.status === "scheduled" && record.published_at
                    ? datetimeInput(record.published_at)
                    : ""
                }
              />
            </label>
            <label className="admin-field">
              Visibilité
              <select
                name="visibility"
                defaultValue={record?.visibility || "private"}
              >
                <option value="private">Privée</option>
                <option value="public">Publique</option>
                <option value="unlisted">Non répertoriée</option>
              </select>
            </label>
            <label className="contact-consent">
              <input
                name="featured"
                type="checkbox"
                defaultChecked={record?.featured}
              />
              Afficher à la une
            </label>
            <button className="contact-submit" disabled={busy || mediaBusy}>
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
          <fieldset disabled={busy || mediaBusy} className="admin-panel">
            <MediaImageField
              label="Image de couverture"
              value={cover}
              onBusy={setMediaBusy}
              onChange={(value, assetId) => {
                setCover(value);
                if (!value)
                  setMedia((old) =>
                    old.filter((m) => m.media_role !== "cover"),
                  );
                if (assetId)
                  setMedia((old) => [
                    ...old.filter(
                      (m) => m.media_role !== "cover" && m.media_id !== assetId,
                    ),
                    { media_id: assetId, media_role: "cover" },
                  ]);
              }}
            />
            {type === "product" && (
              <>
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
                    defaultValue={product?.product_type || "ebook"}
                  />
                </label>
                <label className="admin-field">
                  Lien d’achat HTTPS
                  <input
                    name="purchaseUrl"
                    defaultValue={product?.external_purchase_url || ""}
                  />
                </label>
                <label className="admin-field">
                  Disponibilité
                  <select
                    name="availability"
                    defaultValue={product?.availability || "available"}
                  >
                    {[
                      "available",
                      "coming_soon",
                      "unavailable",
                      "discontinued",
                    ].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label className="admin-field">
                  Prix
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    name="priceAmount"
                    defaultValue={product?.price_amount ?? ""}
                  />
                </label>
                <label className="admin-field">
                  Devise
                  <select
                    name="currency"
                    defaultValue={product?.currency || "XOF"}
                  >
                    {["XOF", "EUR", "USD"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </fieldset>
          <fieldset disabled={busy || mediaBusy} className="admin-panel">
            <h2>Classement et réalisation</h2>
            <label className="admin-field">
              Avancement
              <select
                name="progressStatus"
                value={progressStatus}
                onChange={(e) => setProgressStatus(e.target.value)}
              >
                {[
                  "unspecified",
                  "planned",
                  "in_progress",
                  "paused",
                  "completed",
                ].map((v) => (
                  <option key={v} value={v}>
                    {
                      {
                        unspecified: "Non précisé",
                        planned: "Prévu",
                        in_progress: "En développement",
                        paused: "En pause",
                        completed: "Terminé / en production",
                      }[v]
                    }
                  </option>
                ))}
              </select>
            </label>
            {["project", "experiment"].includes(type) && (
              <p className="contact-notice project-editor-help">
                {["planned", "in_progress", "paused"].includes(progressStatus)
                  ? "Communication en développement : le titre, le résumé et les images sont visibles. La description complète, les objectifs, la solution et les fonctionnalités seront affichés lorsque vous choisirez « Terminé / en production ». Les liens restent enregistrés mais le bouton public ouvre une page d’attente, sans ouvrir votre site de test."
                  : "Communication complète : la description et les images sont affichées. Ajoutez le lien public ci-dessous ; sans lien, le bouton d’accès ouvre une page d’attente."}{" "}
                Les conditions « Publié », « Publique » et date effective
                restent nécessaires.
              </p>
            )}
            <label className="admin-field">
              Début
              <input
                type="date"
                name="startDate"
                defaultValue={record?.start_date || ""}
              />
            </label>
            <label className="admin-field">
              Livraison
              <input
                type="date"
                name="completionDate"
                defaultValue={record?.completion_date || ""}
              />
            </label>
            {["project", "experiment"].includes(type) ? (
              <fieldset className="admin-technology-picker">
                <legend>Technologies utilisées</legend>
                <p>
                  Sélectionnez les langages, outils et technologies réellement
                  utilisés. Ils seront affichés sur la fiche et disponibles dans
                  le filtre public.
                </p>
                {technologyError && (
                  <p
                    className="contact-notice contact-notice--error"
                    role="alert"
                  >
                    {technologyError} Les associations déjà chargées sont
                    conservées.
                  </p>
                )}
                {technologyLoading ? (
                  <p role="status">Chargement des technologies…</p>
                ) : technologyOptions.length === 0 ? (
                  <p>
                    Aucune technologie. Créez-en une depuis « Gérer les
                    technologies », puis actualisez la liste.
                  </p>
                ) : (
                  <div className="admin-technology-options">
                    {technologyOptions.map((tech) => (
                      <label key={tech.id} className="contact-consent">
                        <input
                          type="checkbox"
                          name="technologyIds"
                          value={tech.id}
                          checked={selectedTechnologyIds.includes(tech.id)}
                          onChange={(e) =>
                            setSelectedTechnologyIds((old) =>
                              e.target.checked
                                ? [...old, tech.id]
                                : old.filter((id) => id !== tech.id),
                            )
                          }
                        />
                        <TechnologyLabel technology={tech} />
                      </label>
                    ))}
                  </div>
                )}
                <div className="admin-technology-actions">
                  <Link
                    className="editor-back"
                    href={`${root}/technologies`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Gérer les technologies ↗
                  </Link>
                  <button
                    type="button"
                    className="admin-secondary"
                    onClick={() => void loadTechnologies()}
                    disabled={technologyLoading}
                  >
                    Actualiser la liste
                  </button>
                </div>
              </fieldset>
            ) : (
              <>
                <label className="admin-field">
                  Technologies (une par ligne)
                  <textarea
                    rows={4}
                    name="technologies"
                    defaultValue={
                      record?.technologies
                        ?.map((x) => x.technology.name)
                        .join("\n") || ""
                    }
                  />
                </label>
              </>
            )}
            <h3>Catégories</h3>
            {categories.map((c) => (
              <label className="contact-consent" key={c.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(c.id)}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, c.id]
                        : selected.filter((x) => x !== c.id),
                    )
                  }
                />
                {c.translations?.find((t) => t.locale === "fr")?.name ||
                  "Catégorie"}
              </label>
            ))}
            <Link className="editor-back" href={`${root}/categories`}>
              Gérer les catégories ↗
            </Link>
          </fieldset>
        </aside>
      </form>
    </main>
  );
}
