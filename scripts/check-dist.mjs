import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");

function fail(message) {
  throw new Error(`check-dist: ${message}`);
}

async function walk(directory, files = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(absolute, files);
    else files.push(absolute);
  }
  return files;
}

const allowedExtensions = new Set([
  ".html", ".css", ".js", ".mjs", ".json", ".svg", ".woff2", ".mp3", ".wav",
  ".webm", ".mp4", ".webp", ".jpg", ".jpeg", ".png", ".txt", ".md", ".htaccess",
]);
const files = await walk(PUBLIC);
for (const file of files) {
  const relative = path.relative(ROOT, file);
  const extension = path.basename(file) === ".htaccess" ? ".htaccess" : path.extname(file);
  if (!allowedExtensions.has(extension)) fail(`unexpected deployable file type: ${relative}`);
  if (/\.(?:map|gif|psd|ai|zip|log)$/i.test(file)) fail(`unexpected deployable artifact: ${relative}`);
  if (path.basename(file).startsWith(".") && path.basename(file) !== ".htaccess") fail(`hidden file in public/: ${relative}`);
  if ((await stat(file)).size === 0) fail(`empty deployable file: ${relative}`);
}

const topLevel = await readdir(PUBLIC);
for (const name of topLevel) {
  if (["assets", "index.html", "simulators.html", "favorite-games.html", "favorite-music.html", "pets.html", "photography.html", "404.html", ".htaccess"].includes(name)) continue;
  fail(`unexpected top-level deployable entry: ${name}`);
}

const pages = JSON.parse(await readFile(path.join(ROOT, "src/data/pages.json"), "utf8"));
for (const page of Object.values(pages)) {
  if (!files.includes(path.join(PUBLIC, page.file))) fail(`missing generated page: ${page.file}`);
}

const jsFiles = (await readdir(path.join(PUBLIC, "assets/js"))).filter((name) => name.endsWith(".js"));
const entryPoints = new Set(["app.js", "scene-loader.js"]);
for (const page of Object.values(pages)) {
  if (page.script) entryPoints.add(page.script);
}
const reachable = new Set();
const queue = [...entryPoints];
while (queue.length) {
  const name = queue.shift();
  if (reachable.has(name)) continue;
  reachable.add(name);
  const source = await readFile(path.join(PUBLIC, "assets/js", name), "utf8");
  for (const match of source.matchAll(/(?:from\s+|import\s*\(\s*)["'](\.\/[^"']+)["']/g)) {
    const target = match[1].split("?")[0].replace(/^\.\//, "");
    if (!jsFiles.includes(target)) fail(`${name} imports missing module: ${target}`);
    queue.push(target);
  }
}
for (const name of jsFiles) {
  if (!reachable.has(name)) fail(`unused JavaScript module in public/: ${name}`);
}

const cssFiles = (await readdir(path.join(PUBLIC, "assets/css"))).filter((name) => name.endsWith(".css")).sort();
if (cssFiles.join(",") !== "pages.css,styles.css") fail(`unexpected CSS modules: ${cssFiles.join(", ")}`);

const json = JSON.parse(await readFile(path.join(PUBLIC, "assets/data/content.json"), "utf8"));
if (!json.profile || !json.favoriteGames || !json.music || !json.spotify) fail("content.json is incomplete");

const htaccess = await readFile(path.join(PUBLIC, ".htaccess"), "utf8");
for (const required of ["DirectoryIndex index.html", "Options -Indexes", "ErrorDocument 404 /404.html", "X-Content-Type-Options", "ExpiresByType font/woff2", 'ExpiresByType application/javascript "access plus 0 seconds"']) {
  if (!htaccess.includes(required)) fail(`.htaccess is missing: ${required}`);
}

console.log(`check-dist: ok (${files.length} deployable files, ${jsFiles.length} JS modules, ${cssFiles.length} CSS modules)`);
