import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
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
  { id: "arcade", href: "./games.html", key: "nav.arcade", label: "Arcade" },
  { id: "favorites", href: "./favorite-games.html", key: "nav.favorites", label: "Favorites" },
  { id: "music", href: "./favorite-music.html", key: "nav.music", label: "Music" },
];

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

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
}

async function collectFiles(directory, files = []) {
  const entries = await readdir(directory, { withFileTypes: true });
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
  const hash = createHash("sha256");
  for (const file of files.sort()) {
    hash.update(path.relative(ROOT, file));
    hash.update(await readFile(file));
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
  return result;
}

function renderFavoriteCards(content) {
  const games = content.favoriteGames ?? content.games ?? [];
  return games
    .map((game, index) => {
      const media = mediaFor(game.id);
      const hasVideo = Boolean(media.webm || media.mp4);
      const sources = [
        media.webm ? `<source src="${media.webm}" type="video/webm">` : "",
        media.mp4 ? `<source src="${media.mp4}" type="video/mp4">` : "",
      ].filter(Boolean).join("");
      const video = hasVideo
        ? `<video class="favorite-video" autoplay muted loop playsinline preload="none"${media.poster ? ` poster="${media.poster}"` : ""} aria-hidden="true">${sources}</video>`
        : "";
      const genre = genreEnglish[game.genreLabel] ?? "Favorite";
      return `          <article class="favorite-card${hasVideo ? " has-video" : ""}" data-favorite-card data-game-id="${escapeHtml(game.id)}">
            <div class="favorite-art game-art art-${escapeHtml(game.id)}" aria-hidden="true">
              ${video}
              <span class="art-title">${titleLines(game.artTitle)}</span>
              <i></i>
            </div>
            <div class="favorite-copy">
              <p class="favorite-meta"><span>${String(index + 1).padStart(2, "0")}</span><span data-i18n="${escapeHtml(game.genreLabel)}">${escapeHtml(genre)}</span></p>
              <h3>${escapeHtml(game.title)}</h3>
            </div>
          </article>`;
    })
    .join("\n");
}

function renderTracks(content) {
  const tracks = content.music ?? [];
  return tracks
    .map((track, index) => `            <li class="track-row">
              <span class="track-number">${String(index + 1).padStart(2, "0")}</span>
              <span class="track-title">${escapeHtml(track.title)}</span>
              <span class="track-artist">${escapeHtml(track.artist)}</span>
              <span class="track-duration">${escapeHtml(track.duration)}</span>
            </li>`)
    .join("\n");
}

async function loadPartials() {
  const [layout, header, footer, scripts, instruments, arcade] = await Promise.all([
    readFile(path.join(SRC, "partials/layout.html"), "utf8"),
    readFile(path.join(SRC, "partials/header.html"), "utf8"),
    readFile(path.join(SRC, "partials/footer.html"), "utf8"),
    readFile(path.join(SRC, "partials/scripts.html"), "utf8"),
    readFile(path.join(SRC, "partials/instruments.html"), "utf8"),
    readFile(path.join(SRC, "partials/arcade.html"), "utf8"),
  ]);
  return { layout, header, footer, scripts, instruments, arcade };
}

function replaceAll(source, replacements) {
  let output = source;
  for (const [needle, value] of Object.entries(replacements)) {
    output = output.replaceAll(needle, value);
  }
  return output;
}

export async function renderAll() {
  const [content, pages, partials, version] = await Promise.all([
    readJson("public/assets/data/content.json"),
    readJson("src/data/pages.json"),
    loadPartials(),
    assetVersion(),
  ]);

  const spotify = content.spotify ?? {};
  const outputs = new Map();

  for (const [pageId, page] of Object.entries(pages)) {
    const sourcePath = path.join(SRC, "pages", `${page.source ?? pageId}.html`);
    let body = await readFile(sourcePath, "utf8");
    body = replaceAll(body, {
      "{{instruments}}": partials.instruments.trimEnd(),
      "{{arcade}}": partials.arcade.trimEnd(),
      "{{favoriteGames}}": renderFavoriteCards(content),
      "{{tracks}}": renderTracks(content),
      "{{trackCount}}": String((content.music ?? []).length),
      "{{spotifyEmbedUrl}}": escapeHtml(spotify.embedUrl ?? ""),
      "{{spotifyPlaylistUrl}}": escapeHtml(spotify.playlistUrl ?? ""),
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
