/* eslint-disable @typescript-eslint/no-explicit-any */

import { doc, getDoc } from "firebase/firestore/lite";

import { db } from "../lib/firebase";
import { isNewerVersion } from "../utils/version";

declare const chrome: any;

export interface Update {
  version: string;
  url: string;
}

// Best effort: a failed check must not disturb the export.
export async function checkForUpdate(): Promise<Update | null> {
  try {
    const data = (await getDoc(doc(db, "config", "extension"))).data();
    const version = String(data?.latest_version ?? "");
    const url = String(data?.download_url ?? "");

    if (!version || !url.startsWith("https://")) return null;

    return isNewerVersion(version, chrome.runtime.getManifest().version)
      ? { version, url }
      : null;
  } catch (err) {
    console.warn("checkForUpdate:", err);
    return null;
  }
}
