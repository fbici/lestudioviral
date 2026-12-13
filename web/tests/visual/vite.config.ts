import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));
export default defineConfig({
  root: path("../.."),
  plugins: [react()],
  resolve: {
    alias: {
      "next/link": path("./link.tsx"),
      "next/navigation": path("./navigation.ts"),
    },
  },
  server: { host: "0.0.0.0", port: 5174, allowedHosts: [".e2b.app"] },
});
