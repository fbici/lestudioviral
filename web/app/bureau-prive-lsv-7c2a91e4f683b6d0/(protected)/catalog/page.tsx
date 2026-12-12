"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../../../../features/catalog/catalog.module.css";

type Item = { id: string; item_type: string; status: string; visibility: string; featured: boolean; updated_at: string; translations: { locale: string; title: string; slug: string }[] };
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";

export default function AdminCatalogPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/catalog", { cache: "no-store" }).then(async (response) => {
      if (response.status === 401) { router.replace(`${root}/login`); return; }
      const result = await response.json() as { items?: Item[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Catalogue indisponible.");
      if (active) setItems(result.items ?? []);
    }).catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Catalogue indisponible."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  const filtered = useMemo(() => items.filter((item) => {
    const translation = item.translations.find((entry) => entry.locale === "fr");
    const matchesText = !query || `${translation?.title ?? ""} ${translation?.slug ?? ""}`.toLocaleLowerCase("fr").includes(query.toLocaleLowerCase("fr"));
    return matchesText && (!type || item.item_type === type) && (!status || item.status === status);
  }), [items, query, status, type]);

  return <main className={styles.page}>
    <section className={styles.intro}><p className={styles.eyebrow}>CATALOGUE / CONTENUS</p><h1>Projets &amp; produits</h1><p>Gérez les fiches du portfolio et les produits numériques.</p></section>
    <div className="admin-actions"><Link className="contact-submit" href={`${root}/catalog/nouveau`}>Nouvelle fiche <span aria-hidden="true">↗</span></Link></div>
    <div className="admin-catalog-filters"><label>Rechercher<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Titre ou slug" /></label><label>Type<select value={type} onChange={(event) => setType(event.target.value)}><option value="">Tous</option><option value="project">Projet</option><option value="product">Produit</option><option value="creative">Création</option><option value="experiment">Expérimentation</option></select></label><label>État<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Tous</option><option value="published">Publié</option><option value="draft">Brouillon</option></select></label></div>
    {error && <p className="contact-notice contact-notice--error" role="alert">{error}</p>}
    {loading ? <p className="admin-loading">Chargement du catalogue…</p> : filtered.length ? <section className="admin-list" aria-label="Fiches du catalogue">
      <div className="admin-table-head"><span>FICHE</span><span>TYPE</span><span>ÉTAT</span><span>MODIFIÉ</span><span>ACTION</span></div>
      {filtered.map((item) => {
        const translation = item.translations.find((entry) => entry.locale === "fr");
        return <article className="admin-row admin-catalog-row" key={item.id}>
          <div><b>{translation?.title || "Sans titre"}</b><p>/{translation?.slug || ""}</p></div>
          <span className="admin-type">{item.item_type === "product" ? "Produit" : item.item_type === "project" ? "Projet" : item.item_type === "creative" ? "Création" : "Expérimentation"}</span>
          <span className={`admin-status admin-status--${item.status}`}>{item.status === "published" ? "Publié" : "Brouillon"}</span>
          <span className="admin-catalog-date">{new Date(item.updated_at).toLocaleDateString("fr-FR")}</span>
          <Link href={`${root}/catalog/${item.id}`}>Modifier <span aria-hidden="true">→</span></Link>
        </article>;
      })}
    </section> : <section className={styles.empty}><h2>{items.length ? "Aucun résultat" : "Catalogue vide"}</h2><p>{items.length ? "Aucune fiche ne correspond à ces filtres." : "Créez une fiche pour commencer."}</p></section>}
  </main>;
}
