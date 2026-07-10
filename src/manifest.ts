import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "../package.json" with { type: "json" };

// Provided at build time; declare to satisfy TypeScript when running type checks

export default defineManifest({
  manifest_version: 3,
  name: "WAREG - WhatsApp Remote Group",
  version: `${pkg.version}`,
  description:
    "A Chrome extension to extract WhatsApp group members and download them as a CSV file. By Muhammad Ismail - muhismail015",
  icons: {
    "16": "logo.png",
    "32": "logo.png",
    "48": "logo.png",
    "128": "logo.png",
  },
  permissions: ["storage", "tabs", "activeTab"],
  host_permissions: ["https://web.whatsapp.com/*"],
  action: {
    default_popup: "popup.html",
    default_icon: {
      "16": "logo.png",
      "32": "logo.png",
    },
  },
  background: {
    service_worker: "src/background/background.ts",
    type: "module",
  },
  content_scripts: [
    {
      matches: ["https://web.whatsapp.com/*"],
      js: ["src/content/content.ts"],
    },
  ],
  web_accessible_resources: [
    {
      resources: ["inject.js", "wppconnect-wa.js"],
      matches: ["https://web.whatsapp.com/*"],
    },
  ],
});
