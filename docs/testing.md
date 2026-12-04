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
| `npm run check:content` | Profile fields, five games, fifteen tracks, Spotify ID, required links |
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
- favorite games render five plain cards with no legacy controls;
- Spotify iframe is absent before click and present after click, with fifteen track rows;
- sequencer renders eight tracks and sixteen steps and toggles a step;
- mobile layout has no horizontal overflow.

Look coverage captures the home page at 1280×900 and 375×812 for manual inspection.

## Manual Matrix

| Area | Desktop 1280 | Mobile 375 |
|---|---|---|
| Header/nav | Five links, active state, language menu, FX toggle | Menu opens, links close it, focus visible |
| Home | Hero, voxel scene, preview cards, GitHub link | Stacked sections, no overflow |
| Simulators | Tabs, guitar/piano/drums, sequencer | Tabs scroll, keys usable, sequencer scrolls |
| Arcade | Picker, canvas, score, pause/restart | Touch controls visible and usable |
| Favorites | Five cards, pixel art, no old controls | One-column cards, readable labels |
| Music | Facade, load button, track table | Table readable, iframe loads after click |
| 404 | Error panel and links | Error panel and links |
| Motion | FX off and reduced motion stop decoration | Same, without hiding content |

## Release Gate

A phase is ready when:

1. `npm run verify` passes.
2. The look screenshots at 375px and 1280px have been inspected.
3. No console errors appear during manual navigation.
4. All local links and assets resolve.
5. Generated pages are committed with source changes.
6. The commit contains one logical change and has a clear message.
