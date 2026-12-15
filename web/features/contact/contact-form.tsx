"use client";

import { type Locale } from "../../lib/i18n";
import { translator, localizedPath } from "../../lib/i18n";
import { FormEvent, useEffect, useRef, useState } from "react";
declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme: "dark";
          action: "contact";
          language: "fr" | "en";
          size: "compact" | "flexible";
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
type Notice = {
  tone: "success" | "error";
  message: string;
  code?: string;
} | null;
export function ContactForm({
  siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "",
  locale = "fr",
}: {
  siteKey?: string;
  locale?: Locale;
}) {
  const t = translator(locale);
  const pending = useRef(false);
  const captcha = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [token, setToken] = useState("");
  const [captchaState, setCaptchaState] = useState<
    "loading" | "ready" | "error" | "expired"
  >("loading");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  useEffect(() => {
    setNotice(null);
  }, [locale]);
  useEffect(() => {
    if (!siteKey || !captcha.current) return;
    setCaptchaState("loading");
    const failed = () => {
      setToken("");
      setCaptchaState("error");
    };
    const timer = window.setTimeout(() => {
      setCaptchaState((current) => (current === "ready" ? current : "error"));
    }, 15000);
    const mountWidget = () => {
      if (!window.turnstile || !captcha.current || widgetId.current) return;
      try {
        widgetId.current = window.turnstile.render(captcha.current, {
          sitekey: siteKey,
          theme: "dark",
          action: "contact",
          language: locale,
          size: captcha.current.clientWidth < 300 ? "compact" : "flexible",
          callback: (value) => {
            setToken(value);
            setCaptchaState("ready");
            setNotice((current) =>
              current?.tone === "error" &&
              ["captcha_invalid", "captcha_expired"].includes(
                current.code || "",
              )
                ? null
                : current,
            );
          },
          "expired-callback": () => {
            setToken("");
            setCaptchaState("expired");
          },
          "error-callback": failed,
        });
      } catch {
        failed();
      }
    };
    const unmountWidget = () => {
      window.clearTimeout(timer);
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
      existing.addEventListener("error", failed);
      mountWidget();
      return () => {
        existing.removeEventListener("load", mountWidget);
        existing.removeEventListener("error", failed);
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
    script.addEventListener("error", failed);
    document.head.appendChild(script);
    return () => {
      script.removeEventListener("load", mountWidget);
      script.removeEventListener("error", failed);
      unmountWidget();
    };
  }, [siteKey, captchaAttempt, locale]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const formElement = event.currentTarget;
    setNotice(null);
    if (!token) {
      setNotice({
        tone: "error",
        message: t("Validez le contrôle anti-spam avant l’envoi."),
      });
      return;
    }
    pending.current = true;
    setBusy(true);
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": locale,
        },
        body: JSON.stringify({
          ...payload,
          consent: form.get("consent") === "on",
          turnstileToken: token,
          locale: locale,
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        code?: string;
      };
      if (!response.ok || !result.ok) {
        setNotice({
          tone: "error",
          message: result.error || t("Le message n’a pas pu être envoyé."),
          code: result.code,
        });
        return;
      }
      formElement.reset();
      setNotice({
        tone: "success",
        message:
          result.message ||
          t("Votre message a bien été reçu. Merci pour votre confiance."),
      });
    } catch (error) {
      setNotice({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : t("Une erreur est survenue."),
      });
    } finally {
      setToken("");
      if (widgetId.current && window.turnstile) {
        try {
          window.turnstile.reset(widgetId.current);
        } catch {
          setCaptchaState("error");
        }
      }
      pending.current = false;
      setBusy(false);
    }
  }
  const serverBlocked = notice?.code === "captcha_configuration";
  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="contact-fields">
        <label>
          {t("Nom complet")}
          <input
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={120}
            required
            placeholder={t("Votre nom")}
          />
        </label>
        <label>
          {t("Adresse e-mail")}
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="vous@exemple.com"
            maxLength={254}
            required
          />
        </label>
        <label>
          <span className="contact-field-label">
            {t("Organisation")}
            <small>{t("(facultatif)")}</small>
          </span>
          <input
            name="organization"
            autoComplete="organization"
            placeholder={t("Entreprise ou collectif")}
            maxLength={160}
          />
        </label>
        <label>
          {t("Type de demande")}
          <select name="requestType" required defaultValue="">
            <option value="" disabled>
              {t("Choisir une option")}
            </option>
            <option value="project">{t("Nouveau projet")}</option>
            <option value="product">{t("Produit")}</option>
            <option value="partnership">{t("Partenariat")}</option>
            <option value="press">{t("Presse")}</option>
            <option value="other">{t("Autre")}</option>
          </select>
        </label>
        <label className="contact-fields__wide">
          {t("Objet")}
          <input
            name="subject"
            minLength={2}
            maxLength={180}
            placeholder={t("De quoi souhaitez-vous parler ?")}
            required
          />
        </label>
        <label className="contact-fields__wide">
          Message
          <textarea
            name="message"
            placeholder={t(
              "Présentez votre idée, vos besoins et votre calendrier…",
            )}
            rows={5}
            minLength={10}
            maxLength={5000}
            required
          />
        </label>
      </div>
      <label className="contact-consent">
        <input name="consent" type="checkbox" required />
        <span>
          {t(
            "J’accepte que ces informations soient utilisées pour répondre à ma demande.",
          )}
        </span>
      </label>
      <p className="contact-privacy-link">
        <a href={localizedPath("/confidentialite", locale)}>
          {locale === "en"
            ? "How your enquiry data is used ↗"
            : "Comment les données de votre demande sont utilisées ↗"}
        </a>
      </p>
      <label className="contact-honeypot" aria-hidden="true">
        {t("Ne pas remplir")}
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="contact-verification">
        {siteKey ? (
          <>
            <div
              className="turnstile-slot"
              ref={captcha}
              aria-label={t("Vérification anti-spam")}
            />
            <p className="contact-verification__status" aria-live="polite">
              {serverBlocked
                ? t(
                    "La vérification du navigateur a réussi, mais la configuration serveur doit être corrigée par le studio.",
                  )
                : token
                  ? t(
                      "Vérification effectuée. Vous pouvez envoyer votre message.",
                    )
                  : captchaState === "expired"
                    ? t("La vérification a expiré. Relancez-la avant l’envoi.")
                    : captchaState === "error"
                      ? t(
                          "Le contrôle anti-spam n’a pas pu se charger. Autorisez challenges.cloudflare.com, puis réessayez.",
                        )
                      : t("Vérification anti-spam en cours…")}
            </p>
            {(captchaState === "error" || captchaState === "expired") &&
              !token && (
                <button
                  type="button"
                  className="contact-captcha-retry"
                  onClick={() => {
                    if (!window.turnstile)
                      document.getElementById("cf-turnstile-script")?.remove();
                    setCaptchaAttempt((value) => value + 1);
                  }}
                >
                  {t("Réessayer la vérification")}
                </button>
              )}
          </>
        ) : (
          <p className="contact-unavailable">
            {t(
              "L’envoi sécurisé est momentanément indisponible. Contactez-nous directement par e-mail ci-dessous.",
            )}
          </p>
        )}
      </div>
      <p className="contact-direct">
        {t("Vous préférez votre messagerie ?")}{" "}
        <a href={localizedPath("mailto:lestudioviral@gmail.com", locale)}>
          lestudioviral@gmail.com ↗
        </a>
      </p>
      <button
        className="contact-submit"
        type="submit"
        disabled={busy || !siteKey || !token || serverBlocked}
      >
        {busy ? t("Envoi en cours…") : t("Envoyer le message")}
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
