import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "lestudioviral",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-05",
    compatibilityFlags: ["nodejs_compat"],
    // Match Dashboard observability: keep contact diagnostics enabled without
    // adding an Issues setting that triggers a non-interactive deploy conflict.
    observability: { logs: { enabled: true } },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      MEDIA: bindings.r2({ name: "lsv-media" }),
      CONTACT_LIMIT: bindings.rateLimit({
        namespace: "2026120601",
        simple: { limit: 5, period: 60 },
      }),
      ADMIN_LOGIN_LIMIT: bindings.rateLimit({
        namespace: "2026120602",
        simple: { limit: 10, period: 60 },
      }),
      SUPABASE_SERVICE_ROLE_KEY: bindings.secret(),
      // Public key of the existing widget; its matching secret stays in Cloudflare.
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: bindings.text("0x4AAAAAAGjR4mv52EgcX_gx"),
      TURNSTILE_SECRET_KEY: bindings.secret(),
      BREVO_API_KEY: bindings.secret(),
    },
  }),
});
