import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  throw new Error(`check-media: ${message}`);
}

async function walk(directory, files = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(absolute, files);
    else files.push(absolute);
  }
  return files;
}

const audioDir = path.join(ROOT, "public/assets/audio");
const audioFiles = (await walk(audioDir)).filter((file) => !file.endsWith("LICENSES.md"));
if (audioFiles.length === 0) fail("no local audio files found");
for (const file of audioFiles) {
  if (!/\.(?:mp3|wav)$/i.test(file)) fail(`unexpected audio format: ${path.relative(ROOT, file)}`);
}

const licenses = await readFile(path.join(audioDir, "LICENSES.md"), "utf8");
for (const required of ["FluidR3", "CC BY 3.0", "open-drums", "public domain", "never hotlinks"]) {
  if (!licenses.includes(required)) fail(`audio licenses are missing: ${required}`);
}
for (const required of ["guitar/acoustic", "guitar/electric", "piano", "drums"]) {
  if (!licenses.includes(required)) fail(`audio licenses are missing a source family: ${required}`);
}

const fontLicenses = await readdir(path.join(ROOT, "public/assets/fonts"));
for (const required of ["OFL-PixelifySans.txt", "OFL-VT323.txt"]) {
  if (!fontLicenses.includes(required)) fail(`missing font license: ${required}`);
}
if (!fontLicenses.some((file) => file.endsWith(".woff2"))) fail("no local font files found");

const vendorLicenses = await readdir(path.join(ROOT, "public/assets/vendor"));
for (const required of ["LICENSE.bootstrap.txt", "LICENSE.three.txt"]) {
  if (!vendorLicenses.includes(required)) fail(`missing vendor license: ${required}`);
}

const mediaFiles = await walk(path.join(ROOT, "public/assets/media"));
for (const file of mediaFiles) {
  const relative = path.relative(ROOT, file);
  if (!/\.(?:webm|mp4|webp|jpg|jpeg|png)$/i.test(file)) fail(`unexpected deployable media format: ${relative}`);
  if (/\.gif$/i.test(file)) fail(`source GIFs must stay in media-src: ${relative}`);
}
for (const file of mediaFiles.filter((entry) => /\.(?:webm|mp4)$/i.test(entry))) {
  const base = file.replace(/\.(?:webm|mp4)$/i, "");
  const posters = [`${base}-poster.webp`, `${base}-poster.jpg`, `${base}-poster.jpeg`, `${base}-poster.png`];
  if (!posters.some((poster) => mediaFiles.includes(poster))) fail(`video is missing a poster: ${path.relative(ROOT, file)}`);
}

const sourceGifs = await walk(path.join(ROOT, "media-src/favorite-games"));
for (const file of sourceGifs) {
  if (!/\.(?:gif|webm|mp4)$/i.test(file)) fail(`unexpected source media format: ${path.relative(ROOT, file)}`);
}

console.log(`check-media: ok (${audioFiles.length} audio files, ${mediaFiles.length} deployable media files)`);
