import { build } from "esbuild";
import { copyFileSync } from "fs";

await build({
  entryPoints: ["src/injected/inject.ts"],
  outfile: "public/inject.js",
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: false,
  sourcemap: false,
});

copyFileSync(
  "node_modules/@wppconnect/wa-js/dist/wppconnect-wa.js",
  "public/wppconnect-wa.js",
);

console.log("inject.js built");
console.log("Build selesai");
