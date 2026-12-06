# Testing

## Local Setup

```bash
npm install
npm run build
python3 -m http.server 8080 -d public
```

If port 8080 is occupied, use 8090. Playwright uses 8090 and starts its own `python3 -m http.server 8090 -d public` server.

## Automated Checks

| Command | What it verifies |
|---|---|
| `npm run check:content` | Profile fields, five favorite games, fifteen tracks, Spotify metadata, required links |
| `npm run check:i18n` | EN/RU/KZ key parity, non-empty values, dynamic page keys, undefined and unused keys |
| `npm run check:pages` | Six pages, titles, nav state, local links/assets, page scripts, 404 noindex, asset version |
| `npm run check:style` | Placeholder, CDN, dead-UI, inline-handler, insecure URL, remote-media, secret, and dependency patterns |
| `npm run check:arch` | Required paths, Node engine, pinned dependencies, local imports, module boundaries, Playwright port |
| `npm run check:media` | Audio/font/vendor licenses, local-only audio, media formats, video posters |
| `npm run check:rights` | Content shape, Spotify metadata, track/game uniqueness, disclosures, README credits |
| `npm run check:dist` | Public tree boundaries, file types, JS module graph, CSS modules, `.htaccess` |
| `npm run check:docs` | README sections, sitemap, wireframes, traceability IDs, diagrams, local doc links |
| `npm run check:generated` | Fresh render matches committed HTML and asset versions |

`npm run check` runs all checks except the generated comparison. `npm run verify` runs the build, all checks, `check:generated`, and the smoke suite.

## Playwright

```bash
npm run test:smoke
npm run test:look
```

Smoke coverage:

- every page loads without console or page errors and shows an `h1`;
- primary navigation has five links and the language switch updates visible copy;
- favorite games render five browsable cases with no legacy controls;
- Spotify iframe is absent before click, appears after click, and keeps fifteen track rows;
- the drum sequencer opens in a drawer with an eight by sixteen grid;
- voxel 3D stages become ready and no dead external promotion exists;
- layout does not overflow horizontally or vertically at 375×812, 375×667, or 1280×900.

Look coverage captures Home, Simulators, Favorite music, and the 404 stage at 1280×900, 375×812, and 375×667, captures the Favorite games shelf scene at 1280×900, asserts that its canvas backing store stays within the pixel cap and uses `image-rendering: pixelated`, and checks reduced-motion fallback behavior.

## Manual Matrix

| Area | Desktop 1280 | Mobile 375 |
|---|---|---|
| Shell | Fixed page, internal stages and drawers | Bottom dock, internal scroll only |
| Home | Studio stations, voxel desk, hint | Stacked station options, readable hints |
| Simulators | Tabs, guitar/piano/drums, sequencer drawer | Drawer scroll, keys usable |
| Arcade | Cabinet, picker, score, controls | Touch controls, touch-friendly buttons |
| Favorites | Shelf, detail strip, voxel shelf stage | Cards stack internally or use snap scroll |
| Music | Cassettes, dock, track status | Cassette shelf, status, buttons |
| 404 | Static stage and error panel | Static stage and error panel |
| Motion | FX off and reduced motion stop decoration | Same, without hiding content |

## Release Gate

A phase is ready when:

1. `npm run verify` passes.
2. The look screenshots at 375px and 1280px have been inspected.
3. No console errors appear during manual navigation.
4. All local links and assets resolve.
5. Generated pages are committed with source changes.
6. The commit contains one logical change and has a clear message.
