# Architecture

## Goals

The site is a static, deployable portfolio and interaction lab. It must work without a backend, avoid pre-consent third-party requests, keep all media local, fit each page to the viewport, and remain understandable enough for a student project.

## Build Pipeline

```text
src/data/pages.json
        +
src/pages/*.html
        +
src/partials/{layout,header,footer,scripts,instruments,arcade}.html
        |
        v
scripts/build.mjs
  - resolves page metadata and generated content
  - injects favorite-game cards and cassette rows
  - rewrites {{placeholders}}
  - hashes public assets
  - writes public/*.html
        |
        v
public/  ->  InfinityFree htdocs/
```

`npm run build` first runs `scripts/build-vendor.mjs`, which copies Bootstrap CSS and bundles Three.js into `public/assets/vendor/`. It then renders the six pages. `npm run build:media` is separate because gameplay captures are optional and require `ffmpeg`.

## Source Layout

| Path | Role |
|---|---|
| `src/data/pages.json` | Page ID, output file, title, description, nav key, page script, robots policy |
| `src/pages/` | Page bodies with readable English fallback markup and `{{content}}` slots |
| `src/partials/layout.html` | Document shell, meta tags, font preloads, local CSS, inline FX boot, pixel field, transition layer |
| `src/partials/header.html` | Brand, five-link primary nav, language and FX controls; becomes the mobile bottom dock |
| `src/partials/footer.html` | Copyright, studio link, Spotify link, credits disclosure |
| `src/partials/instruments.html` | Guitar, piano, drums, and sequencer drawer markup |
| `src/partials/arcade.html` | Arcade cabinet, game picker, controls, score panels |
| `src/vendor/three-entry.js` | Small entry point bundled to `three.module.js` |

## Runtime Layout

`app.js` is the shared boot module. It imports `bg-player.js`, `page-copy.js`, `page-transition.js`, `pixel-field.js`, `sfx.js`, `text-fx.js`, and `translations.js`, merges page copy into the base dictionaries, and exposes `window.siteText`, `window.siteSfx`, and `window.studioAudio`. Page modules read those globals instead of importing `app.js` again.

```text
app.js
├── translations.js        base EN/RU/KZ dictionaries
├── page-copy.js           page-specific EN/RU/KZ dictionaries
├── sfx.js                 synthesized Web Audio pixel SFX & header toggle
├── text-fx.js             interactive pixel headings and clickable words
├── bg-player.js           local BGM player (ambient on general pages, silly cat on pets)
├── pixel-field.js         unique per-page canvas background effects and pointer trail
└── page-transition.js     same-origin pixel transition

favorites.js               five-card cover grid and hover gameplay video preview
music.js                   pixel cassettes, 2D music wave canvas, Spotify iFrame API
sequencer.js               centered 3-instrument 16-step Loop Studio
pets.js                    Tosha, Motya & Zyabrick interactive pets and gallery
photography.js             open animated pixel landscape, collapsible photo dock, lightbox
scene-loader.js            idle dynamic import
└── scenes.js              colorful interactive voxel-built 8-bit Three.js scenes
carousel.js                shared horizontal snap behavior
```

The shared module owns language state, FX preference, content fetch, instrument lab, and audio sample caches. Page modules own only their page behavior. `carousel.js` is instantiated by both `favorites.js` and `music.js`.

## Page Shell

- `layout.html` renders a fixed pixel field, a five-column page transition overlay, the header, one `<main class="app-main">`, and the footer.
- Each generated page contains one `.page` section sized to the remaining viewport. The page itself does not scroll.
- Content that exceeds the available space is placed in an explicit horizontal carousel or the sequencer drawer.
- On viewports up to 860px, the header becomes a fixed bottom dock. The mobile header deliberately disables `backdrop-filter` so it does not create a containing block that would break the fixed navigation.
- The pixel field and page transition are skipped when FX is off or reduced motion is requested.

## Content Flow

1. The generated page contains readable fallback profile, favorite cards, and cassette rows.
2. `app.js` fetches `./assets/data/content.json`.
3. `loadContent()` validates the profile, favoriteGames, and music arrays.
4. Valid content updates the profile and dispatches `site:content`.
5. The favorite-games and music modules read localized labels from `window.siteText` after `site:language` events. Generated cards remain present if the fetch fails.

## Language Flow

- Base dictionaries live in `translations.js`; page-specific keys live in `page-copy.js`.
- `app.js` merges page copy into each language at module load.
- `setLanguage()` updates `lang`, translated text, `aria-label` attributes, document title, and meta description.
- A `site:language` custom event notifies page modules.
- Missing page-module values fall back to English.
- The language preference is stored under `personal-site-language`.

## Scene Flow

- The inline boot script adds a `js` class and restores `personal-site-fx`.
- `scene-loader.js` waits for an idle callback, then dynamically imports `scenes.js` when a `[data-scene]` stage exists.
- `scenes.js` builds each model from a limited palette and shared box geometry: home desk, instrument rack, boombox, favorite-game shelf, arcade cabinet, or 404 cartridge.
- Each scene has a fixed perspective camera. The renderer uses one device pixel per backing pixel and caps the drawing buffer at 360×178, so the CSS-upscaled canvas keeps the 8-bit voxel edges.
- Scenes animate only when motion is allowed. With reduced motion or FX off they render one static frame and skip the loop.
- Scene playback pulses and instrument flashes listen for `studio:playback` and `studio:instrument` events.
- If the import or renderer fails, the stage keeps its CSS fallback art.

## Spotify Flow

- The Favorite music page renders fifteen local cassette links and a hidden Spotify dock.
- Clicking a cassette loads `https://open.spotify.com/embed/iframe-api/v1` once, creates a controller with that track URI, and calls play.
- Clicking **Load Spotify player** creates or reuses the controller with the playlist URI.
- On API failure, `showFallback()` inserts the official playlist iframe, marks it with `data-spotify-embed`, and disables transport controls.
- No Spotify script, iframe, or request exists before one of those clicks.

## Asset Policy

- Bootstrap CSS and Three.js are vendored locally.
- Fonts are local WOFF2 subsets with OFL texts.
- Instrument samples are local MP3/WAV files with license documentation.
- Site media is generated locally from owner sources.
- No CDN, remote font service, remote audio, or remote video is used.
- Spotify on the Music page is the only third-party runtime request and is gated by an explicit user click. Background music tracks play locally from `public/assets/audio/bgm/`.

## Deployment

`public/` is the deployment root. `public/.htaccess` sets the directory index, routes missing files to `404.html`, disables directory listings, and adds compression and cache headers. Generated pages and assets are committed so InfinityFree can serve them without a build step.
