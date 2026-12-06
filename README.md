# My Personal Site — Khan Maksim

## Overview

A static personal website for Khan Maksim, an ordinary IT student who loves video games, music, and building interactive things. Designed as a classic warm-slate, antique-gold, sage-teal, and terracotta ~150%-scaled pixel studio across seven generated pages: **Home**, **Simulators**, **Favorite Games**, **Music**, **My Pets**, **Photography**, and **404**.

The interface is original and built with semantic HTML5, local Bootstrap CSS, custom pixel-styled CSS, and modular vanilla ES6 JavaScript. Pixel fonts, instrument samples (Karoryfer clean electric guitar, FluidR3 GM acoustic/distortion guitar and piano, open-drums TR-707), local BGM tracks (`Sunlit Clearing Ambiance & Music` and `silly cat`), game covers, vendor libraries, and media galleries are served locally. Interactive voxel-built Three.js stages (with full-stage Simulators overview, clickable props, throwable objects, movable studio chair, distortion stompbox pedal, collision-free drums, 3D boombox with intensity-reactive 3-line speaker waves, and floating notes) render through a low-resolution nearest-neighbor canvas; My Pets hosts three interactive pixel companions (**Tosha**, **Motya**, and **Zyabrick**) with face-centered photos; Photography puts the animated pixel landscape front and center above a compact bottom photo strip; and interactive pixel text animations + per-page background effects (including vertical-rectangle equalizer waves on Music) enliven every page. Spotify on the Music page is the only third-party runtime request and happens strictly after an explicit click.

There is no backend, database, account system, or fabricated login. Deployment is static files to InfinityFree.

## Architecture

```text
src/
├── data/pages.json          Page metadata, titles, nav state, scripts
├── pages/                   Readable page bodies with {{placeholders}}
├── partials/                Layout, header, footer, scripts, instruments
└── vendor/three-entry.js    Three.js bundle entry point

scripts/
├── build.mjs                Renders public/*.html, discovers local media, content-hashes assets
├── build-vendor.mjs         Copies Bootstrap and bundles Three.js locally
├── build-media.mjs          Converts owner gameplay clips to WebM/MP4 while preserving covers
└── check-*.mjs              Content, i18n, pages, style, architecture, media,
                             rights, distribution, docs, and generated checks

public/
├── *.html                   Deployable generated pages
├── .htaccess                Static routing, 404, compression, cache headers
└── assets/
    ├── audio/               FluidR3 GM guitar/piano and TR-707 drum samples
    ├── css/                 styles.css and pages.css
    ├── data/content.json    Profile, favorites, Spotify, tracks, and gallery slot counts
    ├── fonts/               Pixelify Sans and VT323 woff2 subsets
    ├── js/                  Shared app, page modules, scenes, pets, landscape, transitions
    ├── media/               Local game covers, optional hover videos, pet & photo folders
    └── vendor/              Bootstrap CSS and bundled Three.js
```

`npm run build` reads `src/data/pages.json`, composes shared partials and page bodies, injects favorite game cover cards, pixel cassette cards, and local photo slots, and writes seven pages into `public/`.

Runtime modules:

| Module | Responsibility |
|---|---|
| `app.js` | Shared boot, language switching, content loading, FX/SFX/text-fx integration, Karoryfer clean + FluidR3 GM distortion guitar chains, higher-tab power chords, piano with all 24 rolled major/minor chords matching guitar, reverb-free soft-fading drums with extended hi-hats, and `window.studioAudio` |
| `sfx.js` | Synthesized Web Audio pixel UI & 3D interaction sound effects with persistent `SFX` header toggle |
| `bg-player.js` | Minimalistic local `<audio>` BGM player (`Sunlit Clearing Ambiance & Music` on general pages; `silly cat` on My Pets; hidden on Simulators & Music) |
| `text-fx.js` | Interactive pixel heading character wave/lift, clickable word pop sparkles, and reduced-motion/FX awareness |
| `translations.js` | Base EN/RU/KZ dictionaries |
| `page-copy.js` | Page-specific EN/RU/KZ keys merged into base dictionaries |
| `pixel-field.js` | Bespoke per-page pixel background effects (grid beams, acoustic pulses, dungeon embers, music intensity vertical-rectangle waves, pet fireflies/paws, glitch scan slices, click bursts) and pointer trail |
| `page-transition.js` | Pixel-column page transition with reduced-motion bypass |
| `scene-loader.js` | Idle-time lazy loading of the Three.js scene module |
| `scenes.js` | Classic-palette interactive voxel-built 8-bit Home desk (openable 3 drawers with notebooks/pens, *Norwegian Wood*, PlayStation controller, chair collision), Simulators stage (4× zoomed full overview + direct play + zoom focus), Music boombox (3× zoomed, shifted up, 3 intensity-reactive speaker lines), and 404 arcade cabinet |
| `carousel.js` | Horizontal snap shelf controls for cassettes |
| `favorites.js` | Five-column Favorite Games selection, keyboard arrows, and hover-to-play gameplay video preview |
| `music.js` | Pixel cassette & clickable queue selection, inline non-blocking Spotify iFrame preview dock, live 2D vertical-bar visualizer, and BPM-synced page-wide playing animations |
| `sequencer.js` | Side-by-side 3-instrument 16-step Loop Studio docked beside the expanded 3D stage (Drums, Piano chords only, Guitar chords) playing through `window.studioAudio` |
| `pets.js` | Three interactive pixel pets (Tosha, Motya, Zyabrick — walking/napping `Zzz`, movement sounds, click-to-pet, drag-and-drop, interactive treats & yarn ball, live mood profiles), face-centered gallery tabs, and lightbox |
| `photography.js` | Detailed `480×270` distant panoramic animated pixel landscape (alpine peaks, valley mist, distant lighthouse & cottages, mirrored lake reflections, Sunset/Night/Dawn moods), collapsible bottom photo dock, and gallery lightbox |

The build and checks use Node `>=18.19 <19`. Dependencies are pinned to Bootstrap `5.3.9`, `three@0.187.0`, Playwright `1.55.1`, and esbuild `0.28.2`. Bootstrap and Three.js are vendored into `public/assets/vendor/`; no CDN is required.

## Local Preview

```bash
npm install
npm run build
python3 -m http.server 8080 -d public
```

Open `http://localhost:8080/`. If port 8080 is occupied, use `8090`; the Playwright configuration uses `8090` and starts its own server.

Generated pages are committed for deployment. Do not edit `public/*.html` directly; edit `src/` files and run `npm run build`.

## Verification

```bash
npm run build
npm run check
npm run check:generated
npm run test:smoke
npm run test:look
```

`npm run verify` runs the build, all static checks, the generated-file comparison, and the Playwright smoke suite. `npm run test:look` captures desktop (`1280×900`) and mobile (`375×812`, `375×667`) views across all pages and checks overflow and reduced motion.

## InfinityFree Deployment

1. Run `npm run build` and `npm run verify` locally.
2. Open InfinityFree File Manager and enter `htdocs/`.
3. Upload the **contents** of `public/` into `htdocs/`; do not upload `public/` as a nested folder.
4. Keep `.htaccess` at the document root for `index.html`, `404.html`, compression, and cache rules.
5. Confirm the deployment includes `index.html`, `simulators.html`, `favorite-games.html`, `favorite-music.html`, `pets.html`, `photography.html`, `404.html`, and `assets/`.

## Spotify

The Favorite Music page lists fifteen pixel cassette cards. Pressing a cassette requests the Spotify iFrame API and plays that track URI; pressing **Load Spotify player** loads the public playlist `586hukISre09Y4rWZLzbcP`. Before either click, zero requests go to Spotify. Free or logged-out listeners normally receive ~30-second previews; eligible Premium listeners get full playback. The site does not host or stream music audio.

## Media Pipeline

- **Favorite Games covers** live in `public/assets/media/favorite-games/<id>-poster.jpg`.
- **Hover gameplay videos**: place `<id>.mp4`, `<id>.webm`, or `<id>.gif` into `media-src/favorite-games/` and run `npm run build:media && npm run build`. Covers stay intact and videos play smoothly on mouse hover.
- **Pet photos & Photography**: local photos are bundled under `public/assets/media/pets/{bw-cat,dog,grey-cat}/` (15 photos) and `public/assets/media/photography/` (11 photos); drop additional `.jpg`, `.jpeg`, `.png`, or `.webp` images into those folders and run `npm run build`.

## Requirement-to-Implementation Traceability

| Requirement | Implementation |
|---|---|
| FR-01 — Home profile, statement & stations | `src/pages/home.html`, personal statement, 5 station links, and detailed 3D desk |
| FR-02 — Six-page navigation and 404 | `src/data/pages.json`, shared header/mobile dock, generated `404.html`, and `check-pages` |
| FR-03 — Instrument lab tabs | `src/partials/instruments.html`, tab semantics, and `initializeInstruments()` |
| FR-04 — Guitar simulator | Six strings with 8×3 chords stacked below, acoustic/electric banks, sweep, and FluidR3 samples |
| FR-05 — Piano simulator | Two stacked rows, ~1.3× taller keys, downward black-key press animation, octave shift, and piano samples |
| FR-06 — Drum kit | Twelve enlarged sampled pads filling the console, three kit presets, keyboard bindings, and TR-707 samples |
| FR-07 — Drum sequencer drawer | Eight tracks by sixteen steps, tempo, volume, clear, playhead, and local storage |
| FR-08 — Interactive My Pets page | `src/pages/pets.html` and `pets.js` interactive pixel cat & dog (walk, click-to-pet, drag-and-drop) + tabbed photo frames |
| FR-09 — Favorite Games cover grid | Five-column no-scroll cover grid in `favorite-games.html`, local covers, hover video preview, and compact detail bar |
| FR-10 — Pixel cassettes and Spotify | Fifteen pixel-styled cassettes in `favorite-music.html`, per-track iFrame API playback, and fallback embed |
| FR-11 — Content JSON and fallback | `loadContent()` validation, readable static markup, and content-status errors |
| FR-12 — EN/RU/KZ | `translations.js`, `page-copy.js`, `setLanguage()`, English fallback, and stored preference |
| FR-13 — FX, background animations & reduced motion | Persistent FX toggle, upgraded `pixel-field.js`, transitions, and reduced-motion static states |
| FR-14 — Local assets and licenses | Local vendor, fonts, audio, covers, media folders; license files and footer/README attribution |
| FR-15 — Keyboard isolation | Typing-target guards and active-instrument guards |
| FR-16 — No auth or invented claims | No login, no fabricated metrics, factual profile, and owner-supplied media only |
| FR-17 — Generated static build | `build.mjs`, committed `public/*.html`, media discovery, and asset versioning |
| FR-18 — Media pipeline | `build-media.mjs`, hover video injection, preserved cover posters, and gallery folder auto-discovery |
| FR-19 — 8-bit voxel stages & 3D notes | `scenes.js` detailed home desk, unobstructed simulators stage, fixed guitar, floating 3D notes on play, boombox, and 404 |
| FR-20 — Photography animated pixel landscape | `src/pages/photography.html` and `photography.js` Sunset/Night/Dawn pixel landscape canvas + photo frames & lightbox |
| NFR-01 — Responsive ~150% scaled layout | Viewport-locked pages scaled for comfortable desktop legibility, checked at 375px and 1280px |
| NFR-02 — Performance | Local assets, idle 3D scene loading, capped canvas resolution, lazy Spotify API, and lightweight pages |
| NFR-03 — Accessibility | Landmarks, headings, labels, tab semantics, focus styles, `aria-live`, keyboard pets/lightbox, and reduced motion |
| NFR-04 — Privacy and security | No backend, no trackers, no remote audio, no secrets, and click-to-load Spotify |
| NFR-05 — Maintainability and verification | Pinned dependencies, modular JS, generated checks, and `npm run verify` |
| NFR-06 — Static deployment | `public/` tree, `.htaccess`, and InfinityFree `htdocs/` instructions |

## Credits

- **FluidR3 GM** soundfont (acoustic steel guitar, distortion electric guitar, acoustic grand piano) by Frank Wen, distributed via [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts). Licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- **Karoryfer Electric Guitar** samples curated via [nbrosowsky/tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments). Licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- **open-drums** TR-707 samples from [fluid-music/open-drums](https://github.com/fluid-music/open-drums), public domain, originally recorded by Francois Dion.
- **Pixelify Sans** and **VT323** are self-hosted under the SIL Open Font License 1.1 (`public/assets/fonts/`).
- **Bootstrap 5.3.9** and **Three.js 0.187.0** are MIT-licensed and vendored locally (`public/assets/vendor/`).
- Music playback is provided by Spotify after an explicit click. Game covers, gameplay captures, pet photos, and photography are supplied by the site owner.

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
