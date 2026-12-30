import { FirebaseError } from "firebase/app";
import { doc, getDoc } from "firebase/firestore/lite";

import { auth, db } from "../lib/firebase";
import { getDeviceId } from "../utils/device";

// Throws when the check itself fails, for example while offline.
export async function verifySession(): Promise<boolean> {
  await auth.authStateReady();

  if (!auth.currentUser) return false;

  try {
    const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
    const user = snap.data();

    return !!user?.is_active && user.device_id === (await getDeviceId());
  } catch (err) {
    if (err instanceof FirebaseError && err.code === "permission-denied") {
      return false;
    }

    throw err;
  }
}
