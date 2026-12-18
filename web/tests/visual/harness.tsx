import { AdminProfileEditor } from "../../components/admin-profile";
import { AdminTechnologies } from "../../components/admin-technologies";
import { studioFixtures } from "./studio-fixtures";
import { communicationFixtures } from "./project-communication-fixtures";
import { publicationFixtures } from "./publication-fixtures";
import { ContactForm } from "../../features/contact/contact-form";
import { PublicMotion } from "../../components/public-motion";
import { AdminSitePages } from "../../components/admin-site-pages";
import { AdminServices } from "../../components/admin-services";
// Isolated UI fixtures only. Not a production route; does not bypass server auth.
import { Fragment, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/cormorant-garamond";
import "../../app/globals.css";
import "../../app/design-system.css";
import "../../app/design-overrides.css";
import { AdminShell } from "../../components/admin-shell";
import {
  AdminResourceManager,
  type AdminResource,
} from "../../components/admin-resource-manager";
import Dashboard from "../../app/bureau-prive-lsv-7c2a91e4f683b6d0/(protected)/page";
import Blog from "../../app/bureau-prive-lsv-7c2a91e4f683b6d0/(protected)/blog/page";
import Messages from "../../app/bureau-prive-lsv-7c2a91e4f683b6d0/(protected)/messages/page";
import Media from "../../app/bureau-prive-lsv-7c2a91e4f683b6d0/(protected)/media/page";
import Catalog from "../../app/bureau-prive-lsv-7c2a91e4f683b6d0/(protected)/catalog/page";
import NewPost from "../../app/bureau-prive-lsv-7c2a91e4f683b6d0/(protected)/blog/nouveau/page";
import { AdminAuditLog } from "../../components/admin-audit-log";
import { AdminBrandSettings } from "../../components/admin-brand-settings";
import { AdminCatalogEditor } from "../../components/admin-catalog-editor";
import { detailFixtures } from "./detail-fixtures";
const pages: Record<string, React.ReactNode> = {
  ...detailFixtures,
  ...communicationFixtures,
  ...studioFixtures,
  ...publicationFixtures,
  "detail-contact": (
    <main className="lux-contact-page">
      <section
        className="lux-contact-layout"
        aria-label="Contactez Le Studio Viral"
      >
        <div className="lux-contact-picture">
          <img src="/images/studio-interior.jpg" alt="" />
          <div>
            <h1>L’innovation prend vie.</h1>
            <a className="lux-whatsapp" href="https://example.org">
              CANAL WHATSAPP OFFICIEL ↗
            </a>
          </div>
        </div>
        <div className="lux-contact-form">
          <h2>Créons la suite.</h2>
          <p>
            Une idée, une envie, une ambition ? Tout commence par un échange.
          </p>
          <ContactForm siteKey="fixture-only-runtime-site-key" />
        </div>
      </section>
    </main>
  ),
  "detail-contact-en": (
    <main className="lux-contact-page">
      <section className="lux-contact-layout">
        <div className="lux-contact-form">
          <h1>Let’s create what’s next.</h1>
          <ContactForm locale="en" siteKey="fixture-runtime-key" />
        </div>
      </section>
    </main>
  ),
  "detail-contact-unconfigured": (
    <main className="lux-contact-page">
      <section className="lux-contact-layout">
        <div className="lux-contact-form">
          <h1>Contact</h1>
          <ContactForm siteKey="" />
        </div>
      </section>
    </main>
  ),
  technologies: <AdminTechnologies />,
  profile: <AdminProfileEditor />,
  "site-content": <AdminSitePages />,
  services: <AdminServices />,
  "": <Dashboard />,
  blog: <Blog />,
  messages: <Messages />,
  media: <Media />,
  catalog: <Catalog />,
  editor: <NewPost />,
  audit: <AdminAuditLog />,
  settings: <AdminBrandSettings />,
  "catalog-new": <AdminCatalogEditor />,
  "catalog-edit": (
    <AdminCatalogEditor id="10000000-0000-4000-8000-000000000002" />
  ),
};
const resources = new Set([
  "categories",
  "pages",
  "testimonials",
  "redirects",
  "users",
]);
function VisualHarness() {
  const [view, setView] = useState(
    new URLSearchParams(location.search).get("view") ?? "",
  );
  useEffect(() => {
    const update = () =>
      setView(new URLSearchParams(location.search).get("view") ?? "");
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  return (
    <>
      <div
        style={{
          background: "#352c18",
          color: "#e5cd94",
          fontSize: 10,
          padding: 6,
          textAlign: "center",
        }}
      >
        VALIDATION ISOLÉE — DONNÉES FICTIVES DE TEST — AUCUNE SESSION DE
        PRODUCTION
      </div>
      <div id="site-content">
        {view.startsWith("detail-") ? (
          <>
            {pages[view]}
            <PublicMotion />
          </>
        ) : (
          <AdminShell>
            <Fragment key={view}>
              {resources.has(view) ? (
                <AdminResourceManager resource={view as AdminResource} />
              ) : (
                pages[view]
              )}
            </Fragment>
          </AdminShell>
        )}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<VisualHarness />);
