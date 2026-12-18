"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  AdminProfileProvider,
  ProfileAvatar,
  useAdminProfile,
} from "./admin-profile-context";
import { Icon, type IconName } from "./ui/icon";

const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
const items: { href: string; label: string; icon: IconName }[] = [
  { href: root, label: "Vue d’ensemble", icon: "grid" },
  { href: `${root}/catalog`, label: "Projets & produits", icon: "folder" },
  { href: `${root}/categories`, label: "Catégories", icon: "layers" },
  { href: `${root}/technologies`, label: "Technologies", icon: "layers" },
  { href: `${root}/blog`, label: "Journal", icon: "book" },
  { href: `${root}/site-content`, label: "Contenus du site", icon: "edit" },
  { href: `${root}/services`, label: "Expertises", icon: "layers" },
  { href: `${root}/pages`, label: "Pages CMS", icon: "file" },
  { href: `${root}/testimonials`, label: "Témoignages", icon: "quote" },
  { href: `${root}/media`, label: "Médiathèque", icon: "image" },
  { href: `${root}/messages`, label: "Messages", icon: "inbox" },
  { href: `${root}/users`, label: "Utilisateurs", icon: "users" },
  { href: `${root}/profile`, label: "Mon profil", icon: "users" },
  { href: `${root}/settings`, label: "Paramètres", icon: "settings" },
  {
    href: `${root}/security`,
    label: "Sécurité & double facteur",
    icon: "shield",
  },
  { href: `${root}/audit`, label: "Journal d’audit", icon: "history" },
  { href: `${root}/redirects`, label: "Redirections", icon: "link" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProfileProvider>
      <AdminShellContent>{children}</AdminShellContent>
    </AdminProfileProvider>
  );
}
function AdminShellContent({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useAdminProfile();
  const pathname = usePathname();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");
  const [busy, setBusy] = useState(false);
  const current = items.find(
    (item) =>
      item.href === pathname ||
      (item.href !== root && pathname.startsWith(item.href)),
  );

  async function logout() {
    setBusy(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/admin/session", { method: "DELETE" });
      if (!response.ok) throw new Error("La session n’a pas pu être fermée.");
      router.replace(`${root}/login`);
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Déconnexion impossible.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-application">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <Link className="admin-sidebar__brand" href={root}>
            <img src="/brand/lsv-crest.jpg" alt="" />
            <span>
              LSV <small>STUDIO</small>
            </span>
          </Link>
          <nav aria-label="Navigation de l’administration">
            {items.map((item) => (
              <Link
                href={item.href}
                key={item.href}
                aria-current={current?.href === item.href ? "page" : undefined}
              >
                <Icon name={item.icon} width="17" height="17" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          {logoutError && (
            <p className="contact-notice contact-notice--error" role="alert">
              {logoutError}
            </p>
          )}
          <button
            className="admin-sidebar__logout"
            type="button"
            onClick={() => void logout()}
            disabled={busy}
          >
            <Icon name="arrow" width="17" height="17" />
            <span>{busy ? "Déconnexion…" : "Déconnexion"}</span>
          </button>
        </aside>
        <div className="admin-main">
          <header className="admin-topbar">
            <span className="admin-topbar__crumb">
              Administration <i>/</i> {current?.label ?? "Espace privé"}
            </span>
            <div className="admin-topbar__actions">
              <Link className="admin-topbar__site" href="/">
                Voir le site ↗
              </Link>
              <Link
                className="admin-profile-link"
                href={`${root}/profile`}
                aria-label={`Mon profil — ${profile?.displayName || "Administrateur"}`}
                aria-busy={loading}
              >
                <ProfileAvatar profile={profile} />
                <span className="admin-profile-link__name">
                  <b>{profile?.displayName || "Administrateur"}</b>
                  <small>Mon profil</small>
                </span>
                <Icon name="arrow" width={14} height={14} />
              </Link>
            </div>
          </header>
          <section className="admin-content">{children}</section>
        </div>
      </div>
    </div>
  );
}
