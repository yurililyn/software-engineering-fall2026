# Requirements

## Purpose

Build an original personal website for Khan Maksim, an IT student and beginner game developer. The site presents a ~150%-scaled, pixel-styled studio with voxel-built Three.js stages, playable instrument simulators, a five-card Favorite Games showcase with hover gameplay previews, a pixel cassette Music shelf backed by optional Spotify playback, an interactive My Pets playground, and a Photography gallery over an animated pixel landscape. It deploys as static files to InfinityFree with no backend, accounts, or invented claims.

## Actors

- **Visitor** — browses all six pages, plays instruments, previews favorite games, pets and drags the pixel cat and dog, switches landscape sky moods, changes language/FX, and optionally loads Spotify playback.
- **Owner** — supplies profile copy, game covers, optional gameplay clips, pet photos, photography, and Spotify playlist metadata.
- **Maintainer** — edits source files, runs the build and checks, and uploads `public/` to `htdocs/`.

## Functional Requirements

| ID | Requirement |
|---|---|
| FR-01 | The Home page introduces Khan Maksim with role, bio, personal statement, detailed 3D desk model, and a five-link studio station list. |
| FR-02 | The site provides six navigable pages plus a generated 404 page: Home, Simulators, Favorite Games, Music, My Pets, and Photography. |
| FR-03 | The Simulators page groups guitar, piano, drums, and the drum sequencer behind accessible instrument tabs, with the sequencer in a modal drawer. |
| FR-04 | The guitar simulator provides six strings with chords stacked cleanly underneath, acoustic/electric banks, keyboard bindings, pointer sweeps, and strum-all. |
| FR-05 | The piano simulator provides two stacked keyboard rows with elongated keys, downward black-key press animation, octave shifting, and polyphonic pointer/keyboard input. |
| FR-06 | The drum kit provides twelve generously sized sampled pads, three kit presets, keyboard bindings, and a live hit status. |
| FR-07 | The drum sequencer provides eight tracks by sixteen steps, play/stop, clear, tempo, volume, a playhead, and local pattern storage. |
| FR-08 | The My Pets page provides an interactive pixel cat and dog that roam autonomously, meow/bark and emit hearts when clicked to pet, and can be dragged around the screen alongside tabbed pet photo frames. |
| FR-09 | The Favorite Games page renders five owner-named games side by side without scrolling on desktop with local cover art, hover-to-play gameplay video support, and a compact selected-game bar. |
| FR-10 | The Favorite Music page renders fifteen pixel-styled cassette cards, loads a selected track through the Spotify iFrame API after a click, and offers a separate playlist load action with a direct embed fallback. |
| FR-11 | Structured profile, favorite-game, Spotify, track, and gallery slot metadata comes from `public/assets/data/content.json`, with readable static fallback markup. |
| FR-12 | The visible interface supports EN, RU, and KZ, stores the selected language, and falls back to English for missing values. |
| FR-13 | A persistent FX toggle and `prefers-reduced-motion: reduce` pause background pixel animations, page transitions, hover videos, pet roaming, landscape motion, and 3D scene motion without hiding content. |
| FR-14 | Fonts, audio, vendor libraries, covers, and site media are served locally with license files and visible attribution. |
| FR-15 | Instrument shortcuts are ignored while typing and while another instrument is active. |
| FR-16 | The site contains no fake authentication, fabricated metrics, placeholder prose, remote audio, unused features, or dead external promotion. |
| FR-17 | The static build generates committed pages from source templates, auto-discovers local media, and content-hashes asset URLs. |
| FR-18 | The media pipeline converts owner-supplied gameplay clips (GIF/MP4/WebM) into optional WebM/MP4 hover videos while preserving local cover art posters. |
| FR-19 | Scene stages use voxel-built models from a shared limited palette, spawn floating 3D musical notes on instrument play, render to a low-resolution pixelated canvas, and keep CSS fallback art if WebGL is unavailable. |
| FR-20 | The Photography page renders a full-bleed animated pixel landscape with switchable sky moods (Sunset, Night, Dawn) behind clean photo frames and a lightbox viewer. |

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-01 | Layouts are mobile-first, comfortably scaled (~150% desktop legibility), lock to the viewport at 375×667, 375×812, and 1280×900, and contain overflow inside explicit galleries or drawers. |
| NFR-02 | Pages load local assets only, lazy-load 3D scenes near idle time, cap canvas resolution, gate the Spotify API behind a click, and avoid large framework bundles. |
| NFR-03 | Markup uses landmarks, headings, labels, tab semantics, focus styles, `aria-live`, and reduced-motion rules. |
| NFR-04 | No backend, trackers, secrets, remote audio, or pre-consent Spotify requests are present. |
| NFR-05 | Dependencies are pinned, JavaScript is modular, and repeatable checks cover content, pages, architecture, media, rights, distribution, and documentation. |
| NFR-06 | The deployable output is a static `public/` tree suitable for InfinityFree `htdocs/`, including a 404 page and `.htaccess`. |

## Acceptance Criteria

- All seven generated pages (`index.html`, `simulators.html`, `favorite-games.html`, `favorite-music.html`, `pets.html`, `photography.html`, `404.html`) exist, share the six-link navigation, and have accurate active states.
- Favorite Games displays all five local covers without horizontal scrolling on desktop, without CD graphics, and plays uploaded gameplay clips on hover.
- Simulators places guitar chords under strings, animates piano black keys downward, expands drum pads, removes the right-side mic/lamp stand, exposes the drum kit cleanly, fixes the guitar model, and spawns 3D notes on play.
- My Pets includes draggable/pettable pixel cat and dog sprites plus empty photo slots ready for local images; Photography includes the animated pixel landscape plus empty photo slots.
- `npm run verify` and `npm run test:look` pass cleanly with zero console errors and zero viewport overflow.
