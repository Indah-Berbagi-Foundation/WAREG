import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "../package.json" with { type: "json" };

export default defineManifest({
  manifest_version: 3,
  // Public key that fixes the extension ID. Without it the ID depends on the
  // install folder, and a new ID loses the stored device_id and locks users out.
  key: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA25VbrEXWUy2NKaWZAYJNK+bHQMeI0dzunlIVj/+jd0fwo+luIjXyTiepDIfESIn5lmHKl8+2X6zlbakASl4LKOTuJtkvOGxa9Ual8FUYxh0+IDJTVCx0UkN2mMB+OBqr6FB1x+OX4JzXefLYVS/aXUgXp967sMiQWpAPGVCPeF+oEHWMJMGAwaf/rccw4NqMG8KPQuP2JrhI9kvOQd/5qFsHW6rB4tKlCS6HjvWNoLW5Pofwnp6m7jXNS4jqL2epy3H3fmOTluNj30eBEYQZTSTlGW3P8f2gTWBEUO9ItFkLhxp86WGIvXEe+XBAYfn3sf9wCkBLSzUHM/+vNJbqVQIDAQAB",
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
  permissions: ["storage"],
  host_permissions: ["https://web.whatsapp.com/*"],
  action: {
    default_popup: "popup.html",
    default_icon: {
      "16": "logo.png",
      "32": "logo.png",
    },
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
