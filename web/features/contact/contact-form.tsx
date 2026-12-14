"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
        },
      ) => string;
      remove: (widgetId: string) => void;
      reset: (widgetId: string) => void;
    };
  }
}

type Notice = { tone: "success" | "error"; message: string } | null;
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function ContactForm() {
  const captcha = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (!siteKey || !captcha.current) return;
    const mountWidget = () => {
      if (!window.turnstile || !captcha.current || widgetId.current) return;
      widgetId.current = window.turnstile.render(captcha.current, {
        sitekey: siteKey,
        callback: setToken,
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };
    const unmountWidget = () => {
      if (widgetId.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetId.current);
        } catch {
          /* Widget may already be detached. */
        }
        widgetId.current = null;
      }
    };
    const existing = document.getElementById(
      "cf-turnstile-script",
    ) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", mountWidget);
      mountWidget();
      return () => {
        existing.removeEventListener("load", mountWidget);
        unmountWidget();
      };
    }
    const script = document.createElement("script");
    script.id = "cf-turnstile-script";
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", mountWidget);
    document.head.appendChild(script);
    return () => {
      script.removeEventListener("load", mountWidget);
      unmountWidget();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setNotice(null);
    if (!token) {
      setNotice({
        tone: "error",
        message: "Valide le contrôle anti-spam avant l’envoi.",
      });
      return;
    }
    setBusy(true);
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          consent: form.get("consent") === "on",
          turnstileToken: token,
          locale: "fr",
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };
      if (!response.ok || !result.ok)
        throw new Error(result.error || "Le message n’a pas pu être envoyé.");
      formElement.reset();
      setNotice({
        tone: "success",
        message:
          result.message ||
          "Votre message a bien été reçu. Merci pour votre confiance.",
      });
    } catch (error) {
      setNotice({
        tone: "error",
        message:
          error instanceof Error ? error.message : "Une erreur est survenue.",
      });
    } finally {
      setToken("");
      if (widgetId.current && window.turnstile)
        window.turnstile.reset(widgetId.current);
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="contact-fields">
        <label>
          Nom complet
          <input
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={120}
            required
          />
        </label>
        <label>
          Adresse e-mail
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>
        <label>
          Organisation <span>(facultatif)</span>
          <input
            name="organization"
            autoComplete="organization"
            maxLength={160}
          />
        </label>
        <label>
          Type de demande
          <select name="requestType" required defaultValue="">
            <option value="" disabled>
              Choisir une option
            </option>
            <option value="project">Nouveau projet</option>
            <option value="product">Produit</option>
            <option value="partnership">Partenariat</option>
            <option value="press">Presse</option>
            <option value="other">Autre</option>
          </select>
        </label>
        <label className="contact-fields__wide">
          Objet
          <input name="subject" minLength={2} maxLength={180} required />
        </label>
        <label className="contact-fields__wide">
          Message
          <textarea
            name="message"
            rows={6}
            minLength={10}
            maxLength={5000}
            required
          />
        </label>
      </div>
      <label className="contact-consent">
        <input name="consent" type="checkbox" required /> J’accepte que ces
        informations soient utilisées pour répondre à ma demande.
      </label>
      <label className="contact-honeypot" aria-hidden="true">
        Ne pas remplir
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {siteKey ? (
        <div
          className="turnstile-slot"
          ref={captcha}
          aria-label="Vérification anti-spam"
        />
      ) : (
        <p className="contact-unavailable">
          Le formulaire sera disponible après configuration de la vérification
          anti-spam.
        </p>
      )}
      <p className="contact-direct">
        Vous préférez votre messagerie ?{" "}
        <a href="mailto:lestudioviral@gmail.com">lestudioviral@gmail.com ↗</a>
      </p>
      <button
        className="contact-submit"
        type="submit"
        disabled={busy || !siteKey || !token}
      >
        {busy ? "Envoi en cours…" : "Envoyer le message"}
        <span aria-hidden="true">↗</span>
      </button>
      <p
        className={`contact-notice${notice ? ` contact-notice--${notice.tone}` : ""}`}
        aria-live="polite"
        role="status"
      >
        {notice?.message ?? ""}
      </p>
    </form>
  );
}
