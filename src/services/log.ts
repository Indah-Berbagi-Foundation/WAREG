/* eslint-disable @typescript-eslint/no-explicit-any */

import { doc, serverTimestamp, setDoc } from "firebase/firestore/lite";

import { auth, db } from "../lib/firebase";
import { getDeviceId } from "../utils/device";
import { getDeviceInfo } from "../utils/deviceInfo";
import { logId } from "../utils/logId";

declare const chrome: any;

// Logging is best effort: a failed write must not block login or export.
export async function addLog(action: string, extra: Record<string, any> = {}) {
  try {
    await writeLog(action, extra);
  } catch (err) {
    console.error("addLog:", err);
  }
}

async function writeLog(action: string, extra: Record<string, any>) {
  const uid = auth.currentUser?.uid;

  if (!uid) return;

  const { username = "" } = await chrome.storage.local.get("username");

  await setDoc(doc(db, "logs", logId(new Date(), username, action)), {
    uid,
    username,
    action,
    created_at: serverTimestamp(),
    device_id: await getDeviceId(),
    device: await getDeviceInfo(),
    ...extra,
  });
}
