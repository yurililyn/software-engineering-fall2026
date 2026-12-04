import { copyFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/assets/vendor");

await mkdir(OUT, { recursive: true });

await build({
  entryPoints: [path.join(ROOT, "src/vendor/three-entry.js")],
  bundle: true,
  format: "esm",
  minify: true,
  legalComments: "none",
  outfile: path.join(OUT, "three.module.js"),
  logLevel: "silent",
});

await copyFile(
  path.join(ROOT, "node_modules/bootstrap/dist/css/bootstrap.min.css"),
  path.join(OUT, "bootstrap.min.css"),
);
await copyFile(
  path.join(ROOT, "node_modules/bootstrap/LICENSE"),
  path.join(OUT, "LICENSE.bootstrap.txt"),
);
await copyFile(
  path.join(ROOT, "node_modules/three/LICENSE"),
  path.join(OUT, "LICENSE.three.txt"),
);

const notices = [
  "Vendored third-party assets for the static build.",
  "",
  "Bootstrap 5.3.9 — MIT — https://github.com/twbs/bootstrap",
  "Three.js 0.187.0 — MIT — https://github.com/mrdoob/three.js",
  "",
  "Bootstrap CSS is copied unmodified from the npm package.",
  "Three.js is bundled from the npm package with esbuild.",
];
await writeFile(path.join(OUT, "README.txt"), `${notices.join("\n")}\n`);
console.log("Built local vendor assets: bootstrap.min.css, three.module.js, licenses.");
