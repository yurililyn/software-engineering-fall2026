import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  throw new Error(`check-docs: ${message}`);
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

const docs = [
  "README.md",
  "AGENTS.md",
  "docs/requirements.md",
  "docs/sitemap.md",
  "docs/wireframes.md",
  "docs/architecture.md",
  "docs/design.md",
  "docs/testing.md",
  "docs/decisions.md",
  "docs/media.md",
  "docs/diagrams/component.puml",
  "docs/diagrams/sequence.puml",
];
const contents = new Map();
for (const file of docs) {
  if (!(await exists(path.join(ROOT, file)))) fail(`missing documentation file: ${file}`);
  const source = await readFile(path.join(ROOT, file), "utf8");
  if (source.trim().length < 200) fail(`${file} is too short to be useful`);
  contents.set(file, source);
}

const readme = contents.get("README.md");
for (const required of [
  "## Overview",
  "## Architecture",
  "## Local Preview",
  "## Verification",
  "## InfinityFree Deployment",
  "## Spotify",
  "## Media Pipeline",
  "## Requirement-to-Implementation Traceability",
  "## Credits",
  "npm run verify",
  "npm run build",
  "python3 -m http.server 8080 -d public",
  "8090",
  "htdocs/",
  "Bootstrap 5.3.9",
  "three@0.187.0",
]) {
  if (!readme.includes(required)) fail(`README is missing: ${required}`);
}

const sitemap = contents.get("docs/sitemap.md");
for (const required of ["index.html", "simulators.html", "favorite-games.html", "favorite-music.html", "pets.html", "photography.html", "404.html", "Home", "Simulators", "Favorite Games", "Music", "My Pets", "Photography"]) {
  if (!sitemap.includes(required)) fail(`sitemap is missing: ${required}`);
}

const wireframes = contents.get("docs/wireframes.md");
for (const required of ["Desktop", "Mobile", "375", "1280", "Home", "Simulators", "Favorite Games", "Music", "My Pets", "Photography"]) {
  if (!wireframes.includes(required)) fail(`wireframes are missing: ${required}`);
}

const requirements = contents.get("docs/requirements.md");
if (!requirements.includes("Acceptance Criteria")) fail("requirements.md is missing Acceptance Criteria");
const requirementIds = [...requirements.matchAll(/\b(?:FR|NFR)-\d{2}\b/g)].map((match) => match[0]);
if (new Set(requirementIds).size < 20) fail("requirements.md does not define enough traceable requirements");
for (const id of new Set(requirementIds)) {
  if (!readme.includes(id)) fail(`README traceability is missing ${id}`);
}

for (const file of ["docs/diagrams/component.puml", "docs/diagrams/sequence.puml"]) {
  const source = contents.get(file);
  if (!source.includes("@startuml") || !source.includes("@enduml")) fail(`${file} is not a complete PlantUML diagram`);
}
if (!/component\s+/.test(contents.get("docs/diagrams/component.puml"))) fail("component.puml does not define components");
if (!/->/.test(contents.get("docs/diagrams/sequence.puml"))) fail("sequence.puml does not define interactions");

for (const file of ["docs/architecture.md", "docs/design.md", "docs/testing.md", "docs/decisions.md", "docs/media.md"]) {
  const source = contents.get(file);
  for (const term of ["jsDelivr", "Bootstrap 5.3.3", "#about", "#instruments", "#github", "#music"]) {
    if (source.includes(term)) fail(`${file} contains stale reference: ${term}`);
  }
}

for (const [file, source] of contents) {
  for (const match of source.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = match[1].split("#")[0];
    if (!target || /^(?:https?:|mailto:|tel:)/.test(target)) continue;
    const resolved = path.resolve(path.dirname(path.join(ROOT, file)), target);
    if (!(await exists(resolved))) fail(`${file} links to missing path: ${match[1]}`);
  }
}

console.log(`check-docs: ok (${docs.length} docs, ${new Set(requirementIds).size} traceable requirements)`);
