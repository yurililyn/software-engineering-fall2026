import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const SRC = path.join(ROOT, "src");

const genreEnglish = {
  "genres.actionRpg": "Action RPG",
  "genres.shooter": "Tactical shooter",
  "genres.sandbox": "Sandbox",
};

const navItems = [
  { id: "home", href: "./index.html", key: "nav.home", label: "Home" },
  { id: "simulators", href: "./simulators.html", key: "nav.simulators", label: "Simulators" },
  { id: "favorites", href: "./favorite-games.html", key: "nav.favorites", label: "Favorite Games" },
  { id: "music", href: "./favorite-music.html", key: "nav.music", label: "Music" },
  { id: "pets", href: "./pets.html", key: "nav.pets", label: "My Pets" },
  { id: "photography", href: "./photography.html", key: "nav.photography", label: "Photography" },
];

const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function titleLines(value) {
  const words = String(value).trim().split(/\s+/).filter(Boolean);
  return words.map(escapeHtml).join("<br>");
}

function humanizeFilename(filename) {
  return path
    .basename(filename, path.extname(filename))
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
}

async function collectFiles(directory, files = []) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await collectFiles(absolute, files);
    else files.push(absolute);
  }
  return files;
}

async function assetVersion() {
  const files = [
    ...(await collectFiles(path.join(SRC))),
    ...(await collectFiles(path.join(PUBLIC, "assets/css"))),
    ...(await collectFiles(path.join(PUBLIC, "assets/js"))),
    path.join(PUBLIC, "assets/data/content.json"),
    path.join(ROOT, "package.json"),
  ];
  const mediaFiles = (await collectFiles(path.join(PUBLIC, "assets/media"))).sort();
  const hash = createHash("sha256");
  for (const file of files.sort()) {
    hash.update(path.relative(ROOT, file));
    hash.update(await readFile(file));
  }
  for (const file of mediaFiles) {
    hash.update(path.relative(ROOT, file));
  }
  return hash.digest("hex").slice(0, 12);
}

function renderNav(active) {
  return navItems
    .map((item) => {
      const current = item.id === active ? ' aria-current="page"' : "";
      return `          <a href="${item.href}" data-i18n="${item.key}"${current}>${item.label}</a>`;
    })
    .join("\n");
}

function mediaFor(gameId) {
  const base = path.join(PUBLIC, "assets/media/favorite-games", gameId);
  const result = { webm: null, mp4: null, poster: null };
  if (existsSync(`${base}.webm`)) result.webm = `./assets/media/favorite-games/${gameId}.webm`;
  if (existsSync(`${base}.mp4`)) result.mp4 = `./assets/media/favorite-games/${gameId}.mp4`;
  if (existsSync(`${base}-poster.webp`)) result.poster = `./assets/media/favorite-games/${gameId}-poster.webp`;
  else if (existsSync(`${base}-poster.jpg`)) result.poster = `./assets/media/favorite-games/${gameId}-poster.jpg`;
  else if (existsSync(`${base}-poster.jpeg`)) result.poster = `./assets/media/favorite-games/${gameId}-poster.jpeg`;
  else if (existsSync(`${base}-poster.png`)) result.poster = `./assets/media/favorite-games/${gameId}-poster.png`;
  return result;
}

function renderFavoriteCards(content) {
  const games = content.favoriteGames ?? content.games ?? [];
  return games
    .map((game, index) => {
      const media = mediaFor(game.id);
      const hasVideo = Boolean(media.webm || media.mp4);
      const hasCover = Boolean(media.poster);
      const sources = [
        media.webm ? `<source src="${media.webm}" type="video/webm">` : "",
        media.mp4 ? `<source src="${media.mp4}" type="video/mp4">` : "",
      ].filter(Boolean).join("");
      const coverImage = hasCover
        ? `<img class="game-cover-img" src="${media.poster}" alt="" loading="eager" decoding="async">`
        : `<span class="art-title">${titleLines(game.artTitle)}</span>`;
      const video = hasVideo
        ? `<video class="favorite-video" muted loop playsinline preload="metadata"${media.poster ? ` poster="${media.poster}"` : ""} aria-hidden="true">${sources}</video>`
        : "";
      const clipBadge = hasVideo
        ? `<span class="game-clip-badge" data-i18n="favorites.hoverClip">Hover clip</span>`
        : "";
      const genre = genreEnglish[game.genreLabel] ?? "Favorite";
      return `          <button type="button" class="game-case${hasVideo ? " has-video" : ""}${hasCover ? " has-cover" : ""}" data-favorite-card data-game-id="${escapeHtml(game.id)}" data-game-index="${String(index + 1).padStart(2, "0")}" data-game-title="${escapeHtml(game.title)}" data-game-genre="${escapeHtml(genre)}" aria-pressed="false">
            <span class="game-case-body">
              <span class="game-case-cover game-art art-${escapeHtml(game.id)}" aria-hidden="true">
                ${coverImage}
                ${video}
                ${clipBadge}
                <i></i>
              </span>
            </span>
            <span class="game-case-copy">
              <span class="game-case-index">${String(index + 1).padStart(2, "0")}</span>
              <span class="game-case-title">${escapeHtml(game.title)}</span>
              <span class="game-case-genre" data-i18n="${escapeHtml(game.genreLabel)}">${escapeHtml(genre)}</span>
            </span>
          </button>`;
    })
    .join("\n");
}

function renderCassettes(content) {
  const tracks = content.music ?? [];
  return tracks
    .map((track, index) => {
      const trackId = String(track.spotifyUri ?? "").split(":").pop();
      const trackUrl = trackId ? `https://open.spotify.com/track/${trackId}` : "";
      const paletteIndex = (index % 5) + 1;
      const energy = Number.isFinite(track.energy) ? track.energy : 0.65;
      const bpm = Number.isFinite(track.bpm) ? track.bpm : 116;
      return `            <a class="cassette cassette-tone-${paletteIndex}" href="${escapeHtml(trackUrl)}" target="_blank" rel="noopener noreferrer" data-cassette data-track-index="${index}" data-track-uri="${escapeHtml(track.spotifyUri ?? "")}" data-track-url="${escapeHtml(trackUrl)}" data-track-title="${escapeHtml(track.title)}" data-track-artist="${escapeHtml(track.artist)}" data-track-duration="${escapeHtml(track.duration)}" data-track-energy="${energy}" data-track-bpm="${bpm}" aria-label="Play ${escapeHtml(track.title)} by ${escapeHtml(track.artist)} on Spotify">
              <span class="cassette-shell" aria-hidden="true">
                <span class="cassette-screw screw-a"></span><span class="cassette-screw screw-b"></span><span class="cassette-screw screw-c"></span><span class="cassette-screw screw-d"></span>
                <span class="cassette-label">
                  <span class="cassette-stripe"></span>
                  <span class="cassette-title">${escapeHtml(track.title)}</span>
                  <span class="cassette-artist">${escapeHtml(track.artist)}</span>
                </span>
                <span class="cassette-window">
                  <span class="cassette-reel"><i></i></span>
                  <span class="cassette-tape"></span>
                  <span class="cassette-reel"><i></i></span>
                </span>
                <span class="cassette-bridge">
                  <span class="cassette-hole"></span>
                  <span class="cassette-ridge"></span>
                  <span class="cassette-hole"></span>
                </span>
              </span>
              <span class="cassette-meta"><span>${String(index + 1).padStart(2, "0")}</span><span>${escapeHtml(track.duration)}</span></span>
            </a>`;
    })
    .join("\n");
}

function renderTrackQueue(content) {
  const tracks = content.music ?? [];
  return tracks
    .map((track, index) => `              <li class="queue-track" data-queue-index="${index}">
                <span class="queue-index">${String(index + 1).padStart(2, "0")}</span>
                <span class="queue-copy"><strong>${escapeHtml(track.title)}</strong><small>${escapeHtml(track.artist)}</small></span>
                <span class="queue-duration">${escapeHtml(track.duration)}</span>
              </li>`)
    .join("\n");
}

async function renderPhotoSlots({ folder, webPrefix, slotCount, emptyKey, emptyLabel, kind }) {
  const directory = path.join(PUBLIC, folder);
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const images = entries
    .filter((entry) => entry.isFile() && imageExtensions.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const total = Math.max(slotCount, images.length);
  const cards = [];
  for (let index = 0; index < total; index += 1) {
    const number = String(index + 1).padStart(2, "0");
    const file = images[index];
    if (file) {
      const src = `${webPrefix}/${encodeURIComponent(file)}`;
      const caption = humanizeFilename(file);
      cards.push(`          <button type="button" class="photo-slot has-photo" data-photo-item data-photo-kind="${escapeHtml(kind)}" data-photo-src="${escapeHtml(src)}" data-photo-caption="${escapeHtml(caption)}" aria-label="${escapeHtml(caption)}">
            <span class="photo-slot-frame">
              <img class="photo-slot-img" src="${escapeHtml(src)}" alt="${escapeHtml(caption)}" loading="lazy" decoding="async">
            </span>
            <span class="photo-slot-foot">
              <span class="photo-slot-index">${number}</span>
              <span class="photo-slot-label">${escapeHtml(caption)}</span>
            </span>
          </button>`);
    } else {
      cards.push(`          <div class="photo-slot is-empty" data-photo-slot data-photo-kind="${escapeHtml(kind)}">
            <div class="photo-slot-frame" aria-hidden="true">
              <span class="photo-slot-corners"></span>
              <span class="photo-slot-badge">${number}</span>
              <span class="photo-slot-icon"></span>
            </div>
            <div class="photo-slot-foot">
              <span class="photo-slot-index">${number}</span>
              <span class="photo-slot-label" data-i18n="${escapeHtml(emptyKey)}">${escapeHtml(emptyLabel)}</span>
            </div>
          </div>`);
    }
  }
  return cards.join("\n");
}

async function loadPartials() {
  const [layout, header, footer, scripts, instruments] = await Promise.all([
    readFile(path.join(SRC, "partials/layout.html"), "utf8"),
    readFile(path.join(SRC, "partials/header.html"), "utf8"),
    readFile(path.join(SRC, "partials/footer.html"), "utf8"),
    readFile(path.join(SRC, "partials/scripts.html"), "utf8"),
    readFile(path.join(SRC, "partials/instruments.html"), "utf8"),
  ]);
  return { layout, header, footer, scripts, instruments };
}

function replaceAll(source, replacements) {
  let output = source;
  for (const [needle, value] of Object.entries(replacements)) {
    output = output.replaceAll(needle, value);
  }
  return output;
}

function renderBgmWidget(pageId, bgm) {
  if (pageId === "simulators" || pageId === "music" || !bgm) return "";
  const isPets = pageId === "pets";
  const track = isPets ? bgm.petsTrack : bgm.defaultTrack;
  if (!track?.src) return "";
  const trackKey = isPets ? "pets" : "default";
  return `    <aside class="bgm-widget" data-bgm-widget data-bgm-track="${trackKey}" data-bgm-src="${escapeHtml(track.src)}" aria-label="Background music player" data-i18n-aria-label="a11y.bgmWidget">
      <audio class="bgm-audio" data-bgm-audio src="${escapeHtml(track.src)}" loop preload="metadata"></audio>
      <div class="bgm-bar">
        <button type="button" class="bgm-play-btn" data-bgm-toggle aria-pressed="false">
          <span class="bgm-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span class="bgm-track-meta">
            <span class="bgm-track-title">${escapeHtml(track.title)}</span>
          </span>
        </button>
        <input type="range" class="bgm-volume" data-bgm-volume min="0" max="100" step="5" value="35" aria-label="Background music volume" data-i18n-aria-label="a11y.bgmVolume">
        <button type="button" class="bgm-ctrl-btn" data-bgm-mute aria-pressed="false" aria-label="Mute background music" data-i18n-aria-label="a11y.bgmMute">♪</button>
      </div>
    </aside>`;
}

export async function renderAll() {
  const [content, pages, partials, version] = await Promise.all([
    readJson("public/assets/data/content.json"),
    readJson("src/data/pages.json"),
    loadPartials(),
    assetVersion(),
  ]);

  const [bwCatSlots, dogSlots, greyCatSlots, photoSlots] = await Promise.all([
    renderPhotoSlots({
      folder: "assets/media/pets/bw-cat",
      webPrefix: "./assets/media/pets/bw-cat",
      slotCount: content.pets?.bwCatSlots ?? 5,
      emptyKey: "pets.emptySlot",
      emptyLabel: "Photo frame",
      kind: "bw-cat",
    }),
    renderPhotoSlots({
      folder: "assets/media/pets/dog",
      webPrefix: "./assets/media/pets/dog",
      slotCount: content.pets?.dogSlots ?? 5,
      emptyKey: "pets.emptySlot",
      emptyLabel: "Photo frame",
      kind: "dog",
    }),
    renderPhotoSlots({
      folder: "assets/media/pets/grey-cat",
      webPrefix: "./assets/media/pets/grey-cat",
      slotCount: content.pets?.greyCatSlots ?? 5,
      emptyKey: "pets.emptySlot",
      emptyLabel: "Photo frame",
      kind: "grey-cat",
    }),
    renderPhotoSlots({
      folder: "assets/media/photography",
      webPrefix: "./assets/media/photography",
      slotCount: content.photography?.slotCount ?? 11,
      emptyKey: "photography.emptySlot",
      emptyLabel: "Photo frame",
      kind: "photography",
    }),
  ]);

  const spotify = content.spotify ?? {};
  const outputs = new Map();

  for (const [pageId, page] of Object.entries(pages)) {
    const sourcePath = path.join(SRC, "pages", `${page.source ?? pageId}.html`);
    let body = await readFile(sourcePath, "utf8");
    body = replaceAll(body, {
      "{{instruments}}": partials.instruments.trimEnd(),
      "{{favoriteGames}}": renderFavoriteCards(content),
      "{{cassettes}}": renderCassettes(content),
      "{{trackQueue}}": renderTrackQueue(content),
      "{{bwCatSlots}}": bwCatSlots,
      "{{dogSlots}}": dogSlots,
      "{{greyCatSlots}}": greyCatSlots,
      "{{photoSlots}}": photoSlots,
      "{{favoriteCount}}": String((content.favoriteGames ?? content.games ?? []).length).padStart(2, "0"),
      "{{trackCount}}": String((content.music ?? []).length),
      "{{spotifyEmbedUrl}}": escapeHtml(spotify.embedUrl ?? ""),
      "{{spotifyPlaylistUrl}}": escapeHtml(spotify.playlistUrl ?? ""),
      "{{spotifyIframeApiUrl}}": escapeHtml(spotify.iframeApiUrl ?? ""),
    });

    const pageScript = page.script
      ? `    <script type="module" src="./assets/js/${page.script}?v=${version}"></script>`
      : "";

    let html = replaceAll(partials.layout, {
      "{{title}}": escapeHtml(page.title),
      "{{description}}": escapeHtml(page.description),
      "{{robots}}": page.robots ? `    <meta name="robots" content="${escapeHtml(page.robots)}">` : "",
      "{{page}}": page.i18nKey,
      "{{assetVersion}}": version,
      "{{header}}": partials.header
        .replace("{{nav}}", renderNav(page.nav))
        .trimEnd(),
      "{{footer}}": partials.footer.trimEnd(),
      "{{scripts}}": partials.scripts
        .replace("{{pageScript}}", pageScript)
        .replaceAll("{{assetVersion}}", version)
        .trimEnd(),
      "{{content}}": body.trimEnd(),
      "{{bgmWidget}}": renderBgmWidget(pageId, content.bgm),
    });

    html = html.replace(/\n{3,}/g, "\n\n");
    outputs.set(page.file, `${html.trimEnd()}\n`);
  }

  return { outputs, version };
}

export async function writeAll() {
  const { outputs, version } = await renderAll();
  for (const [file, html] of outputs) {
    await writeFile(path.join(PUBLIC, file), html);
  }
  return { files: [...outputs.keys()], version };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await writeAll();
  console.log(`Built ${result.files.length} pages with asset version ${result.version}: ${result.files.join(", ")}`);
}
