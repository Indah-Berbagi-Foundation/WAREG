/* eslint-disable @typescript-eslint/no-explicit-any */

import { FirebaseError } from "firebase/app";
import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth/web-extension";
import {
  doc,
  getDoc,
  increment,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore/lite";

import { auth, db } from "../lib/firebase";
import { getDeviceId } from "../utils/device";
import { getDeviceInfo } from "../utils/deviceInfo";
import { usernameToEmail } from "../utils/username";
import { addLog } from "./log";

declare const chrome: any;

export interface LoginResult {
  success: boolean;
  message?: string;
}

const WRONG_CREDENTIALS = "Username atau password salah";

const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-credential": WRONG_CREDENTIALS,
  "auth/invalid-login-credentials": WRONG_CREDENTIALS,
  "auth/user-not-found": WRONG_CREDENTIALS,
  "auth/wrong-password": WRONG_CREDENTIALS,
  "auth/user-disabled": "Akun tidak aktif",
  "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi nanti.",
  "auth/network-request-failed": "Tidak ada koneksi internet.",
};

export async function login(
  username: string,
  password: string,
): Promise<LoginResult> {
  const email = usernameToEmail(username);

  if (!email) {
    return { success: false, message: WRONG_CREDENTIALS };
  }

  let uid: string;

  try {
    uid = (await signInWithEmailAndPassword(auth, email, password)).user.uid;
  } catch (err) {
    const message = err instanceof FirebaseError && AUTH_ERRORS[err.code];

    if (!message) throw err;

    return { success: false, message };
  }

  try {
    const rejection = await startSession(uid);

    if (rejection) {
      await endSession();
      return { success: false, message: rejection };
    }
  } catch (err) {
    await endSession();
    throw err;
  }

  await addLog("LOGIN");

  return { success: true };
}

// Returns the reason when the account may not be used on this device.
async function startSession(uid: string): Promise<string | null> {
  const ref = doc(db, "users", uid);
  const user = (await getDoc(ref)).data();

  if (!user?.is_active) return "Akun tidak aktif";

  const deviceId = await getDeviceId();

  if (user.device_id && user.device_id !== deviceId) {
    return "Akun sudah terikat dengan perangkat lain.";
  }

  await updateDoc(ref, {
    last_login: serverTimestamp(),
    login_count: increment(1),
    device: await getDeviceInfo(),
    device_id: deviceId,
  });

  await chrome.storage.local.set({ username: user.username });

  return null;
}

export function currentUsername(): string {
  return auth.currentUser?.email?.split("@")[0] ?? "akun";
}

export async function endSession() {
  await signOut(auth);
  // "logged" and "userId" were written by versions before Firebase Auth.
  await chrome.storage.local.remove(["logged", "userId", "username"]);
}

export async function logoutUser() {
  try {
    const uid = auth.currentUser?.uid;

    if (uid) {
      await addLog("LOGOUT");
      await updateDoc(doc(db, "users", uid), {
        last_logout: serverTimestamp(),
      });
    }
  } catch (err) {
    console.error("logout:", err);
  } finally {
    await endSession();
  }
}
