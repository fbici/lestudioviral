"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "./ui/icon";
import {
  defaultIdentity,
  normalizeIdentity,
  safeAssetUrl,
  type BrandIdentity,
} from "../features/brand/identity";
import { AdminResourceManager } from "./admin-resource-manager";
import styles from "../features/catalog/catalog.module.css";
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
const tabs: { id: string; label: string; icon: IconName }[] = [
  { id: "identity", label: "Identité", icon: "edit" },
  { id: "advanced", label: "Paramètres avancés", icon: "settings" },
];
export function AdminBrandSettings() {
  const router = useRouter();
  const [active, setActive] = useState("identity");
  const [identity, setIdentity] = useState<BrandIdentity>(defaultIdentity);
  const [saved, setSaved] = useState<BrandIdentity>(defaultIdentity);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const logo = useRef<HTMLInputElement>(null),
    favicon = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(identity) !== JSON.stringify(saved);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setReady(false);
    try {
      const response = await fetch("/api/admin/workspace?resource=settings", {
        cache: "no-store",
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const data = (await response.json()) as {
        items?: { setting_key: string; setting_value: unknown }[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(
          data.error || "Les paramètres n’ont pas pu être chargés.",
        );
      const value = normalizeIdentity(
        data.items?.find((item) => item.setting_key === "brand.identity")
          ?.setting_value,
      );
      setIdentity(value);
      setSaved(value);
      setReady(true);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Chargement impossible.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    const protect = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty]);
  function update<K extends keyof BrandIdentity>(
    key: K,
    value: BrandIdentity[K],
  ) {
    setIdentity((current) => ({ ...current, [key]: value }));
    setNotice("");
  }
  async function upload(
    file: File | undefined,
    field: "logoUrl" | "faviconUrl",
  ) {
    if (!file) return;
    if (
      !/^image\/(png|jpeg|webp|avif)$/.test(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError(
        "Choisissez une image PNG, JPEG, WebP ou AVIF de 5 Mo maximum. Pour un favicon ICO, utilisez son URL existante.",
      );
      return;
    }
    setUploading(field);
    setError("");
    setNotice("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append(
        "altFr",
        field === "logoUrl"
          ? `Logo ${identity.name}`
          : `Icône ${identity.name}`,
      );
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: form,
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const result = (await response.json()) as {
        key?: string;
        error?: string;
      };
      if (!response.ok || !result.key)
        throw new Error(result.error || "Import du visuel impossible.");
      update(
        field,
        `/api/media/${result.key.split("/").map(encodeURIComponent).join("/")}`,
      );
      setNotice(
        "Visuel importé. Enregistrez les modifications pour l’appliquer à la marque.",
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Import impossible.");
    } finally {
      setUploading("");
      if (logo.current) logo.current.value = "";
      if (favicon.current) favicon.current.value = "";
    }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const value = normalizeIdentity(identity);
      const response = await fetch("/api/admin/workspace?resource=settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "brand.identity", value, isPublic: true }),
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const result = (await response.json()) as {
        error?: string;
        auditWarning?: string;
      };
      if (!response.ok)
        throw new Error(
          result.error || "La marque n’a pas pu être enregistrée.",
        );
      setIdentity(value);
      setSaved(value);
      setNotice(
        result.auditWarning ||
          "Identité de marque enregistrée. Elle sera relue lors du prochain chargement des pages publiques.",
      );
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Enregistrement impossible.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={`${styles.page} brand-settings-page`}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>PARAMÈTRES / IDENTITÉ</p>
        <h1>Identité de la Marque</h1>
        <p>
          Gérez l’identité visuelle de votre site, vos logos et les informations
          de votre marque.
        </p>
      </section>
      <div className="settings-tabs" role="tablist" aria-label="Configuration">
        {tabs.map((tab) => (
          <button
            type="button"
            role="tab"
            key={tab.id}
            id={`settings-tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`settings-panel-${tab.id}`}
            onClick={() => setActive(tab.id)}
            onKeyDown={(event) => {
              if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
                const next = active === "identity" ? "advanced" : "identity";
                setActive(next);
                document.getElementById(`settings-tab-${next}`)?.focus();
              }
            }}
            tabIndex={active === tab.id ? 0 : -1}
          >
            <Icon name={tab.icon} width="18" height="18" />
            {tab.label}
          </button>
        ))}
      </div>
      {active === "advanced" ? (
        <section
          role="tabpanel"
          id="settings-panel-advanced"
          aria-labelledby="settings-tab-advanced"
        >
          <AdminResourceManager resource="settings" embedded />
        </section>
      ) : (
        <section
          role="tabpanel"
          id="settings-panel-identity"
          aria-labelledby="settings-tab-identity"
        >
          {loading && (
            <p className="admin-loading" role="status">
              Chargement de la marque…
            </p>
          )}
          {error && (
            <p className="contact-notice contact-notice--error" role="alert">
              {error}{" "}
              {!ready && (
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={() => void load()}
                >
                  Réessayer
                </button>
              )}
            </p>
          )}
          {notice && (
            <p className="contact-notice contact-notice--success" role="status">
              {notice}
            </p>
          )}
          <form onSubmit={save}>
            <fieldset
              disabled={!ready || loading || busy || !!uploading}
              className="brand-settings-grid"
            >
              <section className="brand-settings-card">
                <h2>Logos &amp; Visuels</h2>
                <label className="brand-field-title">Logo principal</label>
                <div className="brand-logo-row">
                  <div className="brand-logo-preview">
                    <img
                      src={safeAssetUrl(
                        identity.logoUrl,
                        defaultIdentity.logoUrl,
                      )}
                      alt="Aperçu du logo principal"
                    />
                  </div>
                  <div>
                    <p>{identity.logoUrl.split("/").pop()}</p>
                    <button
                      className="admin-secondary"
                      type="button"
                      onClick={() => logo.current?.click()}
                      disabled={!ready}
                    >
                      {uploading === "logoUrl" ? "Import…" : "Modifier"}
                    </button>
                    <input
                      ref={logo}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      hidden
                      aria-label="Importer le logo"
                      onChange={(event) =>
                        void upload(event.target.files?.[0], "logoUrl")
                      }
                    />
                  </div>
                </div>
                <label className="admin-field">
                  URL du logo
                  <input
                    value={identity.logoUrl}
                    maxLength={1000}
                    onChange={(event) => update("logoUrl", event.target.value)}
                    onBlur={() =>
                      update(
                        "logoUrl",
                        safeAssetUrl(identity.logoUrl, saved.logoUrl),
                      )
                    }
                  />
                </label>
                <label className="brand-field-title">Favicon</label>
                <div className="brand-logo-row brand-logo-row--small">
                  <div className="brand-logo-preview">
                    <img
                      src={safeAssetUrl(
                        identity.faviconUrl,
                        defaultIdentity.faviconUrl,
                      )}
                      alt="Aperçu du favicon"
                      onError={(event) => {
                        if (!event.currentTarget.dataset.fallback) {
                          event.currentTarget.dataset.fallback = "true";
                          event.currentTarget.src = defaultIdentity.logoUrl;
                        }
                      }}
                    />
                  </div>
                  <div>
                    <p>{identity.faviconUrl.split("/").pop()}</p>
                    <button
                      className="admin-secondary"
                      type="button"
                      onClick={() => favicon.current?.click()}
                      disabled={!ready}
                    >
                      Modifier
                    </button>
                    <input
                      ref={favicon}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      hidden
                      aria-label="Importer le favicon"
                      onChange={(event) =>
                        void upload(event.target.files?.[0], "faviconUrl")
                      }
                    />
                  </div>
                </div>
                <label className="admin-field">
                  URL du favicon
                  <input
                    value={identity.faviconUrl}
                    maxLength={1000}
                    onChange={(event) =>
                      update("faviconUrl", event.target.value)
                    }
                    onBlur={() =>
                      update(
                        "faviconUrl",
                        safeAssetUrl(identity.faviconUrl, saved.faviconUrl),
                      )
                    }
                  />
                </label>
                <p className="admin-data-note">
                  Images jusqu’à 5 Mo. L’ancien asset reste en médiathèque après
                  remplacement.
                </p>
              </section>
              <section className="brand-settings-card">
                <h2>Informations générales</h2>
                <label className="admin-field">
                  Nom de la marque
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={identity.name}
                    onChange={(event) => update("name", event.target.value)}
                  />
                </label>
                <label className="admin-field">
                  Slogan
                  <input
                    maxLength={180}
                    value={identity.slogan}
                    onChange={(event) => update("slogan", event.target.value)}
                  />
                </label>
                <div className="brand-toggle-list">
                  {(
                    [
                      {
                        key: "showLogo",
                        label: "Afficher le logo dans l’en-tête",
                      },
                      { key: "watermark", label: "Activer le filigrane" },
                      { key: "hideName", label: "Masquer le nom de la marque" },
                    ] as const
                  ).map((option) => (
                    <label className="brand-switch-row" key={option.key}>
                      <span>{option.label}</span>
                      <input
                        className="gold-switch"
                        type="checkbox"
                        role="switch"
                        checked={identity[option.key]}
                        onChange={(event) =>
                          update(option.key, event.target.checked)
                        }
                      />
                    </label>
                  ))}
                </div>
                <div className="brand-live-preview">
                  <span>APERÇU DE L’EN-TÊTE</span>
                  <div>
                    {identity.showLogo && (
                      <img
                        src={safeAssetUrl(
                          identity.logoUrl,
                          defaultIdentity.logoUrl,
                        )}
                        alt=""
                      />
                    )}
                    {!identity.hideName && <b>{identity.name}</b>}
                    {!identity.showLogo && identity.hideName && (
                      <b>Accueil ↗</b>
                    )}
                  </div>
                  <p>{identity.slogan}</p>
                </div>
              </section>
            </fieldset>
            <div className="brand-save-bar">
              <span role="status">
                {dirty
                  ? "Modifications non enregistrées"
                  : ready
                    ? "Identité à jour"
                    : "Chargement requis avant enregistrement"}
              </span>
              <button
                className="contact-submit"
                type="submit"
                disabled={!ready || !dirty || loading || busy || !!uploading}
              >
                {busy ? "Enregistrement…" : "Enregistrer les modifications"}
              </button>
              <button
                className="admin-secondary"
                type="button"
                disabled={!dirty || busy}
                onClick={() => {
                  setIdentity(saved);
                  setNotice("");
                  setError("");
                }}
              >
                Annuler
              </button>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
