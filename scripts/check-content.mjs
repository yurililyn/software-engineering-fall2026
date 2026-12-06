import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const languages = ["en", "ru", "kz"];
const expectedGames = ["Elden Ring", "Dark Souls III", "Counter-Strike 2", "Minecraft", "Terraria"];
const expectedTracks = 15;

function fail(message) {
  throw new Error(`check-content: ${message}`);
}

function requireText(value, label) {
  if (typeof value !== "string" || !value.trim()) fail(`${label} must be a non-empty string`);
}

const content = JSON.parse(await readFile(path.join(ROOT, "public/assets/data/content.json"), "utf8"));
const raw = JSON.stringify(content);

if (!content.profile || typeof content.profile !== "object") fail("profile is missing");
for (const language of languages) {
  requireText(content.profile.role?.[language], `profile.role.${language}`);
  requireText(content.profile.bio?.[language], `profile.bio.${language}`);
}

if (content.socials) fail("socials must stay removed from the deployable content");

const spotify = content.spotify;
if (!spotify || typeof spotify !== "object") fail("spotify metadata is missing");
requireText(spotify.playlistId, "spotify.playlistId");
requireText(spotify.playlistUrl, "spotify.playlistUrl");
requireText(spotify.embedUrl, "spotify.embedUrl");
requireText(spotify.iframeApiUrl, "spotify.iframeApiUrl");
if (spotify.playlistId !== "586hukISre09Y4rWZLzbcP") fail("unexpected Spotify playlist id");
if (!spotify.playlistUrl.includes(`/playlist/${spotify.playlistId}`)) fail("Spotify playlist URL does not match the playlist id");
if (!spotify.embedUrl.includes(`/embed/playlist/${spotify.playlistId}`)) fail("Spotify embed URL does not match the playlist id");
if (spotify.iframeApiUrl !== "https://open.spotify.com/embed/iframe-api/v1") fail("unexpected Spotify iFrame API URL");

if (!Array.isArray(content.favoriteGames) || content.favoriteGames.length !== expectedGames.length) {
  fail(`favoriteGames must contain ${expectedGames.length} entries`);
}
const gameIds = new Set();
for (const [index, game] of content.favoriteGames.entries()) {
  const label = `favoriteGames[${index}]`;
  requireText(game.id, `${label}.id`);
  requireText(game.title, `${label}.title`);
  requireText(game.genre, `${label}.genre`);
  requireText(game.genreLabel, `${label}.genreLabel`);
  requireText(game.artTitle, `${label}.artTitle`);
  if (!/^[a-z0-9-]+$/.test(game.id)) fail(`${label}.id is not URL-safe`);
  if (!/^genres\.[a-zA-Z0-9]+$/.test(game.genreLabel)) fail(`${label}.genreLabel is invalid`);
  if (gameIds.has(game.id)) fail(`duplicate favorite game id: ${game.id}`);
  gameIds.add(game.id);
  if (game.title !== expectedGames[index]) fail(`unexpected favorite game at index ${index}: ${game.title}`);
}

if (!Array.isArray(content.music) || content.music.length !== expectedTracks) {
  fail(`music must contain ${expectedTracks} tracks`);
}
const trackKeys = new Set();
for (const [index, track] of content.music.entries()) {
  const label = `music[${index}]`;
  requireText(track.title, `${label}.title`);
  requireText(track.artist, `${label}.artist`);
  requireText(track.duration, `${label}.duration`);
  requireText(track.spotifyUri, `${label}.spotifyUri`);
  if (!/^\d+:\d{2}$/.test(track.duration)) fail(`${label}.duration must use m:ss`);
  if (!/^spotify:track:[A-Za-z0-9]{22}$/.test(track.spotifyUri)) fail(`${label}.spotifyUri is invalid`);
  const key = `${track.title}\u0000${track.artist}`;
  if (trackKeys.has(key)) fail(`duplicate track: ${track.title} by ${track.artist}`);
  trackKeys.add(key);
}

if (/lorem ipsum|\btodo\b|\btbd\b|coming soon|insert (?:text|copy)|example\.com/i.test(raw)) {
  fail("placeholder or unfinished copy was found");
}
if (/(?:^|[^a-z])(rating|review|hours played|followers|subscribers|stars)(?:[^a-z]|$)/i.test(raw)) {
  fail("fabricated metric or review field was found");
}

const urls = [...raw.matchAll(/https?:\/\/[^"\s]+/g)].map((match) => match[0]);
for (const url of urls) {
  if (!/^https:\/\/(?:open\.spotify\.com|www\.youtube(?:-nocookie)?\.com)\//.test(url)) {
    fail(`unapproved remote URL: ${url}`);
  }
}

console.log(`check-content: ok (${content.favoriteGames.length} games, ${content.music.length} tracks)`);
