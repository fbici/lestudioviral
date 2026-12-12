"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "../../../components/ui/icon";
import styles from "../../../features/catalog/catalog.module.css";

type Item = { id: string; item_type: string; status: string; visibility: string; featured: boolean; translations: { locale: string; title: string; slug: string }[] };
type Message = { id: string; status: string };

const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";

export default function AdminPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch("/api/admin/catalog"),
      fetch("/api/admin/messages"),
    ]).then(async ([catalogResponse, messagesResponse]) => {
      if (catalogResponse.status === 401 || messagesResponse.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const catalog = await catalogResponse.json() as { items?: Item[]; error?: string };
      const inbox = await messagesResponse.json() as { messages?: Message[]; error?: string };
      if (!catalogResponse.ok) throw new Error(catalog.error || "Impossible de charger le catalogue.");
      if (!messagesResponse.ok) throw new Error(inbox.error || "Impossible de charger les messages.");
      if (active) {
        setItems(catalog.items ?? []);
        setMessages(inbox.messages ?? []);
      }
    }).catch((reason) => {
      if (active) setError(reason instanceof Error ? reason.message : "Chargement impossible.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [router]);

  const published = items.filter((item) => item.status === "published").length;
  const drafts = items.filter((item) => item.status === "draft").length;
  const products = items.filter((item) => item.item_type === "product").length;
  const newMessages = messages.filter((message) => message.status === "new").length;

  return (
    <main className={`${styles.page} admin-dashboard`}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>ESPACE PRIVÉ · LE STUDIO VIRAL</p>
        <h1>Vue d’ensemble</h1>
        <p>Un aperçu des contenus et des demandes reçues par le studio.</p>
      </section>
      {error && <p className="contact-notice contact-notice--error" role="alert">{error}</p>}
      <div className="admin-metrics">
        <article><span>CONTENUS</span><b>{loading ? "—" : items.length}</b><small>Projets, créations et produits</small></article>
        <article><span>EN LIGNE</span><b>{loading ? "—" : published}</b><small>Contenus publiés</small></article>
        <article><span>PRODUITS</span><b>{loading ? "—" : products}</b><small>Fiches produit du catalogue</small></article>
        <article><span>À TRAITER</span><b>{loading ? "—" : newMessages}</b><small>Nouvelles demandes de contact</small></article>
      </div>
      <nav className="admin-actions" aria-label="Actions rapides">
        <Link className="contact-submit" href={`${root}/catalog/nouveau`}><Icon name="plus" width="17" height="17" /> Ajouter une fiche</Link>
        <Link className="admin-secondary" href={`${root}/blog/nouveau`}>Nouvel article <Icon name="arrow" width="16" height="16" /></Link>
        <Link className="admin-secondary" href={`${root}/media`}>Ajouter un média <Icon name="upload" width="16" height="16" /></Link>
        <Link className="admin-secondary" href={`${root}/messages`}>Ouvrir les messages <Icon name="arrow" width="16" height="16" /></Link>
      </nav>
      <div className="admin-section-heading">
        <div><span>CONTENU RÉCENT</span><h2>Dernières fiches</h2></div>
        <Link href={`${root}/catalog/nouveau`}>Nouvelle fiche ↗</Link>
      </div>
      {loading ? <p className="admin-loading">Chargement des contenus…</p> : items.length ? (
        <section className={styles.results} aria-label="Contenus récents">
          <div className="admin-list">
            <div className="admin-table-head"><span>CONTENU</span><span>TYPE</span><span>STATUT</span><span>ACTION</span></div>
            {items.slice(0, 8).map((item) => {
              const translation = item.translations.find((entry) => entry.locale === "fr");
              return <article className="admin-row" key={item.id}>
                <div><b>{translation?.title ?? "Sans titre"}</b><p>/{translation?.slug ?? ""}</p></div>
                <span className="admin-type">{item.item_type === "product" ? "Produit" : item.item_type === "project" ? "Projet" : "Création"}</span>
                <span className={`admin-status admin-status--${item.status}`}>{item.status === "published" ? "Publié" : "Brouillon"}</span>
                <Link href={`${root}/catalog/${item.id}`}>Modifier <span aria-hidden="true">→</span></Link>
              </article>;
            })}
          </div>
        </section>
      ) : <section className={styles.empty}><h2>{error ? "Catalogue indisponible" : "Aucun contenu pour le moment"}</h2><p>{error || `Vous avez ${drafts} brouillon(s). Créez une fiche pour commencer.`}</p></section>}
    </main>
  );
}
