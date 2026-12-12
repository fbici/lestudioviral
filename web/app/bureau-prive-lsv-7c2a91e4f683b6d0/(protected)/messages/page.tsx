"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../../../../features/catalog/catalog.module.css";

type Message = { id: string; name: string; email: string; organization: string | null; request_type: string; subject: string; message: string; locale: string; status: string; created_at: string; internal_note: string | null };
const labels: Record<string, string> = { new: "Nouvelle", in_progress: "En cours", resolved: "Résolue", archived: "Archivée", project: "Projet", product: "Produit", partnership: "Partenariat", press: "Presse", other: "Autre" };

export default function AdminMessagesPage() {
  const router = useRouter();
  const [items, setItems] = useState<Message[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [activeId, setActiveId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/messages");
      if (response.status === 401) { router.replace("/bureau-prive-lsv-7c2a91e4f683b6d0/login"); return; }
      const result = await response.json() as { messages?: Message[]; error?: string };
      if (!response.ok) throw new Error(result.error);
      const messages = result.messages ?? [];
      setItems(messages);
      setNotes(Object.fromEntries(messages.map((message) => [message.id, message.internal_note ?? ""])));
      setActiveId((current) => messages.some((message) => message.id === current) ? current : messages[0]?.id ?? "");
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function update(item: Message, status: string, internalNote = notes[item.id] ?? item.internal_note ?? "") {
    const response = await fetch("/api/admin/messages", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, status, internalNote }) });
    if (!response.ok) {
      const result = await response.json() as { error?: string };
      setError(result.error || "Mise à jour impossible.");
      return;
    }
    await load();
  }

  const active = items.find((item) => item.id === activeId);

  return <main className={styles.page}>
    <section className={styles.intro}><p className={styles.eyebrow}>CONTACT / SUIVI DES DEMANDES</p><h1>Boîte de réception</h1><p>Les demandes et coordonnées sont privées et accessibles uniquement à un administrateur connecté.</p></section>
    {error && <p className="contact-notice contact-notice--error" role="alert">{error}</p>}
    {loading ? <p className="admin-loading">Chargement des demandes…</p> : !items.length ? <section className={styles.empty}><h2>Aucune demande</h2><p>Les messages envoyés via le formulaire apparaîtront ici.</p></section> : <section className="admin-inbox-layout">
      <aside className="admin-inbox-list" aria-label="Messages reçus">
        <div className="admin-inbox-list__head"><h2>Messages</h2><span>{items.length}</span></div>
        {items.map((item) => <button type="button" className="admin-inbox-item" aria-current={item.id === activeId ? "true" : undefined} key={item.id} onClick={() => setActiveId(item.id)}>
          <i aria-hidden="true" /><span><b>{item.name}</b><small>{item.subject}</small><em>{new Date(item.created_at).toLocaleDateString(item.locale === "en" ? "en" : "fr-FR")}</em></span>
        </button>)}
      </aside>
      {active && <article className="admin-inbox-detail">
        <header><div><p className={styles.eyebrow}>{labels[active.request_type] ?? active.request_type} · {new Date(active.created_at).toLocaleString(active.locale === "en" ? "en" : "fr-FR")}</p><h2>{active.subject}</h2><p><b>{active.name}</b>{active.organization ? ` · ${active.organization}` : ""} · <a href={`mailto:${encodeURIComponent(active.email)}?subject=${encodeURIComponent(`Re: ${active.subject}`)}`}>{active.email}</a></p></div><label>Statut<select value={active.status} onChange={(event) => void update(active, event.target.value)}><option value="new">Nouvelle</option><option value="in_progress">En cours</option><option value="resolved">Résolue</option><option value="archived">Archivée</option></select></label></header>
        <p className="admin-message__body">{active.message}</p>
        <label className="admin-internal-note">Note interne<textarea maxLength={3000} rows={4} value={notes[active.id] ?? ""} onChange={(event) => setNotes((current) => ({ ...current, [active.id]: event.target.value }))} /></label>
        <button className="admin-secondary" type="button" onClick={() => void update(active, active.status)} disabled={loading}>Enregistrer la note</button>
      </article>}
    </section>}
  </main>;
}
