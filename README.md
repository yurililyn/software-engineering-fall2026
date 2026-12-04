# Khan Maksim — Game & Instrument Lab

## Overview

A static personal site for Khan Maksim, an IT student and beginner game developer. The site is split into five pages plus a generated 404 page: Home, Simulators, Arcade, Favorite games, and Favorite music.

The design is an original pixel-lab interface built with semantic HTML5, local Bootstrap CSS, custom CSS, and vanilla ES modules. Pixel display fonts, instrument samples, vendor libraries, and all site media are served locally. The only third-party runtime request is the Spotify player, and it happens only after an explicit click.

There is no backend, database, account system, or fabricated login. Deployment is static files to InfinityFree.

## Architecture

```text
src/
├── data/pages.json          Page metadata, titles, nav state, scripts
├── pages/                   Readable page bodies with {{placeholders}}
├── partials/                Layout, header, footer, scripts, instruments, arcade
└── vendor/three-entry.js    Three.js bundle entry point

scripts/
├── build.mjs                Renders public/*.html and content-hashes assets
├── build-vendor.mjs         Copies Bootstrap and bundles Three.js locally
├── build-media.mjs          Converts owner GIFs to WebM/MP4 plus posters
└── check-*.mjs              Content, i18n, pages, style, architecture, media,
                             rights, distribution, docs, and generated checks

public/
├── *.html                   Deployable generated pages
├── .htaccess                Static routing, 404, compression, cache headers
└── assets/
    ├── audio/               FluidR3 GM guitar/piano and TR-707 drum samples
    ├── css/                 styles.css and pages.css
    ├── data/content.json    Profile, socials, favorites, Spotify, tracks
    ├── fonts/               Pixelify Sans and VT323 woff2 subsets
    ├── js/                  Shared app, page modules, voxel renderer
    ├── media/               Optional generated gameplay video and posters
    └── vendor/              Bootstrap CSS and bundled Three.js
```

`npm run build` reads `src/data/pages.json`, composes the shared partials and page body, injects generated content such as favorite cards and track rows, and writes six pages into `public/`. Asset URLs carry a content-derived version string, and generated pages include a banner telling maintainers not to edit them directly.

Runtime modules:

| Module | Responsibility |
|---|---|
| `app.js` | Shared boot, language switching, content loading, FX preference, scroll chrome, instrument lab, audio samples, and arcade boot |
| `translations.js` | Base EN/RU/KZ dictionaries |
| `page-copy.js` | Page-specific EN/RU/KZ keys merged into the base dictionaries |
| `favorites.js` | Favorite-games page behavior and content status |
| `music.js` | Spotify click-to-load facade and track-list state |
| `sequencer.js` | Eight-track, sixteen-step Web Audio drum sequencer |
| `voxel.js` | Three.js voxel scenes with static reduced-motion/FX-off fallback |
| `voxel-loader.js` | Lazy Three.js scene loading near the viewport |
| `arcade.js` | Canvas engines for Dino Run, Snake, and Racer |

The build and checks use Node `>=18.19 <19`. Dependencies are pinned to Bootstrap `5.3.9`, `three@0.187.0`, Playwright `1.55.1`, and esbuild `0.28.2`. Bootstrap and Three.js are vendored into `public/assets/vendor/`; no CDN is required.

## Local Preview

```bash
npm install
npm run build
python3 -m http.server 8080 -d public
```

Open `http://localhost:8080/`. If port 8080 is occupied, use the same command with `8090`; the Playwright configuration uses `8090` and starts its own server.

Generated pages are committed for deployment. Do not edit `public/*.html` directly; edit `src/pages`, `src/partials`, `src/data/pages.json`, or the build renderer and run `npm run build`.

## Verification

```bash
npm run build
npm run check
npm run check:generated
npm run test:smoke
npm run test:look
```

`npm run verify` runs the build, all checks, the generated-file check, and the smoke suite. `test:look` captures the home page at 1280px and 375px for visual inspection.

The checks cover:

- content shape, favorite-game count, Spotify ID, and fifteen tracks;
- EN/RU/KZ key parity, dynamic page keys, and unused or undefined keys;
- six generated pages, local links, local assets, nav state, 404 noindex, and consistent asset versions;
- placeholder, CDN, dead-UI, inline-handler, insecure URL, remote-media, and secret patterns;
- required architecture, local module resolution, Node engine, pinned dependencies, and Playwright port;
- audio/font/vendor licenses and local-only media policy;
- deployable file types, module graph, `.htaccess`, and public tree boundaries;
- documentation links, wireframes, sitemap, traceability IDs, and PlantUML diagrams;
- generated HTML matching a fresh render, including content-hashed asset URLs.

## InfinityFree Deployment

1. Run `npm run build` and `npm run verify` locally.
2. Open InfinityFree File Manager and enter `htdocs/`.
3. Upload the **contents** of `public/` into `htdocs/`; do not upload `public/` as a nested folder.
4. Keep `.htaccess` at the document root. It sets `index.html` as the directory index, routes missing files to `404.html`, disables directory listings, and adds static cache/compression headers.
5. Confirm the deployment layout includes `index.html`, `simulators.html`, `games.html`, `favorite-games.html`, `favorite-music.html`, `404.html`, and the `assets/` tree.
6. Open the hosted site and verify local CSS, fonts, audio, modules, the 404 page, and the click-to-load Spotify player.

InfinityFree serves static files only. No database, server-side code, login, secret, or environment variable is required.

## Spotify

The Favorite music page embeds the public playlist `586hukISre09Y4rWZLzbcP` only after the visitor presses **Load Spotify player**. Before that click, no request is made to Spotify and no iframe exists.

The page lists fifteen tracks locally with title, artist, and duration. Spotify handles playback. Free or logged-out listeners normally receive previews of about 30 seconds; eligible Premium listeners can use Spotify's full playback. The site does not host or stream music audio.

## Media Pipeline

Owner-supplied gameplay captures belong in `media-src/favorite-games/` as GIF, WebM, or MP4 files named after the game ID, for example `elden-ring.gif`.

```bash
npm run build:media
```

The media build writes `elden-ring.webm`, `elden-ring.mp4`, and `elden-ring-poster.webp` into `public/assets/media/favorite-games/` when `ffmpeg` is available. The page build injects video only when generated files exist; otherwise the original pixel-art fallback remains. Source and output directories may be empty until the owner supplies captures.

Instrument samples live under `public/assets/audio/` and are bundled under the licenses recorded in `public/assets/audio/LICENSES.md`. Fonts and vendor licenses are stored next to their assets.

## Requirement-to-Implementation Traceability

| Requirement | Implementation |
|---|---|
| FR-01 — Home profile | `src/pages/home.html`, `profile` in `content.json`, and localized hero copy |
| FR-02 — Five-page navigation and 404 | `src/data/pages.json`, shared header, generated `404.html`, and `check-pages` |
| FR-03 — Instrument lab tabs | `src/partials/instruments.html`, tab semantics, and `initializeInstruments()` |
| FR-04 — Guitar simulator | Six-string controls, acoustic/electric banks, chords, pointer sweep, and FluidR3 samples |
| FR-05 — Piano simulator | Two stacked keyboard rows, octave shift, polyphonic pointer/keyboard input, and piano samples |
| FR-06 — Drum kit | Twelve sampled pads, three kit presets, keyboard bindings, and TR-707 samples |
| FR-07 — Drum sequencer | Eight tracks by sixteen steps, tempo, volume, clear, playhead, and local pattern storage |
| FR-08 — Arcade | Dino Run, Snake, and Racer in `arcade.js` with start, pause, restart, scores, and touch controls |
| FR-09 — Favorites plain list | Five generated cards with original pixel art and no filters, search, random picker, or dialog |
| FR-10 — Music and Spotify | Fifteen-track list, click-to-load Spotify facade, privacy note, and external fallback link |
| FR-11 — Content JSON and fallback | `loadContent()` validation, readable static markup, and content-status errors |
| FR-12 — EN/RU/KZ | `translations.js`, `page-copy.js`, `setLanguage()`, English fallback, and stored preference |
| FR-13 — FX and reduced motion | Persistent FX toggle, reveal/pixel effects, and static `prefers-reduced-motion` behavior |
| FR-14 — Local assets and licenses | Local vendor, fonts, audio, media; license files and footer/README attribution |
| FR-15 — Keyboard isolation | Typing-target guards, active-instrument guards, and arcade focus handling |
| FR-16 — No auth or invented claims | No login, no fabricated metrics, factual profile, and owner-supplied content only |
| FR-17 — Generated static build | `build.mjs`, committed `public/*.html`, generated banner, and asset versioning |
| FR-18 — Media pipeline | `build-media.mjs`, optional video injection, poster requirement, and pixel-art fallback |
| NFR-01 — Responsive layout | Mobile-first breakpoints tested at 375px and 1280px |
| NFR-02 — Performance | Local assets, lazy voxel loading, lazy Spotify iframe, and small generated pages |
| NFR-03 — Accessibility | Landmarks, headings, labels, tab semantics, focus styles, `aria-live`, and reduced motion |
| NFR-04 — Privacy and security | No backend, no trackers, no remote audio, no secrets, and click-to-load Spotify |
| NFR-05 — Maintainability and verification | Pinned dependencies, modular JS, generated checks, and `npm run verify` |
| NFR-06 — Static deployment | `public/` tree, `.htaccess`, and InfinityFree `htdocs/` instructions |

## Credits

- **FluidR3 GM** soundfont by Frank Wen, distributed via [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts). Licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Sparse guitar and piano samples are pitch-shifted at playback.
- **open-drums** TR-707 samples from [fluid-music/open-drums](https://github.com/fluid-music/open-drums), public domain, originally recorded by Francois Dion. The kit is mapped to the twelve drum pads.
- **Pixelify Sans** and **VT323** are self-hosted under the SIL Open Font License 1.1; license texts are in `public/assets/fonts/`.
- **Bootstrap 5.3.9** is MIT-licensed and vendored locally; **Three.js 0.187.0** is MIT-licensed and bundled locally. License texts are in `public/assets/vendor/`.
- Music playback is provided by Spotify after an explicit click. Gameplay captures, when added, are supplied by the site owner.

## Documentation

- [Requirements](docs/requirements.md)
- [Sitemap](docs/sitemap.md)
- [Wireframes](docs/wireframes.md)
- [Architecture](docs/architecture.md)
- [Design system](docs/design.md)
- [Testing](docs/testing.md)
- [Decisions](docs/decisions.md)
- [Media pipeline](docs/media.md)
- [Component diagram](docs/diagrams/component.puml)
- [Sequence diagram](docs/diagrams/sequence.puml)
