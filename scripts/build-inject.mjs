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

// Apache-2.0 requires shipping the license with wa-js.
copyFileSync(
  "node_modules/@wppconnect/wa-js/LICENSE",
  "public/wppconnect-wa.LICENSE.txt",
);

copyFileSync(
  "node_modules/@wppconnect/wa-js/dist/wppconnect-wa.js.LICENSE.txt",
  "public/wppconnect-wa.js.LICENSE.txt",
);

console.log("inject.js built");
console.log("Build selesai");
