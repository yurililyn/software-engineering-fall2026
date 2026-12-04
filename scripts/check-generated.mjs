import { readFile } from "node:fs/promises";
import path from "node:path";
import { renderAll } from "./build.mjs";

function fail(message) {
  throw new Error(`check-generated: ${message}`);
}

const { outputs, version } = await renderAll();
for (const [file, expected] of outputs) {
  const actual = await readFile(path.join(process.cwd(), "public", file), "utf8");
  if (actual !== expected) {
    fail(`public/${file} is stale; run npm run build`);
  }
}

console.log(`check-generated: ok (${outputs.size} pages match asset version ${version})`);
