"use client";
import { useEffect, useState, type FormEvent } from "react";
export function AdminSecurity() {
  const [enabled, setEnabled] = useState<boolean | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [setup, setSetup] = useState<{
      factorId: string;
      qr: string;
      secret: string;
    } | null>(null),
    [code, setCode] = useState("");
  useEffect(() => {
    let active = true;
    void fetch("/api/admin/security", { cache: "no-store" })
      .then(async (r) => {
        const d = (await r.json()) as { enabled: boolean; error?: string };
        if (!r.ok) throw Error(d.error);
        if (active) setEnabled(d.enabled);
      })
      .catch(() => {
        if (active)
          setError(
            "Impossible de vérifier la protection de votre compte. Rechargez la page.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  async function action(e?: FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          setup
            ? { action: "verify", factorId: setup.factorId, code }
            : { action: "enroll" },
        ),
      });
      const d = (await r.json()) as {
        factorId: string;
        qr: string;
        secret: string;
        error?: string;
      };
      if (!r.ok) throw Error(d.error || "Opération impossible.");
      if (setup) {
        setEnabled(true);
        setSetup(null);
        setCode("");
      } else setSetup(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de vérification.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="cms-admin-page admin-security">
      <h1>Sécurité & double facteur</h1>
      <p>
        Ajoutez un code temporaire à votre mot de passe. Ce code est produit par
        une application d’authentification, pas envoyé par e-mail.
      </p>
      {error && (
        <p role="alert" className="contact-notice contact-notice--error">
          {error}
        </p>
      )}
      {enabled === null && !error && (
        <p role="status">Vérification du compte…</p>
      )}
      {enabled === true ? (
        <section className="admin-panel">
          <h2>Double facteur actif</h2>
          <p role="status">
            Votre compte exige un code d’authentification à la connexion. Les
            pages privées, les API et les imports de médias vérifient cette
            protection.
          </p>
          <p>
            Conservez une sauvegarde chiffrée de votre application dans un
            endroit sûr. En cas de perte, la récupération nécessite une
            intervention contrôlée du propriétaire du projet Supabase ; aucun
            bouton de désactivation sans vérification n’est exposé ici.
          </p>
        </section>
      ) : (
        enabled === false && (
          <section className="admin-panel">
            <h2>Protéger votre compte</h2>
            <p>
              Avant d’activer : installez une application compatible TOTP et
              prévoyez sa sauvegarde. Le double facteur ne devient actif
              qu’après validation du premier code. Ne partagez jamais le QR code
              ni la clé de configuration.
            </p>
            {!setup ? (
              <button
                className="contact-submit"
                onClick={() => void action()}
                disabled={busy}
              >
                {busy ? "Préparation…" : "Configurer le double facteur"}
              </button>
            ) : (
              <form onSubmit={action}>
                <img
                  className="admin-mfa-qr"
                  src={
                    setup.qr.startsWith("data:image/")
                      ? setup.qr
                      : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(setup.qr)}`
                  }
                  alt="QR code personnel à scanner avec votre application d’authentification"
                />
                <details>
                  <summary>Saisie manuelle de la clé secrète</summary>
                  <code className="admin-mfa-secret">{setup.secret}</code>
                </details>
                <label className="admin-field">
                  Code à six chiffres
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    minLength={6}
                    maxLength={6}
                    required
                  />
                </label>
                <button className="contact-submit" disabled={busy}>
                  {busy ? "Vérification…" : "Activer et vérifier"}
                </button>
                <button
                  className="admin-secondary"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setSetup(null);
                    setCode("");
                  }}
                >
                  Annuler
                </button>
              </form>
            )}
          </section>
        )
      )}
      <section className="admin-panel">
        <h2>Protection complémentaire recommandée</h2>
        <p>
          Pour une barrière indépendante, ajoutez Cloudflare Access devant le
          chemin privé ET /api/admin/*. Une configuration de votre compte et un
          test de récupération sont nécessaires. Ne protégez pas les formulaires
          publics ni les médias publics avec cette règle.
        </p>
        <p>
          Utilisez un mot de passe unique, protégez aussi vos comptes Supabase
          et Cloudflare par double facteur, et désactivez l’inscription publique
          si votre projet ne l’utilise pas.
        </p>
      </section>
    </main>
  );
}
