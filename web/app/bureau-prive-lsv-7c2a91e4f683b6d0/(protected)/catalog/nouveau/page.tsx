"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../../../../../features/catalog/catalog.module.css";

export default function NewCatalogItemPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/catalog", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const result = await response.json() as { id?: string; error?: string };
      if (!response.ok || !result.id) throw new Error(result.error || "Enregistrement impossible.");
      router.push(`/bureau-prive-lsv-7c2a91e4f683b6d0/catalog/${result.id}`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Enregistrement impossible."); }
    finally { setBusy(false); }
  }
  return <main className={styles.page}><header className={styles.header}><Link className={styles.brand} href="/bureau-prive-lsv-7c2a91e4f683b6d0">LE STUDIO VIRAL / ADMIN</Link><Link className={styles.back} href="/bureau-prive-lsv-7c2a91e4f683b6d0">← Tableau de bord</Link></header><section className={styles.intro}><p className={styles.eyebrow}>CATALOGUE / NOUVELLE FICHE</p><h1>Ajouter un contenu</h1><p>Les produits publiés sont présentés sur la page de leur boutique avec un lien direct vers Chariow.</p></section><form className="contact-form admin-editor" onSubmit={submit}><label className="admin-field">Type<select name="type" required defaultValue="product"><option value="product">Produit de boutique</option><option value="project">Projet</option><option value="creative">Création</option><option value="experiment">Expérimentation</option></select></label><label className="admin-field">Boutique<select name="storeKey" defaultValue="lsv"><option value="lsv">Le Studio Viral</option><option value="academi-digital">Academi Digital</option></select></label><label className="admin-field">Nom du produit / titre<input name="title" required minLength={2} maxLength={180} /></label><label className="admin-field">Slug français<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={180} placeholder="nom-du-produit" /></label><label className="admin-field">Description courte<textarea name="excerpt" maxLength={500} rows={3} /></label><label className="admin-field">Description<textarea name="description" maxLength={20000} rows={8} /></label><label className="admin-field">Image de couverture (URL HTTPS)<input name="coverImageUrl" type="url" placeholder="https://…" /></label><label className="admin-field">Lien produit Chariow (URL HTTPS)<input name="purchaseUrl" type="url" placeholder="https://…" /></label><button className="contact-submit" disabled={busy}>{busy ? "Enregistrement…" : "Créer le brouillon"}</button><p className="contact-notice contact-notice--error" role="alert">{error}</p></form></main>;
}
