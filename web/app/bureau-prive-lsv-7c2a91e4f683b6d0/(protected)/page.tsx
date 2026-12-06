"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../../../features/catalog/catalog.module.css";

type Item = { id: string; item_type: string; status: string; visibility: string; featured: boolean; translations: { locale: string; title: string; slug: string }[] };
export default function AdminPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { void fetch("/api/admin/catalog").then(async (response) => { if (response.status === 401) { router.replace("/bureau-prive-lsv-7c2a91e4f683b6d0/login"); return; } const result = await response.json() as { items?: Item[]; error?: string }; if (!response.ok) throw new Error(result.error); setItems(result.items ?? []); }).catch((reason) => setError(reason instanceof Error ? reason.message : "Chargement impossible.")).finally(() => setLoading(false)); }, [router]);
  async function logout() { await fetch("/api/admin/session", { method: "DELETE" }); router.replace("/bureau-prive-lsv-7c2a91e4f683b6d0/login"); }
  return <main className={styles.page}><header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL / ADMIN</Link><button className={styles.back} onClick={logout}>Déconnexion</button></header><section className={styles.intro}><p className={styles.eyebrow}>CONTENUS / BROUILLONS &amp; PUBLICATIONS</p><h1>Tableau de bord</h1><p>Les modifications sont enregistrées dans Supabase. Les éléments restent en brouillon tant que tu ne les publies pas.</p></section><div className="admin-actions"><Link className="contact-submit" href="/bureau-prive-lsv-7c2a91e4f683b6d0/catalog/nouveau">Créer une fiche catalogue →</Link><Link className="admin-text-link" href="/bureau-prive-lsv-7c2a91e4f683b6d0/blog">Gérer le Journal</Link><Link className="admin-text-link" href="/bureau-prive-lsv-7c2a91e4f683b6d0/media">Ajouter un média</Link><Link className="admin-text-link" href="/bureau-prive-lsv-7c2a91e4f683b6d0/messages">Messages de contact</Link><Link className="admin-text-link" href="/">Voir le site public</Link></div>{loading ? <p>Chargement des contenus…</p> : error ? <section className={styles.empty}><h2>Administration indisponible</h2><p>{error}</p></section> : items.length ? <section className={styles.results} aria-label="Contenus"><div className="admin-list">{items.map((item) => <article className="admin-row" key={item.id}><div><b>{item.translations.find((translation) => translation.locale === "fr")?.title ?? "Sans titre"}</b><p>{item.item_type} · {item.status} · {item.visibility}</p></div><Link href={`/bureau-prive-lsv-7c2a91e4f683b6d0/catalog/${item.id}`}>Modifier →</Link></article>)}</div></section> : <section className={styles.empty}><h2>Aucun contenu pour le moment</h2><p>Crée une fiche pour commencer. Elle sera gardée en brouillon.</p></section>}</main>;
}
