import { LegalDocument } from "../../components/legal-document";
import type { Locale } from "../../lib/i18n";
export const metadata = {
  title: "Achats & prestations — Le Studio Viral",
  robots: { index: false, follow: true },
};
export default function Page({ locale = "fr" }: { locale?: Locale } = {}) {
  return <LegalDocument kind="purchases" locale={locale} />;
}
