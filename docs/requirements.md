# Requirements

## Purpose

Build an original personal website for Khan Maksim, an IT student and beginner game developer. The site presents a small instrument lab, three original browser games, a plain list of favorite games, and a click-to-load Spotify playlist. It must deploy as static files to InfinityFree with no backend, accounts, or invented claims.

## Actors

- **Visitor** — browses pages, plays instruments and arcade games, changes language and visual effects, and optionally loads the Spotify player.
- **Owner** — supplies profile copy, favorite games, playlist metadata, and optional gameplay captures.
- **Maintainer** — edits source files, runs the build and checks, and uploads `public/` to `htdocs/`.

## Functional Requirements

| ID | Requirement |
|---|---|
| FR-01 | The Home page introduces Khan Maksim with role, bio, social link, local time, and links to the main sections. |
| FR-02 | The site provides five navigable pages plus a generated 404 page: Home, Simulators, Arcade, Favorite games, and Favorite music. |
| FR-03 | The Simulators page groups guitar, piano, drums, and the drum sequencer behind accessible instrument tabs. |
| FR-04 | The guitar simulator provides six strings, acoustic and electric banks, chord shapes, keyboard bindings, pointer sweeps, and a strum-all action. |
| FR-05 | The piano simulator provides two stacked keyboard rows, octave shifting, polyphonic pointer and keyboard input, and visible pressed states. |
| FR-06 | The drum kit provides twelve sampled pads, three kit presets, keyboard bindings, and a live hit status. |
| FR-07 | The drum sequencer provides eight tracks by sixteen steps, play/stop, clear, tempo, volume, a playhead, and local pattern storage. |
| FR-08 | The Arcade page provides Dino Run, Snake, and Racer with start, pause, restart, score, best score, and touch controls. |
| FR-09 | The Favorite games page renders exactly five owner-named games as a plain list with original pixel-art fallbacks and no filters, search, random picker, or dialog. |
| FR-10 | The Favorite music page lists fifteen tracks locally and loads the official Spotify playlist only after an explicit click. |
| FR-11 | Structured profile, social, favorite-game, Spotify, and track data comes from `public/assets/data/content.json`, with readable static fallback markup. |
| FR-12 | The visible interface supports EN, RU, and KZ, stores the selected language, and falls back to English for missing values. |
| FR-13 | A persistent FX toggle and `prefers-reduced-motion: reduce` stop decorative motion without hiding content. |
| FR-14 | Fonts, audio, vendor libraries, and site media are served locally with license files and visible attribution. |
| FR-15 | Instrument shortcuts are ignored while typing, while another instrument is active, and while an arcade game is running. |
| FR-16 | The site contains no fake authentication, fabricated metrics, placeholder copy, remote audio, or unused features. |
| FR-17 | The static build generates committed pages from source templates and content-hashes asset URLs. |
| FR-18 | The media pipeline converts owner-supplied gameplay GIFs into optional WebM/MP4 clips and posters, keeping pixel-art fallbacks when files are absent. |

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-01 | Layouts are mobile-first and work at 375px and 1280px without horizontal overflow or hidden content. |
| NFR-02 | Pages load local assets only, lazy-load voxel scenes and the Spotify iframe, and avoid large framework bundles. |
| NFR-03 | Markup uses landmarks, headings, labels, tab semantics, focus styles, live statuses, and reduced-motion rules. |
| NFR-04 | No backend, trackers, secrets, remote audio, or pre-consent Spotify requests are present. |
| NFR-05 | Dependencies are pinned, JavaScript is modular, and repeatable checks cover content, pages, architecture, media, rights, distribution, and documentation. |
| NFR-06 | The deployable output is a static `public/` tree suitable for InfinityFree `htdocs/`, including a 404 page and `.htaccess`. |

## Acceptance Criteria

- All six generated pages exist, share the five-link navigation, and have the correct active state.
- The 404 page is generated, noindex, and reachable through `.htaccess`.
- The five favorite games and fifteen tracks match `content.json` exactly.
- The Spotify iframe does not exist and no Spotify request is made before the load button is pressed.
- The sequencer renders eight tracks and sixteen steps per track, and pattern state survives reloads when storage is available.
- EN/RU/KZ dictionaries have matching keys and no undefined or unused keys.
- All local links, scripts, styles, fonts, audio, and vendor files resolve from `public/`.
- The project contains no filler copy, placeholder prose, fabricated metrics, remote audio, CDN references, inline event handlers, secrets, or dead favorites UI.
- `npm run verify` completes the build, checks, generated-file comparison, and smoke suite.
- README, sitemap, desktop and mobile wireframes, and editable PlantUML component and sequence diagrams exist and match the implementation.
