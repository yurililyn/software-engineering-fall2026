import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  throw new Error(`check-rights: ${message}`);
}

const content = JSON.parse(await readFile(path.join(ROOT, "public/assets/data/content.json"), "utf8"));
const requiredGames = ["Elden Ring", "Dark Souls III", "Counter-Strike 2", "Minecraft", "Terraria"];

for (const language of ["en", "ru", "kz"]) {
  for (const field of ["role", "bio"]) {
    if (!content.profile?.[field]?.[language]?.trim()) fail(`profile.${field}.${language} is empty`);
  }
}

if (content.socials) fail("socials must stay removed from the deployable content");
if (!content.spotify?.iframeApiUrl?.startsWith("https://open.spotify.com/embed/iframe-api/")) fail("Spotify iFrame API URL is invalid");

const playlistId = content.spotify?.playlistId;
if (!/^[A-Za-z0-9]{22}$/.test(playlistId ?? "")) fail("Spotify playlist ID must be 22 characters");
if (content.spotify.playlistUrl !== `https://open.spotify.com/playlist/${playlistId}`) fail("Spotify playlist URL does not match the ID");
if (!content.spotify.embedUrl.startsWith(`https://open.spotify.com/embed/playlist/${playlistId}`)) fail("Spotify embed URL does not match the ID");
if (!content.spotify.embedUrl.includes("theme=0")) fail("Spotify embed must use the dark theme");

if (!Array.isArray(content.favoriteGames) || content.favoriteGames.length !== 5) fail("favoriteGames must contain five entries");
const gameTitles = content.favoriteGames.map((game) => game.title);
for (const title of requiredGames) {
  if (!gameTitles.includes(title)) fail(`missing favorite game: ${title}`);
}
const gameIds = new Set();
for (const game of content.favoriteGames) {
  if (!game.id || gameIds.has(game.id)) fail(`duplicate or empty game id: ${game.id}`);
  gameIds.add(game.id);
  if (!game.title || !game.genre || !game.genreLabel?.startsWith("genres.") || !game.artTitle) fail(`incomplete game entry: ${game.title}`);
}

if (!Array.isArray(content.music) || content.music.length !== 15) fail("music must contain exactly fifteen tracks");
const tracks = new Set();
const trackUris = new Set();
for (const track of content.music) {
  if (!track.title || !track.artist || !/^\d+:\d{2}$/.test(track.duration ?? "")) fail("invalid track entry");
  if (!/^spotify:track:[A-Za-z0-9]{22}$/.test(track.spotifyUri ?? "")) fail(`invalid Spotify URI: ${track.title}`);
  const key = `${track.title}\u0000${track.artist}`;
  if (tracks.has(key)) fail(`duplicate track: ${track.title}`);
  if (trackUris.has(track.spotifyUri)) fail(`duplicate Spotify URI: ${track.title}`);
  tracks.add(key);
  trackUris.add(track.spotifyUri);
}

const contentText = JSON.stringify(content);
for (const pattern of [
  /\b\d[\d,.]*\+?\s+(?:years|projects|users|downloads|followers|clients)\b/i,
  /\b(?:award-winning|world-class|industry-leading|millions of)\b/i,
]) {
  if (pattern.test(contentText)) fail("content contains an unverifiable metric or claim");
}

const footer = await readFile(path.join(ROOT, "src/partials/footer.html"), "utf8");
for (const required of ["FluidR3 GM (CC BY 3.0)", "open-drums TR-707 (public domain)", "supplied by the site owner", "Spotify"]) {
  if (!footer.includes(required)) fail(`footer attribution is missing: ${required}`);
}

const musicPage = await readFile(path.join(ROOT, "public/favorite-music.html"), "utf8");
for (const required of ["Nothing is requested from Spotify until you press the load button", "Spotify previews are usually about 30 seconds", "Open in Spotify"]) {
  if (!musicPage.includes(required)) fail(`music page disclosure is missing: ${required}`);
}
for (const page of ["index.html", "simulators.html", "favorite-games.html", "favorite-music.html", "pets.html", "photography.html", "404.html"]) {
  const html = await readFile(path.join(ROOT, "public", page), "utf8");
  if (!html.includes("Instrument samples: FluidR3 GM (CC BY 3.0)")) fail(`${page} is missing footer attribution`);
}

const readme = await readFile(path.join(ROOT, "README.md"), "utf8");
for (const required of ["FluidR3 GM", "CC BY 3.0", "open-drums", "public domain", "Spotify", "InfinityFree"]) {
  if (!readme.includes(required)) fail(`README is missing: ${required}`);
}

console.log("check-rights: ok (5 games, 15 tracks, Spotify and asset disclosures present)");
