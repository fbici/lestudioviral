"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ClockworkLens } from "../../../components/visuals/clockwork-lens";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfa, setMfa] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/session", {
        method: mfa ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mfa
            ? { code: data.get("code") }
            : { email: data.get("email"), password: data.get("password") },
        ),
      });
      const result = (await response.json()) as {
        error?: string;
        mfaRequired?: boolean;
      };
      if (!response.ok)
        throw new Error(result.error || "Connexion impossible.");
      if (result.mfaRequired) {
        setMfa(true);
        return;
      }
      router.push("/bureau-prive-lsv-7c2a91e4f683b6d0");
      router.refresh();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Connexion impossible.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-login-page">
      <div className="admin-login-page__visual" aria-hidden="true">
        <ClockworkLens />
      </div>
      <header className="admin-login-page__header">
        <Link href="/">LE STUDIO VIRAL</Link>
        <Link href="/">← Site public</Link>
      </header>
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-card__crest">
          <img src="/brand/lsv-crest.jpg" alt="" />
        </div>
        <p className="admin-login-card__eyebrow">
          ESPACE PRIVÉ / ADMINISTRATION
        </p>
        <h1 id="admin-login-title">Accès restreint</h1>
        <p className="admin-login-card__intro">
          Connecte-toi avec le compte administrateur provisionné dans Supabase.
        </p>
        <form className="admin-login-card__form" onSubmit={submit}>
          {mfa ? (
            <label className="admin-field">
              Code de l’application d’authentification
              <input
                name="code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                required
                minLength={6}
                maxLength={6}
                autoFocus
              />
            </label>
          ) : (
            <>
              <label className="admin-field">
                E-mail
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  maxLength={254}
                />
              </label>
              <label className="admin-field">
                Mot de passe
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  maxLength={256}
                />
              </label>
            </>
          )}
          <button className="contact-submit" disabled={busy}>
            {busy ? "Vérification…" : mfa ? "Vérifier le code" : "Se connecter"}
          </button>
          {mfa && (
            <button
              type="button"
              className="admin-secondary"
              onClick={() => {
                setMfa(false);
                setError("");
              }}
            >
              Recommencer la connexion
            </button>
          )}
          <p className="contact-notice contact-notice--error" role="alert">
            {error}
          </p>
        </form>
      </section>
    </main>
  );
}
