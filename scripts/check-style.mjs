import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  throw new Error(`check-style: ${message}`);
}

async function walk(directory, files = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === "vendor" || entry.name === "audio" || entry.name === "fonts" || entry.name === "media") continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(absolute, files);
    else files.push(absolute);
  }
  return files;
}

const codeFiles = [
  ...(await walk(path.join(ROOT, "src"))),
  ...(await walk(path.join(ROOT, "public"))),
  ...(await walk(path.join(ROOT, "scripts"))),
  ...(await walk(path.join(ROOT, "tests"))),
  path.join(ROOT, "playwright.config.mjs"),
].filter((file) => /\.(?:html|css|js|mjs|json)$/.test(file));

const docsFiles = [
  path.join(ROOT, "README.md"),
  path.join(ROOT, "AGENTS.md"),
  ...(await walk(path.join(ROOT, "docs"))),
].filter((file) => file.endsWith(".md"));

const patterns = [
  ["lorem ipsum", /lorem ipsum/i],
  ["placeholder prose", /\[(?:insert|add|todo|tbd)[^\]]*\]/i],
  ["unfinished marker", /\b(?:TODO|FIXME|TBD)\b/],
  ["CDN reference", /\b(?:jsdelivr|unpkg|cdn\.)\b/i],
  ["GitHub API call", /api\.github\.com/i],
  ["dead favorites UI", /data-filter|data-random-game|game-dialog|game-search|github-repos|loadGithubRepos/i],
  ["inline event handler", /\bon(?:click|error|load|submit)=/i],
  ["javascript URL", /javascript:/i],
  ["dynamic code execution", /\b(?:eval|new Function|document\.write)\s*\(/],
  ["debugger", /\bdebugger\b/],
  ["insecure URL", /http:\/\/(?!(?:www\.w3\.org\/|127\.0\.0\.1|localhost))/i],
  ["remote media", /https?:\/\/[^"'\s]+\.(?:mp3|wav|ogg|webm|mp4)/i],
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{20,}\b/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["OpenAI-style key", /\bsk-[A-Za-z0-9]{20,}\b/],
  ["hardcoded secret", /\b(?:api[_-]?key|secret[_-]?key|private[_-]?key|access[_-]?token)\s*[:=]\s*["'][^"']{8,}["']/i],
];

for (const file of codeFiles) {
  const source = await readFile(file, "utf8");
  const relative = path.relative(ROOT, file);
  const scriptSafeLabels = new Set([
    "unfinished marker",
    "insecure URL",
    "remote media",
    "private key",
    "GitHub token",
    "AWS access key",
    "OpenAI-style key",
    "hardcoded secret",
    "dynamic code execution",
    "debugger",
  ]);
  if (relative === "scripts/check-style.mjs") continue;
  for (const [label, pattern] of patterns) {
    if (relative.startsWith("scripts/") && !scriptSafeLabels.has(label)) continue;
    if (relative.startsWith("tests/") && label === "dead favorites UI") continue;
    if (pattern.test(source)) fail(`${relative} contains ${label}`);
  }
  if (file.startsWith(path.join(ROOT, "public")) && /\bconsole\.log\s*\(/.test(source)) {
    fail(`${relative} contains console.log`);
  }
}

for (const file of docsFiles) {
  const source = await readFile(file, "utf8");
  const relative = path.relative(ROOT, file);
  if (relative !== "AGENTS.md" && /lorem ipsum/i.test(source)) fail(`${relative} contains lorem ipsum`);
  if (/\b(?:TODO|FIXME|TBD)\b/.test(source)) fail(`${relative} contains an unfinished marker`);
}

const packageJson = JSON.parse(await readFile(path.join(ROOT, "package.json"), "utf8"));
const allCode = (await Promise.all(codeFiles.map((file) => readFile(file, "utf8")))).join("\n");
for (const dependency of Object.keys({ ...packageJson.dependencies, ...packageJson.devDependencies })) {
  if (!allCode.includes(dependency)) fail(`package ${dependency} is not referenced by the project`);
}

console.log(`check-style: ok (${codeFiles.length} code files, ${docsFiles.length} docs)`);
