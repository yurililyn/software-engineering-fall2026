import { existsSync } from "node:fs";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "media-src/favorite-games");
const OUTPUT = path.join(ROOT, "public/assets/media/favorite-games");
const supported = new Set([".gif", ".mp4", ".webm"]);

await mkdir(OUTPUT, { recursive: true });
const entries = await readdir(SOURCE, { withFileTypes: true }).catch(() => []);
const clips = entries.filter((entry) => entry.isFile() && supported.has(path.extname(entry.name).toLowerCase()));

if (clips.length === 0) {
  console.log("No source gameplay clips found in media-src/favorite-games; nothing to convert.");
  process.exit(0);
}

for (const entry of clips) {
  const id = path.basename(entry.name, path.extname(entry.name));
  const input = path.join(SOURCE, entry.name);
  const webm = path.join(OUTPUT, `${id}.webm`);
  const mp4 = path.join(OUTPUT, `${id}.mp4`);
  const existingPoster = ["webp", "jpg", "jpeg", "png"].some((ext) => existsSync(path.join(OUTPUT, `${id}-poster.${ext}`)));
  const poster = path.join(OUTPUT, `${id}-poster.webp`);

  run("ffmpeg", ["-y", "-i", input, "-an", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", webm]);
  run("ffmpeg", ["-y", "-i", input, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "25", "-movflags", "+faststart", mp4]);
  if (!existingPoster) {
    run("ffmpeg", ["-y", "-i", input, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", poster]);
  }
  console.log(`Converted ${entry.name} -> ${id}.webm, ${id}.mp4${existingPoster ? " (kept existing cover poster)" : `, ${id}-poster.webp`}`);
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} failed with status ${result.status}`);
  }
}
