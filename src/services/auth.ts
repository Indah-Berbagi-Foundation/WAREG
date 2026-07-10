/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
  serverTimestamp,
  increment,
} from "firebase/firestore";

import { db } from "../lib/firebase";
import { getDeviceId } from "../utils/device";
import { addLog } from "./log";
import { getDeviceInfo } from "../utils/deviceInfo";

declare const chrome: any;
export interface LoginResult {
  success: boolean;
  message?: string;
  user?: any;
}

export async function login(
  username: string,
  password: string,
): Promise<LoginResult> {
  const q = query(collection(db, "users"), where("username", "==", username));

  const snap = await getDocs(q);
  if (snap.empty) {
    return {
      success: false,
      message: "Username atau password salah",
    };
  }

  const doc = snap.docs[0];
  const user = doc.data();

  if (user.password !== password) {
    return {
      success: false,
      message: "Username atau password salah",
    };
  }
  if (!user.is_active) {
    return {
      success: false,
      message: "Akun tidak aktif",
    };
  }

  const deviceId = await getDeviceId();
  const deviceInfo = await getDeviceInfo();

  if (user.device_id && user.device_id !== deviceId) {
    return {
      success: false,
      message: "Akun sudah terikat dengan perangkat lain.",
    };
  }

  const updateData: any = {
    last_login: serverTimestamp(),
    login_count: increment(1),
    device: deviceInfo,
  };

  if (!user.device_id) {
    updateData.device_id = deviceId;
  }

  await updateDoc(doc.ref, updateData);

  await chrome.storage.local.set({
    userId: doc.id,
    username,
    logged: true,
    device_id: deviceId,
  });

  await addLog("LOGIN", {
    device_id: deviceId,
  });

  return {
    success: true,
    user,
  };
}

export async function logoutUser(userId: string) {
  const ref = doc(db, "users", userId);

  await updateDoc(ref, {
    last_logout: serverTimestamp(),
  });

  await addLog("LOGOUT");
  await chrome.storage.local.remove(["logged", "userId", "username"]);

  // await chrome.storage.local.clear();
}
