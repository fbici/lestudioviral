"use client";

import Link from "next/link";
import { localizedPath, switchLocalePath } from "../lib/i18n";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  defaultIdentity,
  type BrandIdentity,
} from "../features/brand/identity";
function LocaleQuerySync({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => {
    onChange(query ? `?${query}` : "");
  }, [query, onChange]);
  return null;
}
const privateRoot = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export function SiteHeader({
  identity = defaultIdentity,
  content,
}: {
  identity?: BrandIdentity;
  content?: {
    fr: Record<string, string>;
    en: Record<string, string>;
  };
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const english = pathname === "/en" || pathname.startsWith("/en/");
  const [menuOpen, setMenuOpen] = useState(false);
  const [alternate, setAlternate] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  useEffect(() => {
    const read = () =>
      setAlternate(
        document.querySelector<HTMLElement>(
          "#site-content [data-locale-alternate]",
        )?.dataset.localeAlternate || null,
      );
    read();
    const observer = new MutationObserver(read);
    const root = document.getElementById("site-content");
    if (root)
      observer.observe(root, {
        childList: true,
        subtree: true,
      });
    return () => observer.disconnect();
  }, [pathname]);
  const alternateHref =
    (alternate || switchLocalePath(pathname, english ? "fr" : "en")) + search;
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 12);
    updateScroll();
    window.addEventListener("scroll", updateScroll, {
      passive: true,
    });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);
  useEffect(() => {
    document.documentElement.lang = english ? "en" : "fr";
    const skip = document.querySelector(".skip-link");
    if (skip)
      skip.textContent = english ? "Skip to content" : "Aller au contenu";
  }, [english]);
  if (pathname.startsWith(privateRoot)) return null;
  const fields = content?.[english ? "en" : "fr"] || {};
  const baseLinks = english
    ? [
        {
          href: "/en",
          label: "Home",
        },
        {
          href: "/en/expertise",
          label: "Expertise",
        },
        {
          href: "/en/projects",
          label: "Projects",
        },
        {
          href: "/en/about",
          label: "About",
        },
        {
          href: "/en/studio",
          label: "Studio",
        },
        {
          href: "/en/shop",
          label: "Shop",
        },
        {
          href: "/en/blog",
          label: "Journal",
        },
      ]
    : [
        {
          href: "/",
          label: "Accueil",
        },
        {
          href: "/expertises",
          label: "Expertises",
        },
        {
          href: "/projets",
          label: "Projets",
        },
        {
          href: "/a-propos",
          label: "À propos",
        },
        {
          href: "/studio",
          label: "Studio",
        },
        {
          href: "/boutique",
          label: "Boutique",
        },
        {
          href: "/blog",
          label: "Journal",
        },
      ];
  const links = baseLinks.map((link, index) => ({
    href: localizedPath(
      fields[`nav-${index}-url`] || link.href,
      english ? "en" : "fr",
    ),
    label: fields[`nav-${index}-label`] || link.label,
  }));
  return (
    <header
      className={`site-header site-header--global${scrolled ? " is-scrolled" : ""}`}
    >
      <Suspense fallback={null}>
        <LocaleQuerySync onChange={setSearch} />
      </Suspense>
      <Link
        className="brand"
        href={english ? "/en" : "/"}
        aria-label={`${identity.name}, ${english ? "home" : "accueil"}`}
      >
        {identity.showLogo && (
          <img className="brand__crest" src={identity.logoUrl} alt="" />
        )}
        {!identity.hideName && (
          <span className="brand__name">
            {identity.name === defaultIdentity.name ? (
              <>
                LE STUDIO<span>VIRAL</span>
              </>
            ) : (
              identity.name
            )}
          </span>
        )}
        {!identity.showLogo && identity.hideName && (
          <span className="brand__fallback">
            {english ? "Home" : "Accueil"} ↗
          </span>
        )}
      </Link>
      <nav
        className="site-nav"
        aria-label={english ? "Main navigation" : "Navigation principale"}
      >
        {links.map(({ href, label }) => (
          <Link
            href={href}
            key={href}
            aria-current={
              pathname === href ||
              (href !== "/" &&
                href !== "/en" &&
                pathname.startsWith(`${href}/`))
                ? "page"
                : undefined
            }
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="site-header__actions">
        <Link
          className="header-locale"
          href={alternateHref}
          lang={english ? "fr" : "en"}
        >
          {english ? "FR" : "EN"}
        </Link>
        <Link
          className="header-contact"
          href={english ? "/en/contact" : "/contact"}
        >
          {english ? "Contact" : "Contact"} <span aria-hidden="true">↗</span>
        </Link>
        <button
          className="mobile-menu-button"
          type="button"
          aria-label={
            english
              ? menuOpen
                ? "Close menu"
                : "Open menu"
              : menuOpen
                ? "Fermer le menu"
                : "Ouvrir le menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-site-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (english ? "Close ×" : "Fermer ×") : "Menu ☰"}
        </button>
        {menuOpen && (
          <nav
            className="mobile-site-navigation"
            id="mobile-site-navigation"
            aria-label={english ? "Mobile navigation" : "Navigation mobile"}
            onKeyDown={(event) => {
              if (event.key === "Escape") setMenuOpen(false);
            }}
          >
            {links.map(({ href, label }) => (
              <Link
                href={href}
                key={href}
                aria-current={pathname === href ? "page" : undefined}
              >
                {label}
                <span>↗</span>
              </Link>
            ))}
            <Link href={english ? "/en/contact" : "/contact"}>
              Contact<span>↗</span>
            </Link>
            <Link href={alternateHref} lang={english ? "fr" : "en"}>
              {english ? "Français" : "English"}
              <span>↗</span>
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
export function SiteFooter({
  identity = defaultIdentity,
  content,
}: {
  identity?: BrandIdentity;
  content?: {
    fr: Record<string, string>;
    en: Record<string, string>;
  };
}) {
  const pathname = usePathname();
  if (pathname.startsWith(privateRoot)) return null;
  const english = pathname === "/en" || pathname.startsWith("/en/");
  const fields = content?.[english ? "en" : "fr"] || {};
  return (
    <footer className="global-footer">
      <div className="global-footer__brand">
        <img src={identity.logoUrl} alt="" />
        <div>
          <b>{identity.name.toLocaleUpperCase("fr")}</b>
          <span>
            {english && identity.slogan === defaultIdentity.slogan
              ? "Innovation comes to life"
              : identity.slogan}
          </span>
          <small>
            {fields["footer-description"] ||
              (english
                ? "Independent creative studio"
                : "Studio indépendant · Création & technologie")}
          </small>
        </div>
      </div>
      <div>
        <b>{english ? "Explore" : "Explorer"}</b>
        <Link href={english ? "/en/projects" : "/projets"}>
          {english ? "Projects" : "Projets"}
        </Link>
        <Link href={english ? "/en/expertise" : "/expertises"}>
          {english ? "Expertise" : "Expertises"}
        </Link>
        <Link href={english ? "/en/shop" : "/boutique"}>
          {english ? "The boutique" : "La boutique"}
        </Link>
        <Link href={english ? "/en/blog" : "/blog"}>Journal</Link>
      </div>
      <div>
        <b>{english ? "The studio" : "Le studio"}</b>
        <Link href={english ? "/en/about" : "/a-propos"}>
          {english ? "About" : "À propos"}
        </Link>
        <Link href={english ? "/en/contact" : "/contact"}>
          {english ? "Contact" : "Contact"}
        </Link>
        <Link href={english ? "/en/legal" : "/mentions-legales"}>
          {english ? "Legal notice" : "Mentions légales"}
        </Link>
        <Link href={english ? "/en/privacy" : "/confidentialite"}>
          {english ? "Privacy" : "Confidentialité"}
        </Link>
        <Link href={english ? "/en/terms" : "/conditions-utilisation"}>
          {english ? "Terms of use" : "Conditions d’utilisation"}
        </Link>
        <Link href={english ? "/en/cookies" : "/cookies"}>
          {english
            ? "Cookies & external services"
            : "Cookies & services externes"}
        </Link>
        <Link href={english ? "/en/purchases" : "/informations-achats"}>
          {english ? "Purchases & services" : "Achats & prestations"}
        </Link>
      </div>
      <div>
        <b>{english ? "Our houses" : "Nos maisons"}</b>
        <a
          href={fields["store-0-url"] || "https://rxorzera.mychariow.shop"}
          target="_blank"
          rel="noreferrer"
        >
          Le Studio Viral · Chariow ↗
        </a>
        <a
          href={fields["store-1-url"] || "https://blgbiwds.mychariow.shop"}
          target="_blank"
          rel="noreferrer"
        >
          Academi Digital · Chariow ↗
        </a>
        <a
          className="footer-whatsapp"
          href={
            fields["whatsapp-url"] ||
            "https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f"
          }
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp ↗
        </a>
      </div>
      <small>
        © {new Date().getFullYear()} {identity.name}{" "}
        {fields["footer-location"]}
      </small>
    </footer>
  );
}
export function SiteWatermark({ identity }: { identity: BrandIdentity }) {
  const pathname = usePathname();
  if (!identity.watermark || pathname.startsWith(privateRoot)) return null;
  return (
    <div className="site-brand-watermark" aria-hidden="true">
      <img src={identity.logoUrl} alt="" />
    </div>
  );
}
