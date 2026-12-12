"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent as FormEventType } from "react";
import { useRouter } from "next/navigation";
import styles from "../../../../features/catalog/catalog.module.css";

type MediaItem = { id: string; fileName: string; mimeType: string; fileSize: number; altText: Record<string, string>; createdAt: string; url: string };

export default function AdminMediaPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      if (response.status === 401) { router.replace("/bureau-prive-lsv-7c2a91e4f683b6d0/login"); return; }
      const result = await response.json() as { items?: MediaItem[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Médiathèque indisponible.");
      const media = result.items ?? [];
      setItems(media);
      setSelectedId((current) => media.some((item) => item.id === current) ? current : media[0]?.id ?? "");
    } catch (reason) {
      setError(true);
      setNotice(reason instanceof Error ? reason.message : "Médiathèque indisponible.");
    } finally { setLoading(false); }
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  async function upload(event: FormEventType<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError(false);
    setNotice("");
    const data = new FormData(form);
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: data });
      const result = await response.json() as { id?: string; error?: string; warning?: string };
      if (response.status === 401) { router.replace("/bureau-prive-lsv-7c2a91e4f683b6d0/login"); return; }
      if (!response.ok) throw new Error(result.error || "Téléversement impossible.");
      form.reset();
      setNotice(result.warning || "Média enregistré dans la médiathèque.");
      await load();
    } catch (reason) {
      setError(true);
      setNotice(reason instanceof Error ? reason.message : "Téléversement impossible.");
    } finally { setBusy(false); }
  }

  const selected = items.find((item) => item.id === selectedId);

  return <main className={styles.page}>
    <section className={styles.intro}><p className={styles.eyebrow}>MÉDIATHÈQUE / STOCKAGE R2</p><h1>Médiathèque</h1><p>Importez une ressource, puis associez-la à une fiche catalogue. Formats acceptés : JPEG, PNG, WebP, AVIF, MP4, WebM, MP3, OGG, WAV et PDF. Taille maximale : 50 Mo.</p></section>
    <form className="contact-form admin-editor admin-media-upload" onSubmit={upload}>
      <label className="admin-field">Fichier<input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,audio/mpeg,audio/ogg,audio/wav,application/pdf" required /></label>
      <label className="admin-field">Texte alternatif français<input name="altFr" maxLength={500} /></label>
      <label className="admin-field">Texte alternatif anglais<input name="altEn" maxLength={500} /></label>
      <label className="admin-field">ID de fiche catalogue (facultatif)<input name="itemId" inputMode="text" pattern="[0-9a-fA-F-]{36}" /></label>
      <label className="admin-field">Rôle du média<select name="role" defaultValue="gallery"><option value="cover">Couverture</option><option value="gallery">Galerie</option><option value="video">Vidéo</option><option value="audio">Audio</option><option value="document">Document</option></select></label>
      <button className="contact-submit" disabled={busy}>{busy ? "Téléversement…" : "Ajouter un média"}</button>
      {notice && <p className={`contact-notice${error ? " contact-notice--error" : " contact-notice--success"}`} aria-live="polite">{notice}</p>}
    </form>
    <div className="admin-section-heading"><div><span>STOCKAGE R2</span><h2>Fichiers récents</h2></div><button className="admin-refresh" type="button" onClick={() => void load()} disabled={loading}>Actualiser</button></div>
    {loading ? <p className="admin-loading">Chargement des fichiers…</p> : items.length ? <section className="admin-media-layout" aria-label="Fichiers enregistrés">
      <div className="admin-media-grid">{items.map((item) => <button type="button" className="admin-media-card" aria-pressed={item.id === selectedId} key={item.id} onClick={() => setSelectedId(item.id)}>
        {item.mimeType.startsWith("image/") ? <img src={item.url} alt={item.altText.fr || item.fileName} loading="lazy" /> : <span className="admin-media-card__placeholder">{item.mimeType.split("/")[0].toUpperCase()}</span>}
        <span><b>{item.fileName}</b><small>{item.mimeType}</small></span>
      </button>)}</div>
      {selected && <aside className="admin-media-detail" aria-label="Détails du média">
        {selected.mimeType.startsWith("image/") ? <img src={selected.url} alt={selected.altText.fr || selected.fileName} /> : <span className="admin-media-card__placeholder">{selected.mimeType.split("/")[0].toUpperCase()}</span>}
        <p className={styles.eyebrow}>DÉTAILS DU MÉDIA</p><h2>{selected.fileName}</h2>
        <dl><div><dt>Format</dt><dd>{selected.mimeType}</dd></div><div><dt>Taille</dt><dd>{(selected.fileSize / 1024 / 1024).toFixed(1)} Mo</dd></div><div><dt>Ajouté le</dt><dd>{new Date(selected.createdAt).toLocaleDateString("fr-FR")}</dd></div></dl>
        <label>Texte alternatif français<textarea readOnly rows={3} value={selected.altText.fr || "Non renseigné"} /></label>
        <label>Texte alternatif anglais<textarea readOnly rows={3} value={selected.altText.en || "Non renseigné"} /></label>
      </aside>}
    </section> : <section className={styles.empty}><h2>Aucun fichier</h2><p>Les ressources téléversées apparaîtront ici.</p></section>}
  </main>;
}
