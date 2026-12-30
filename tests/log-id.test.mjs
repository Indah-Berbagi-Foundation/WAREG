import assert from "node:assert/strict";
import { test } from "node:test";
import { logId } from "../src/utils/logId.ts";

test("log IDs are readable and sort by Jakarta time", () => {
  const first = logId(new Date("2026-12-29T16:59:59Z"), "tim01", "LOGIN");
  const second = logId(new Date("2026-12-29T17:00:00Z"), "dev", "LOGOUT");
  assert.match(first, /^2026-12-29_23-59-59_tim01_LOGIN_[0-9a-f]{4}$/);
  assert.match(second, /^2026-12-30_00-00-00_dev_LOGOUT_/);
  assert.ok(first < second);
  assert.match(logId(new Date(), "a/b c", "LOGIN"), /_a-b-c_LOGIN_/);
});
