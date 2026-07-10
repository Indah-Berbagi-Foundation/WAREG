/* eslint-disable @typescript-eslint/no-explicit-any */

import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import { db } from "../lib/firebase";
import { getDeviceId } from "../utils/device";
import { getDeviceInfo } from "../utils/deviceInfo";

declare const chrome: any;

export async function addLog(action: string, extra: Record<string, any> = {}) {
  const storage = await chrome.storage.local.get(["username"]);

  const device = await getDeviceInfo();

  await addDoc(collection(db, "logs"), {
    username: storage.username,
    device_id: await getDeviceId(),
    ...device,
    action,
    created_at: serverTimestamp(),
    ...extra,
  });
}
