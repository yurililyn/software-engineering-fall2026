# Media Pipeline

## Scope

The media pipeline manages owner-supplied local assets across **Favorite Games** (covers + hover gameplay videos), **My Pets** (pet photos & cats/dogs gallery), and **Photography** (personal landscape/world photos). It never hotlinks or streams remote media.

## Favorite Games Covers & Gameplay Clips

Local game cover posters live directly in `public/assets/media/favorite-games/`:

```text
public/assets/media/favorite-games/
├── elden-ring-poster.jpg
├── dark-souls-iii-poster.jpg
├── counter-strike-2-poster.jpg
├── minecraft-poster.jpg
└── terraria-poster.jpg
```

To add hover-to-play gameplay clips later, drop GIF, MP4, or WebM files named by game ID into `media-src/favorite-games/`:

```text
media-src/favorite-games/
├── elden-ring.mp4
├── dark-souls-iii.mp4
├── counter-strike-2.mp4
├── minecraft.mp4
└── terraria.mp4
```

Then run:

```bash
npm run build:media
npm run build
```

`scripts/build-media.mjs` transcodes each clip to `<id>.webm` and `<id>.mp4` in `public/assets/media/favorite-games/` while preserving the existing `<id>-poster.jpg` cover artwork. `scripts/build.mjs` automatically injects `<video class="favorite-video">` into each matching card, and `favorites.js` plays the clip smoothly on mouse hover or keyboard focus.

## My Pets & Photography Folders

Local `.jpg`, `.jpeg`, `.png`, or `.webp` images are stored under:

- `public/assets/media/pets/bw-cat/` — White-Black Cat photos (5 photos bundled)
- `public/assets/media/pets/dog/` — Dog photos (5 photos bundled)
- `public/assets/media/pets/grey-cat/` — Small Grey Cat photos (5 photos bundled)
- `public/assets/media/photography/` — personal photography shots (11 photos bundled)

Adding more images and running `npm run build` automatically adds them to the galleries and lightbox viewer.

## Audio, Fonts, and Vendor Licenses

- Instrument samples live under `public/assets/audio/` (FluidR3 GM CC BY 3.0; TR-707 public domain; details in `public/assets/audio/LICENSES.md`).
- Fonts are self-hosted WOFF2 subsets under SIL OFL 1.1 (`public/assets/fonts/`).
- Bootstrap 5.3.9 and Three.js 0.187.0 are vendored locally (`public/assets/vendor/`).
