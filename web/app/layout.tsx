import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import "./design-system.css";
import "./design-overrides.css";
import { SiteFooter, SiteHeader } from "../components/site-shell";

export const metadata: Metadata = {
  title: "Le Studio Viral — L’innovation prend vie",
  description: "Studio technologique et créatif indépendant. Nous transformons les idées en expériences numériques, en produits utiles et en créations qui marquent.",
  icons: { icon: "/favicon.ico", apple: "/brand/lsv-crest.jpg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body><a className="skip-link" href="#site-content">Aller au contenu</a><SiteHeader/><div id="site-content" tabIndex={-1}>{children}</div><SiteFooter/></body>
    </html>
  );
}
