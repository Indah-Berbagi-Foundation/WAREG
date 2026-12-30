import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  serverTimestamp,
  setDoc,
  setLogLevel,
  updateDoc,
} from "firebase/firestore";

// Denied requests are expected here and would flood the output.
setLogLevel("silent");

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-wareg-rules",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const seed = (id, data) => setDoc(doc(ctx.firestore(), "users", id), data);
    await seed("ani", { username: "ani", is_active: true });
    await seed("budi", { username: "budi", is_active: true, device_id: "d1" });
    await seed("off", { username: "off", is_active: false, device_id: "d1" });
  });
});

const as = (uid) => env.authenticatedContext(uid).firestore();
const user = (db, id) => doc(db, "users", id);
const log = (extra = {}) => ({
  uid: "budi",
  username: "budi",
  device_id: "d1",
  action: "LOGIN",
  created_at: serverTimestamp(),
  ...extra,
});
const LOG_ID = "2026-12-29_22-43-01_budi_LOGIN_a1b2";
const addLog = (uid, data, id = LOG_ID) =>
  setDoc(doc(as(uid), "logs", id), data);

test("anonymous visitors cannot read or write anything", async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(user(db, "ani")));
  await assertFails(getDocs(collection(db, "users")));
  await assertFails(updateDoc(user(db, "ani"), { login_count: 1 }));
  await assertFails(addDoc(collection(db, "logs"), log()));
});

test("users read only their own document", async () => {
  await assertSucceeds(getDoc(user(as("ani"), "ani")));
  await assertFails(getDoc(user(as("ani"), "budi")));
  await assertFails(getDocs(collection(as("ani"), "users")));
});

test("login binds the device once", async () => {
  const login = (device_id) => ({
    last_login: serverTimestamp(),
    login_count: increment(1),
    device: { os: "Windows" },
    device_id,
  });
  await assertSucceeds(updateDoc(user(as("ani"), "ani"), login("d1")));
  await assertSucceeds(updateDoc(user(as("ani"), "ani"), login("d1")));
  await assertFails(updateDoc(user(as("ani"), "ani"), login("d2")));
  await assertFails(updateDoc(user(as("ani"), "ani"), { device_id: "" }));
});

test("users cannot change protected fields", async () => {
  await assertFails(updateDoc(user(as("off"), "off"), { is_active: true }));
  await assertFails(updateDoc(user(as("off"), "off"), { login_count: 1 }));
  await assertFails(updateDoc(user(as("ani"), "ani"), { username: "budi" }));
  await assertFails(updateDoc(user(as("ani"), "budi"), { login_count: 1 }));
  await assertFails(
    updateDoc(user(as("ani"), "ani"), { last_login: new Date(0) }),
  );
  await assertFails(deleteDoc(user(as("ani"), "ani")));
});

test("a self-registered account gets no access", async () => {
  const profile = { username: "x", is_active: true };
  await assertFails(setDoc(user(as("stranger"), "stranger"), profile));
  await assertFails(addLog("stranger", log({ uid: "stranger" })));
});

test("active users can read, but not change, the release info", async () => {
  const release = (db) => doc(db, "config", "extension");
  await assertSucceeds(getDoc(release(as("ani"))));
  await assertFails(getDoc(release(as("off"))));
  await assertFails(getDoc(release(as("stranger"))));
  await assertFails(setDoc(release(as("ani")), { latest_version: "9.0.0" }));
  await assertFails(getDoc(doc(as("ani"), "config", "other")));
});

test("logs are append-only and cannot be forged", async () => {
  await assertSucceeds(addLog("budi", log()));
  await assertSucceeds(
    addLog(
      "budi",
      log({
        action: "DOWNLOAD_CSV",
        group_name: "Tim",
        total_member: 2,
        device: { os: "Windows" },
      }),
      "2026-12-29_22-44-00_budi_DOWNLOAD_CSV_c3d4",
    ),
  );
  await assertFails(addLog("budi", log()), "existing log cannot be replaced");
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((ctx) =>
    setDoc(user(ctx.firestore(), "budi"), {
      username: "budi",
      is_active: true,
      device_id: "d1",
    }),
  );
  await assertFails(addLog("budi", log(), "random-id"));
  await assertFails(addLog("budi", log({ username: "ani" })));
  await assertFails(addLog("budi", log({ uid: "ani" })));
  await assertFails(addLog("budi", log({ device_id: "d2" })));
  await assertFails(addLog("budi", log({ action: "OTHER" })));
  await assertFails(addLog("budi", log({ created_at: new Date(0) })));
  await assertFails(addLog("budi", log({ password: "x" })));
  await assertFails(addLog("off", log({ uid: "off", username: "off" })));
  await assertFails(getDocs(collection(as("budi"), "logs")));
});
