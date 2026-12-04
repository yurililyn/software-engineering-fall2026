# Media Pipeline

## Scope

The media pipeline adds optional owner-supplied gameplay captures behind the five favorite-game cards. It must not introduce unlicensed recordings, remote streams, or copied game footage.

## Source Layout

```text
media-src/
└── favorite-games/
    ├── elden-ring.gif
    ├── dark-souls-iii.gif
    ├── counter-strike-2.gif
    ├── minecraft.gif
    └── terraria.gif
```

Supported source formats are GIF, WebM, and MP4. File names must match the game IDs in `content.json`.

## Build

```bash
npm run build:media
```

`scripts/build-media.mjs` uses `ffmpeg` to produce:

```text
public/assets/media/favorite-games/
├── <id>.webm
├── <id>.mp4
└── <id>-poster.webp
```

The main page build checks for generated files and injects a muted, looping, autoplaying, `playsinline` video with `preload="none"` and a poster. When no generated files exist, the card keeps its CSS pixel-art fallback.

## Rules

- Source captures must be recorded or supplied by the site owner.
- Do not use official trailers, store footage, or third-party gameplay without permission.
- Do not hotlink or stream remote media.
- Keep the poster image local.
- Video is decorative and marked `aria-hidden="true"`; the game title and genre remain readable text.
- `prefers-reduced-motion` and FX-off do not require video; the static poster or fallback art is acceptable.

## Audio and Fonts

- Instrument samples are local MP3/WAV files under `public/assets/audio/`.
- FluidR3 GM guitar and piano samples are CC BY 3.0; the TR-707 drum kit is public domain.
- License details and source links are in `public/assets/audio/LICENSES.md`.
- Fonts are local WOFF2 subsets under the SIL Open Font License; texts are in `public/assets/fonts/`.
- Bootstrap and Three.js license texts are in `public/assets/vendor/`.

## Current State

The source and output media directories are present but empty until the owner supplies captures. The favorite cards therefore use their original pixel-art fallbacks.
