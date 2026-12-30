import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { crx } from "@crxjs/vite-plugin";
import pkg from "./package.json" with { type: "json" };

import manifest from "./src/manifest.ts";

export default defineConfig({
  plugins: [react(), tailwindcss(), crx({ manifest })],
  build: {
    license: { fileName: "THIRD_PARTY_LICENSES.md" },
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
});
