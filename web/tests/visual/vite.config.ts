import { realpathSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));
export default defineConfig({
  root: path("../.."),
  plugins: [react()],
  define: {
    "process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY": JSON.stringify(
      "fixture-only-public-site-key",
    ),
  },
  resolve: {
    alias: {
      "next/link": path("./link.tsx"),
      "next/navigation": path("./navigation.ts"),
    },
  },
  server: {
    fs: { allow: [path("../.."), realpathSync(path("../../node_modules"))] },
    host: "0.0.0.0",
    port: 5174,
    allowedHosts: [".e2b.app"],
  },
});
