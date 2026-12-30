import assert from "node:assert/strict";
import { test } from "node:test";
import { isNewerVersion } from "../src/utils/version.ts";

test("compares version numbers, not text", () => {
  assert.equal(isNewerVersion("1.10.0", "1.9.9"), true);
  assert.equal(isNewerVersion("v1.3.0", "1.2.2"), true);
  assert.equal(isNewerVersion("1.3", "1.3.0"), false);
  assert.equal(isNewerVersion("1.2.2", "1.3.0"), false);
  assert.equal(isNewerVersion("soon", "1.3.0"), false);
});
