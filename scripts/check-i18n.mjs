import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { translations } from "../public/assets/js/translations.js";
import { pageTranslations } from "../public/assets/js/page-copy.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const languages = ["en", "ru", "kz"];
const dynamicPrefixes = ["page.", "nav.", "genres."];

function fail(message) {
  throw new Error(`check-i18n: ${message}`);
}

async function walk(directory, extension, files = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(absolute, extension, files);
    else if (absolute.endsWith(extension)) files.push(absolute);
  }
  return files;
}

const merged = {};
for (const language of languages) {
  if (!translations[language]) fail(`missing base translations for ${language}`);
  if (!pageTranslations[language]) fail(`missing page translations for ${language}`);
  merged[language] = { ...translations[language], ...pageTranslations[language] };
}

const allKeys = new Set(Object.keys(merged.en));
for (const language of languages) {
  const keys = new Set(Object.keys(merged[language]));
  const missing = [...allKeys].filter((key) => !keys.has(key));
  const extra = [...keys].filter((key) => !allKeys.has(key));
  if (missing.length) fail(`${language} is missing keys: ${missing.join(", ")}`);
  if (extra.length) fail(`${language} has extra keys: ${extra.join(", ")}`);
  for (const key of keys) {
    if (typeof merged[language][key] !== "string" || !merged[language][key].trim()) {
      fail(`${language}.${key} must be a non-empty string`);
    }
  }
}

const used = new Set();
for (const file of await walk(path.join(ROOT, "src"), ".html")) {
  const html = await readFile(file, "utf8");
  for (const match of html.matchAll(/data-i18n(?:-aria-label|-placeholder)?="([^"]+)"/g)) {
    used.add(match[1]);
  }
}
for (const file of await walk(path.join(ROOT, "public"), ".html")) {
  const html = await readFile(file, "utf8");
  for (const match of html.matchAll(/data-i18n(?:-aria-label|-placeholder)?="([^"]+)"/g)) {
    used.add(match[1]);
  }
}

const jsFiles = [
  "public/assets/js/app.js",
  "public/assets/js/bg-player.js",
  "public/assets/js/favorites.js",
  "public/assets/js/music.js",
  "public/assets/js/pets.js",
  "public/assets/js/photography.js",
  "public/assets/js/sequencer.js",
  "public/assets/js/sfx.js",
];
for (const relative of jsFiles) {
  const source = await readFile(path.join(ROOT, relative), "utf8");
  for (const match of source.matchAll(/\b(?:text|t|translated)\(\s*["']([^"']+)["']/g)) used.add(match[1]);
  for (const match of source.matchAll(/siteText\?\.\(\s*["']([^"']+)["']/g)) used.add(match[1]);
  for (const match of source.matchAll(/"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)'/g)) {
    const key = match[1] ?? match[2];
    if (allKeys.has(key)) used.add(key);
  }
}

const pages = JSON.parse(await readFile(path.join(ROOT, "src/data/pages.json"), "utf8"));
for (const page of Object.values(pages)) {
  used.add(`page.${page.i18nKey}.title`);
  used.add(`page.${page.i18nKey}.description`);
  if (page.nav) used.add(`nav.${page.nav}`);
}
used.add("document.title");
used.add("meta.description");
used.add("data.error");

const content = JSON.parse(await readFile(path.join(ROOT, "public/assets/data/content.json"), "utf8"));
for (const game of content.favoriteGames ?? []) used.add(game.genreLabel);

const missing = [...used].filter((key) => !allKeys.has(key));
if (missing.length) fail(`used but undefined: ${missing.join(", ")}`);

const unused = [...allKeys].filter((key) => !used.has(key));
if (unused.length) fail(`defined but unused: ${unused.join(", ")}`);

const dynamic = [...used].filter((key) => dynamicPrefixes.some((prefix) => key.startsWith(prefix)));
console.log(`check-i18n: ok (${allKeys.size} keys × ${languages.length} languages, ${dynamic.length} dynamic page keys)`);
