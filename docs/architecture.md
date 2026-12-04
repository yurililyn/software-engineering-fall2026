# Architecture

## Goals

The site is a static, deployable portfolio and interaction lab. It must work without a backend, avoid pre-consent third-party requests, keep all media local, and remain understandable enough for a student project.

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
  - injects favorite cards and track rows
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
| `src/partials/layout.html` | Document shell, meta tags, font preloads, local CSS, inline FX boot |
| `src/partials/header.html` | Brand, five-link primary nav, language and FX controls |
| `src/partials/footer.html` | Local time, GitHub link, back-to-top, attribution |
| `src/partials/instruments.html` | Guitar, piano, drums, and sequencer markup |
| `src/partials/arcade.html` | Arcade cabinet, game picker, controls, score panels |
| `src/vendor/three-entry.js` | Small entry point bundled to `three.module.js` |

## Runtime Layout

`app.js` is the shared boot module. It imports `arcade.js`, `page-copy.js`, and `translations.js`, merges page copy into the base dictionaries, and exposes `window.siteText`. Page modules read that object instead of importing `app.js` again.

```text
app.js
├── translations.js        base EN/RU/KZ dictionaries
├── page-copy.js           page-specific EN/RU/KZ dictionaries
└── arcade.js              canvas game engines

favorites.js               reads window.siteText, updates favorite status
music.js                   builds Spotify iframe only after click
sequencer.js               Web Audio pattern engine
voxel-loader.js            lazy dynamic import
└── voxel.js               Three.js scenes and static fallback
```

The shared module owns the language state, FX preference, accent choice, scroll chrome, content fetch, instrument lab, and audio sample caches. Page modules own only their page behavior.

## Content Flow

1. The generated page contains readable fallback profile, favorite cards, and track rows.
2. `app.js` fetches `./assets/data/content.json`.
3. `loadContent()` validates the expected profile, socials, favoriteGames, spotify, and music fields.
4. Valid content updates the profile, social links, and status. Generated favorite cards and track rows are already present from the build, so a failed fetch does not empty the page.
5. The favorite-games and music modules read localized labels from `window.siteText` after `site:language` events.

## Language Flow

- Base dictionaries live in `translations.js`; page-specific keys live in `page-copy.js`.
- `app.js` merges page copy into each language at module load.
- `setLanguage()` updates `lang`, translated text, `aria-label` attributes, document title, and meta description.
- A `site:language` custom event notifies page modules.
- Missing page-module values fall back to English.
- The language preference is stored under `personal-site-language`.

## Motion and Voxel Flow

- The inline boot script adds a `js` class and restores `personal-site-fx`.
- CSS reveal and animation classes are applied only after boot.
- `voxel-loader.js` waits until a `[data-voxel]` stage is near the viewport, then dynamically imports `voxel.js`.
- `voxel.js` renders animated scenes when motion is allowed; with reduced motion or FX off it renders a static frame and skips the animation loop.
- The Spotify iframe is never created until the load button is pressed.

## Asset Policy

- Bootstrap CSS and Three.js are vendored locally.
- Fonts are local WOFF2 subsets with OFL texts.
- Instrument samples are local MP3/WAV files with license documentation.
- Site media is generated locally from owner sources.
- No CDN, remote font service, remote audio, or remote video is used.
- Spotify is the only third-party runtime request and is gated by an explicit click.

## Deployment

`public/` is the deployment root. `public/.htaccess` sets the directory index, routes missing files to `404.html`, disables directory listings, and adds compression and cache headers. Generated pages and assets are committed so InfinityFree can serve them without a build step.
