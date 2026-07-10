/* eslint-disable @typescript-eslint/no-explicit-any */

import { doc, getDoc } from "firebase/firestore";

import { db } from "../lib/firebase";
// import { getDeviceId } from "../utils/device";

declare const chrome: any;

export async function verifySession() {
  const storage = await chrome.storage.local.get([
    "logged",
    "userId",
    "device_id",
  ]);

  if (!storage.logged || !storage.userId || !storage.device_id) {
    return false;
  }

  const snap = await getDoc(doc(db, "users", storage.userId));

  if (!snap.exists()) return false;

  const user = snap.data();

  if (!user.is_active) return false;

  if (user.device_id !== storage.device_id) return false;

  return true;
}
