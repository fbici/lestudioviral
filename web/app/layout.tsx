import { PublicMotion } from "../components/public-motion";
import { getSitePage } from "../features/site-content/repository";
import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/cormorant-garamond";
import "./globals.css";
import "./design-system.css";
import "./design-overrides.css";
import {
  SiteFooter,
  SiteHeader,
  SiteWatermark,
} from "../components/site-shell";

import { getBrandIdentity } from "../features/brand/repository";

const baseMetadata: Metadata = {
  title: "Le Studio Viral — L’innovation prend vie",
  description:
    "Studio technologique et créatif indépendant. Nous transformons les idées en expériences numériques, en produits utiles et en créations qui marquent.",
  icons: { icon: "/favicon.ico", apple: "/brand/lsv-crest.jpg" },
};

export async function generateMetadata(): Promise<Metadata> {
  const identity = await getBrandIdentity();
  return {
    ...baseMetadata,
    title: `${identity.name} — ${identity.slogan}`,
    icons: { icon: identity.faviconUrl, apple: identity.logoUrl },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [identity, fr, en] = await Promise.all([
    getBrandIdentity(),
    getSitePage("global", "fr"),
    getSitePage("global", "en"),
  ]);
  const content = { fr: fr.elements || {}, en: en.elements || {} };
  return (
    <html lang="fr">
      <body>
        <a className="skip-link" href="#site-content">
          Aller au contenu
        </a>
        <SiteHeader identity={identity} content={content} />
        <div id="site-content" tabIndex={-1}>
          {children}
        </div>
        <SiteWatermark identity={identity} />
        <SiteFooter identity={identity} content={content} />
        <PublicMotion />
      </body>
    </html>
  );
}
