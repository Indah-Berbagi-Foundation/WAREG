// Account administration. Needs a service account key:
//   GOOGLE_APPLICATION_CREDENTIALS=<path to key.json>
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { logId } from "../src/utils/logId.ts";
import { usernameToEmail } from "../src/utils/username.ts";

const USAGE = `Usage:
  node scripts/users.mjs migrate [--apply]           create Auth accounts for existing users
  node scripts/users.mjs remove-passwords [--apply]  delete plain-text passwords from Firestore
  node scripts/users.mjs add <username> [password]    create a new account
  node scripts/users.mjs reset <username> [password]  set a new password
  node scripts/users.mjs release-device <username>   let the account log in on another device
  node scripts/users.mjs release-device --all [--apply]
  node scripts/users.mjs tidy-logs [--apply]         give old logs sortable IDs and group device info
Without [password], a random one is generated.
Without --apply, bulk commands only show what would change.`;

const { values, positionals } = parseArgs({
  options: {
    apply: { type: "boolean", default: false },
    all: { type: "boolean", default: false },
  },
  allowPositionals: true,
});
const [command, username, customPassword] = positionals;

const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!process.env.FIRESTORE_EMULATOR_HOST && !(keyFile && existsSync(keyFile))) {
  console.error(
    keyFile
      ? `Service account key not found: ${keyFile}`
      : "GOOGLE_APPLICATION_CREDENTIALS is not set in this terminal.",
  );
  process.exit(1);
}

initializeApp({ projectId: process.env.FIREBASE_PROJECT ?? "webees-121074" });
const auth = getAuth();
const users = getFirestore().collection("users");

const newPassword = () => randomBytes(12).toString("base64url");

function choosePassword() {
  if (customPassword === undefined) return newPassword();
  if (customPassword.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }
  return customPassword;
}

function requireEmail(name) {
  const email = usernameToEmail(name ?? "");
  if (!email) {
    throw new Error("Username may only contain a-z, 0-9, dot, _ and -");
  }
  return email;
}

async function findAccount(uid) {
  try {
    return await auth.getUser(uid);
  } catch (err) {
    if (err.code === "auth/user-not-found") return null;
    throw err;
  }
}

async function migrate() {
  const { docs } = await users.get();
  const owners = new Map();
  for (const { id, data } of docs.map((d) => ({ id: d.id, data: d.data() }))) {
    const email = usernameToEmail(String(data.username ?? ""));
    owners.set(email, [...(owners.get(email) ?? []), id]);
  }

  const file = `credentials-${Date.now()}.csv`;
  let created = 0;
  let skipped = 0;

  for (const doc of docs) {
    const name = String(doc.data().username ?? "");
    const email = usernameToEmail(name);
    const label = `${name || "(no username)"} [${doc.id}]`;

    if (!email) {
      console.log(`SKIP    ${label}: unsupported username`);
      skipped++;
    } else if (owners.get(email).length > 1) {
      console.log(`SKIP    ${label}: username used by several documents`);
      skipped++;
    } else if (await findAccount(doc.id)) {
      console.log(`EXISTS  ${label}`);
    } else if (!values.apply) {
      console.log(`CREATE  ${label}`);
      created++;
    } else {
      const password = newPassword();
      // The document ID becomes the uid, so no Firestore data has to move.
      await auth.createUser({ uid: doc.id, email, password });
      appendFileSync(file, `${name},${password}\n`, { mode: 0o600 });
      console.log(`CREATED ${label}`);
      created++;
    }
  }

  console.log(`\n${created} to create or created, ${skipped} skipped.`);
  if (values.apply && created > 0) {
    console.log(`New passwords: ${file}. Hand them out, then delete the file.`);
  }
}

async function removePasswords() {
  const { docs } = await users.get();
  for (const doc of docs.filter((d) => "password" in d.data())) {
    const name = doc.data().username;
    if (!(await findAccount(doc.id))) {
      console.log(`SKIP    ${name}: no Auth account, run migrate first`);
    } else if (values.apply) {
      await doc.ref.update({ password: FieldValue.delete() });
      console.log(`REMOVED ${name}`);
    } else {
      console.log(`REMOVE  ${name}`);
    }
  }
}

async function add() {
  const email = requireEmail(username);
  const password = choosePassword();
  const { uid } = await auth.createUser({ email, password });
  await users.doc(uid).set({ username: username.trim(), is_active: true });
  console.log(`${username}: ${password}`);
}

async function reset() {
  const { uid } = await auth.getUserByEmail(requireEmail(username));
  const password = choosePassword();
  await auth.updateUser(uid, { password });
  await auth.revokeRefreshTokens(uid);
  console.log(`${username}: ${password}`);
}

async function releaseDevice() {
  if (!values.all) {
    const { uid } = await auth.getUserByEmail(requireEmail(username));
    await users.doc(uid).update({ device_id: FieldValue.delete() });
    console.log(`RELEASED ${username}`);
    return;
  }

  const { docs } = await users.get();
  for (const doc of docs.filter((d) => d.data().device_id)) {
    if (values.apply) await doc.ref.update({ device_id: FieldValue.delete() });
    console.log(`${values.apply ? "RELEASED" : "RELEASE "} ${doc.data().username}`);
  }
}

const LOG_FIELDS = [
  "uid",
  "username",
  "action",
  "created_at",
  "device_id",
  "device",
  "group_name",
  "total_member",
];

async function tidyLogs() {
  const db = getFirestore();
  const { docs } = await db.collection("logs").get();
  let count = 0;

  for (const doc of docs) {
    if (/^\d{4}-\d\d-\d\d_/.test(doc.id)) continue;

    const old = doc.data();
    if (typeof old.created_at?.toDate !== "function") {
      console.log(`SKIP    ${doc.id}: no created_at`);
      continue;
    }

    const id = logId(
      old.created_at.toDate(),
      String(old.username ?? ""),
      String(old.action ?? "UNKNOWN"),
    );
    const data = { device: {} };
    for (const [key, value] of Object.entries(old)) {
      if (LOG_FIELDS.includes(key)) data[key] = value;
      else data.device[key] = value;
    }

    if (values.apply) {
      // One batch, so a log is never lost or duplicated.
      const batch = db.batch();
      batch.create(db.collection("logs").doc(id), data);
      batch.delete(doc.ref);
      await batch.commit();
    }
    console.log(`${values.apply ? "RENAMED" : "RENAME "} ${id}`);
    count++;
  }

  console.log(`\n${count} of ${docs.length} logs.`);
}

const commands = {
  migrate,
  "remove-passwords": removePasswords,
  add,
  reset,
  "release-device": releaseDevice,
  "tidy-logs": tidyLogs,
};

if (!Object.hasOwn(commands, command ?? "")) {
  console.error(USAGE);
  process.exit(1);
}

const isBulk =
  ["migrate", "remove-passwords", "tidy-logs"].includes(command) || values.all;

if (isBulk && !values.apply) {
  console.log("Dry run. Add --apply to make changes.\n");
}

await commands[command]();
