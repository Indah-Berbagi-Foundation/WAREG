import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

const { outputFiles } = await build({
  entryPoints: ["src/utils/csv.ts"],
  bundle: true,
  format: "esm",
  platform: "browser",
  write: false,
});
const csv = await import(
  `data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`
);

test("neutralises spreadsheet formulas in member names", () => {
  const text = csv.toCSV([{ name: '=HYPERLINK("http://x")', phoneNumber: "1" }]);
  assert.match(text, /'=HYPERLINK/);
});

test("starts with a UTF-8 BOM for Excel", () => {
  assert.equal(csv.toCSV([{ name: "é" }]).charCodeAt(0), 0xfeff);
});

test("removes characters that are invalid in file names", () => {
  assert.equal(csv.safeFilename('a/b:c*?"<>|\\d\n'), "a_b_c_______d_");
});
