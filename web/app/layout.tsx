import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: "Le Studio Viral — L’innovation prend vie",
  description: "Studio technologique et créatif indépendant. Nous transformons les idées en expériences numériques, en produits utiles et en créations qui marquent.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
