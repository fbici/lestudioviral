"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../../../features/catalog/catalog.module.css";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), password: data.get("password") }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Connexion impossible.");
      router.push("/bureau-prive-lsv-7c2a91e4f683b6d0"); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Connexion impossible."); }
    finally { setBusy(false); }
  }
  return <main className={styles.page}><header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Site public</Link></header><section className={styles.intro}><p className={styles.eyebrow}>ESPACE PRIVÉ</p><h1>Administration</h1><p>Connecte-toi avec le compte administrateur provisionné dans Supabase.</p></section><form className="contact-form admin-login" onSubmit={submit}><label className="admin-field">E-mail<input name="email" type="email" autoComplete="username" required maxLength={254} /></label><label className="admin-field">Mot de passe<input name="password" type="password" autoComplete="current-password" required maxLength={256} /></label><button className="contact-submit" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button><p className="contact-notice contact-notice--error" role="alert">{error}</p></form></main>;
}
