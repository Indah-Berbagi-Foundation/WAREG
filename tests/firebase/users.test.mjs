import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "run with npm run test:firebase");
assert.ok(process.env.FIREBASE_AUTH_EMULATOR_HOST);

// The Auth emulator resolves client sign-ins to the project it was started with.
const projectId = process.env.GCLOUD_PROJECT;
assert.match(projectId, /^demo-/);
initializeApp({ projectId });
const auth = getAuth();
const users = getFirestore().collection("users");

const cwd = mkdtempSync(join(tmpdir(), "wareg-users-"));
const run = (...args) =>
  execFileSync(process.execPath, [resolve("scripts/users.mjs"), ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, FIREBASE_PROJECT: projectId },
  });

async function canSignIn(email, password) {
  const res = await fetch(
    `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=x`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    },
  );
  return res.ok;
}

test("migrates users, then removes plain-text passwords", async () => {
  await users.doc("doc1").set({ username: "Ani", password: "old", is_active: true });
  await users.doc("doc2").set({ username: "bad name", password: "old" });
  await users.doc("doc3").set({ username: "dup", password: "old" });
  await users.doc("doc4").set({ username: "DUP", password: "old" });

  assert.match(run("migrate"), /CREATE {2}Ani/);
  assert.equal((await auth.listUsers()).users.length, 0, "dry run changes nothing");

  assert.match(run("migrate", "--apply"), /1 to create or created, 3 skipped/);
  const file = readdirSync(cwd).find((name) => name.startsWith("credentials-"));
  const [name, password] = readFileSync(join(cwd, file), "utf8").trim().split(",");
  assert.equal(name, "Ani");
  assert.equal((await auth.getUserByEmail("ani@wareg.local")).uid, "doc1");
  assert.ok(await canSignIn("ani@wareg.local", password));
  assert.equal(await canSignIn("ani@wareg.local", "old"), false);

  assert.match(run("migrate", "--apply"), /EXISTS {2}Ani/);

  run("remove-passwords");
  assert.equal((await users.doc("doc1").get()).data().password, "old");
  run("remove-passwords", "--apply");
  assert.equal("password" in (await users.doc("doc1").get()).data(), false);
  assert.equal((await users.doc("doc2").get()).data().password, "old");
});

test("adds an account and resets its password", async () => {
  const first = run("add", "budi").trim().split(": ")[1];
  assert.ok(await canSignIn("budi@wareg.local", first));
  const second = run("reset", "budi").trim().split(": ")[1];
  assert.equal(await canSignIn("budi@wareg.local", first), false);
  assert.ok(await canSignIn("budi@wareg.local", second));

  run("reset", "budi", "pilihan sendiri");
  assert.equal(await canSignIn("budi@wareg.local", second), false);
  assert.ok(await canSignIn("budi@wareg.local", "pilihan sendiri"));
  assert.throws(() => run("reset", "budi", "pendek"), /at least 8/);
  assert.ok(await canSignIn("budi@wareg.local", "pilihan sendiri"));
});

test("releases bound devices", async () => {
  await users.doc("doc1").update({ device_id: "d1" });
  await users.doc("doc3").update({ device_id: "d3" });
  const device = async (id) => (await users.doc(id).get()).data().device_id;

  run("release-device", "Ani");
  assert.equal(await device("doc1"), undefined);
  assert.equal(await device("doc3"), "d3");

  run("release-device", "--all");
  assert.equal(await device("doc3"), "d3", "dry run changes nothing");
  run("release-device", "--all", "--apply");
  assert.equal(await device("doc3"), undefined);
});

test("tidies old logs without losing data", async () => {
  const logs = getFirestore().collection("logs");
  const created_at = new Date("2026-12-29T15:43:01Z");
  await logs.doc("Zx9").set({
    username: "Ani",
    action: "DOWNLOAD_CSV",
    created_at,
    device_id: "d1",
    group_name: "Tim",
    total_member: 2,
    os: "Windows",
    cpu: 8,
  });
  await logs.doc("broken").set({ action: "LOGIN" });

  run("tidy-logs");
  assert.ok((await logs.doc("Zx9").get()).exists, "dry run changes nothing");
  run("tidy-logs", "--apply");

  const { docs } = await logs.get();
  assert.equal(docs.length, 2);
  assert.match(docs[0].id, /^2026-12-29_22-43-01_Ani_DOWNLOAD_CSV_/);
  const { created_at: time, ...data } = docs[0].data();
  assert.equal(time.toDate().getTime(), created_at.getTime());
  assert.deepEqual(data, {
    username: "Ani",
    action: "DOWNLOAD_CSV",
    device_id: "d1",
    group_name: "Tim",
    total_member: 2,
    device: { os: "Windows", cpu: 8 },
  });
  assert.match(run("tidy-logs", "--apply"), /0 of 2 logs/);
});
