"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathname = usePathname();
  if (pathname.startsWith("/bureau-prive-lsv-7c2a91e4f683b6d0")) return null;
  return <header className="site-header site-header--global"><Link className="brand" href="/" aria-label="Le Studio Viral, accueil"><img className="brand__crest" src="/brand/lsv-crest.jpg" alt=""/><span className="brand__name">LE STUDIO<br/>VIRAL</span></Link><nav className="site-nav" aria-label="Navigation principale"><Link href="/">Accueil</Link><Link href="/expertises">Expertises</Link><Link href="/projets">Projets</Link><Link href="/boutique">Boutiques</Link><Link href="/blog">Journal</Link><Link href="/a-propos">À propos</Link></nav><Link className="header-contact" href="/contact">Parlons du projet <span>↗</span></Link><details className="global-mobile-menu"><summary>Menu</summary><nav><Link href="/">Accueil</Link><Link href="/expertises">Expertises</Link><Link href="/projets">Projets</Link><Link href="/boutique">Boutiques</Link><Link href="/blog">Journal</Link><Link href="/a-propos">À propos</Link><Link href="/contact">Contact</Link></nav></details></header>;
}

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/bureau-prive-lsv-7c2a91e4f683b6d0")) return null;
  return <footer className="global-footer"><div className="global-footer__brand"><img src="/brand/lsv-crest.jpg" alt=""/><div><b>LE STUDIO VIRAL</b><span>L’innovation prend vie.</span><small>Studio créatif indépendant · Abidjan</small></div></div><div><b>Explorer</b><Link href="/expertises">Expertises</Link><Link href="/projets">Projets</Link><Link href="/boutique">Nos boutiques</Link><Link href="/blog">Journal</Link></div><div><b>Le studio</b><Link href="/a-propos">À propos</Link><Link href="/contact">Contact</Link><Link href="/mentions-legales">Mentions légales</Link><Link href="/confidentialite">Confidentialité</Link></div><div><b>Nos maisons</b><a href="https://rxorzera.mychariow.shop" target="_blank" rel="noreferrer">Le Studio Viral sur Chariow ↗</a><a href="https://blgbiwds.mychariow.shop" target="_blank" rel="noreferrer">Academi Digital sur Chariow ↗</a><a href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f" target="_blank" rel="noreferrer">Canal WhatsApp ↗</a></div><small>© 2026 Le Studio Viral · Abidjan, Côte d’Ivoire</small></footer>;
}
