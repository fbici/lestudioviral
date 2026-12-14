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
  "detail-contact": (
    <main
      style={{
        padding: "30px var(--page-gutter)",
        maxWidth: 1000,
        margin: "auto",
      }}
    >
      <h1>Parlons de votre projet.</h1>
      <ContactForm />
    </main>
  ),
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
