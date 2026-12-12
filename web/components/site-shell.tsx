"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const privateRoot = "/bureau-prive-lsv-7c2a91e4f683b6d0";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const english = pathname === "/en" || pathname.startsWith("/en/");
  const home = pathname === "/";

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 12);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    document.documentElement.lang = english ? "en" : "fr";
  }, [english]);

  if (pathname.startsWith(privateRoot)) return null;

  const links = home
    ? [
        { href: "/projets", label: "Projets" },
        { href: "/expertises", label: "Expertises" },
        { href: "/a-propos", label: "À propos" },
        { href: "/studio", label: "Studio" },
      ]
    : english
    ? [
        { href: "/en", label: "Home" },
        { href: "/en/projects", label: "Work" },
        { href: "/en/blog", label: "Journal" },
        { href: "/studio", label: "Studio" },
        { href: "/en#about", label: "About" },
      ]
    : [
        { href: "/", label: "Accueil" },
        { href: "/expertises", label: "Expertises" },
        { href: "/projets", label: "Projets" },
        { href: "/studio", label: "Studio" },
        { href: "/boutique", label: "Boutique" },
        { href: "/blog", label: "Journal" },
      ];

  return (
    <header className={`site-header site-header--global${scrolled ? " is-scrolled" : ""}${home ? " is-home" : ""}`}>
      <Link className="brand" href={english ? "/en" : "/"} aria-label="Le Studio Viral, accueil">
        <img className="brand__crest" src="/brand/lsv-crest.jpg" alt="" />
        <span className="brand__name">{home ? "LSV" : <>LE STUDIO<br />VIRAL</>}</span>
      </Link>
      <nav className="site-nav" aria-label={english ? "Main navigation" : "Navigation principale"}>
        {links.map(({ href, label }) => <Link href={href} key={href}>{label}</Link>)}
      </nav>
      <div className="site-header__actions">
        <Link className="header-locale" href={english ? "/" : "/en"} lang={english ? "fr" : "en"}>{english ? "FR" : "EN"}</Link>
        <Link className="header-contact" href="/contact">{home ? "Contact" : english ? "Start a project" : "Parlons du projet"} <span aria-hidden="true">↗</span></Link>
        <details className="global-mobile-menu">
          <summary>{english ? "Menu" : "Menu"}</summary>
          <nav aria-label={english ? "Mobile navigation" : "Navigation mobile"}>
            {links.map(({ href, label }) => <Link href={href} key={href}>{label}</Link>)}
            <Link href="/contact">{english ? "Contact" : "Contact"}</Link>
            <Link href={english ? "/" : "/en"}>{english ? "Français" : "English"}</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith(privateRoot)) return null;
  if (pathname === "/") return null;
  const english = pathname === "/en" || pathname.startsWith("/en/");

  return (
    <footer className="global-footer">
      <div className="global-footer__brand">
        <img src="/brand/lsv-crest.jpg" alt="" />
        <div><b>LE STUDIO VIRAL</b><span>L’innovation prend vie.</span><small>{english ? "Independent creative studio · Abidjan" : "Studio indépendant · Abidjan"}</small></div>
      </div>
      <div><b>{english ? "Explore" : "Explorer"}</b><Link href={english ? "/en/projects" : "/projets"}>{english ? "Projects" : "Projets"}</Link><Link href="/expertises">{english ? "Expertise" : "Expertises"}</Link><Link href="/boutique">{english ? "The boutique" : "La boutique"}</Link><Link href={english ? "/en/blog" : "/blog"}>Journal</Link></div>
      <div><b>{english ? "The studio" : "Le studio"}</b><Link href={english ? "/en#about" : "/a-propos"}>{english ? "About" : "À propos"}</Link><Link href="/contact">{english ? "Contact" : "Contact"}</Link><Link href="/mentions-legales">{english ? "Legal notice" : "Mentions légales"}</Link><Link href="/confidentialite">{english ? "Privacy" : "Confidentialité"}</Link></div>
      <div><b>{english ? "Our houses" : "Nos maisons"}</b><a href="https://rxorzera.mychariow.shop" target="_blank" rel="noreferrer">Le Studio Viral · Chariow ↗</a><a href="https://blgbiwds.mychariow.shop" target="_blank" rel="noreferrer">Academi Digital · Chariow ↗</a><a className="footer-whatsapp" href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f" target="_blank" rel="noreferrer">WhatsApp ↗</a></div>
      <small>© {new Date().getFullYear()} Le Studio Viral · Abidjan, Côte d’Ivoire</small>
    </footer>
  );
}
