"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { MediaImageField } from "./media-image-field";
import {
  ProfileAvatar,
  useAdminProfile,
  type AdminProfile,
} from "./admin-profile-context";
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export function AdminProfileEditor() {
  const {
    profile,
    loading,
    error: loadError,
    editable,
    reload,
    setProfile,
  } = useAdminProfile();
  const [displayName, setDisplayName] = useState(""),
    [jobTitle, setJobTitle] = useState(""),
    [bio, setBio] = useState(""),
    [avatarMediaId, setAvatarMediaId] = useState<string | null>(null),
    [avatarUrl, setAvatarUrl] = useState(""),
    [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setJobTitle(profile.jobTitle);
      setBio(profile.bio);
      setAvatarMediaId(profile.avatarMediaId);
      setAvatarUrl(profile.avatarUrl);
    }
  }, [profile]);
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, jobTitle, bio, avatarMediaId }),
      });
      const d = (await r.json()) as {
        profile?: AdminProfile;
        warning?: string;
        error?: string;
      };
      if (!r.ok || !d.profile)
        throw Error(d.error || "Enregistrement impossible.");
      setProfile(d.profile);
      setNotice(d.warning || "Votre profil a été enregistré.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="cms-admin-page admin-profile-page">
      <header className="admin-profile-intro">
        <h1>Mon profil</h1>
        <p>
          Votre identité dans le bureau privé. Ces informations ne modifient ni
          votre connexion ni les contenus publics du site.
        </p>
      </header>
      {loading ? (
        <p role="status">Chargement de votre profil…</p>
      ) : loadError ? (
        <div role="alert" className="contact-notice contact-notice--error">
          {loadError}{" "}
          <button
            className="admin-secondary"
            type="button"
            onClick={() => void reload()}
          >
            Réessayer
          </button>
        </div>
      ) : (
        profile && (
          <>
            {!editable && (
              <p className="contact-notice contact-notice--error" role="alert">
                Appliquez la migration 202612130011_admin_profiles.sql pour
                activer la modification du profil.
              </p>
            )}
            {error && (
              <p role="alert" className="contact-notice contact-notice--error">
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="contact-notice contact-notice--success"
              >
                {notice}
              </p>
            )}
            <form onSubmit={save} className="admin-profile-layout">
              <fieldset
                disabled={!editable || busy || uploading}
                className="admin-panel admin-profile-fields"
              >
                <legend className="sr-only">Informations personnelles</legend>
                <h2>Informations du profil</h2>
                <label className="admin-field">
                  Nom affiché
                  <input
                    name="displayName"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  Fonction
                  <input
                    name="jobTitle"
                    maxLength={120}
                    placeholder="Votre fonction dans le studio"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  Présentation
                  <textarea
                    name="bio"
                    rows={5}
                    maxLength={500}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                  <small>{bio.length}/500 caractères</small>
                </label>
                <div className="admin-profile-actions">
                  <button
                    className="contact-submit"
                    type="submit"
                    disabled={!editable || busy || uploading}
                  >
                    {busy ? "Enregistrement…" : "Enregistrer mon profil"}
                  </button>
                  <Link className="admin-secondary" href={`${root}/security`}>
                    Sécurité & double facteur ↗
                  </Link>
                </div>
              </fieldset>
              <fieldset
                disabled={!editable || busy || uploading}
                className="admin-panel admin-profile-picture"
              >
                <legend className="sr-only">Photo de profil</legend>
                <div className="admin-profile-preview">
                  <ProfileAvatar profile={{ displayName, avatarUrl }} />
                  <div>
                    <strong>{displayName || "Votre nom"}</strong>
                    <span>{jobTitle || "Administrateur"}</span>
                  </div>
                </div>
                <MediaImageField
                  label="Photo de profil"
                  allowUrl={false}
                  value={avatarUrl}
                  onChange={(url, id) => {
                    setAvatarUrl(url);
                    setAvatarMediaId(id || null);
                    setNotice("");
                  }}
                  onBusy={setUploading}
                />
                <p>
                  JPEG, PNG, WebP ou AVIF, 10 Mo maximum. Affichage carré
                  recadré au centre, sans modifier le fichier d’origine. Validez
                  avec « Enregistrer mon profil » pour conserver votre choix.
                </p>
                <p>
                  La photo reste privée, sauf si vous utilisez aussi cette image
                  dans un contenu publié. Retirer la photo du profil ne supprime
                  pas le fichier de la médiathèque.
                </p>
              </fieldset>
            </form>
          </>
        )
      )}
    </main>
  );
}
