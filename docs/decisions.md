# Decisions

## ADR-01 — Static hosting on InfinityFree

**Decision:** Deploy only static files from `public/` to InfinityFree `htdocs/`.

**Reason:** The project must avoid paid hosting and backend credentials. Static hosting matches the portfolio scope, keeps deployment simple, and removes server-side attack surface.

**Consequences:** No server-rendered content, database, or private authentication. Content changes require a rebuild and upload.

## ADR-02 — No authentication

**Decision:** Do not add a login page.

**Reason:** There is no protected data or genuine access-control requirement. A cosmetic login would violate the project rules and mislead visitors.

**Consequences:** The site has no accounts, sessions, password storage, or secrets.

## ADR-03 — Generated multipage site

**Decision:** Keep source pages in `src/pages`, compose them with shared partials, and commit the generated `public/*.html` files.

**Reason:** Shared shell markup stays consistent, while InfinityFree can serve the site without a build step.

**Consequences:** Generated files must not be edited directly. `check:generated` compares a fresh render with the committed output.

## ADR-04 — Local vendor assets

**Decision:** Vendor Bootstrap CSS and Three.js under `public/assets/vendor/`.

**Reason:** Removes a runtime CDN dependency, works offline, keeps versions pinned, and makes license files explicit.

**Consequences:** Vendor updates require `npm run build:vendor` and a rebuild.

## ADR-05 — Click-to-load Spotify

**Decision:** Load a local Spotify facade and create the official iframe or iFrame API controller only after an explicit visitor action.

**Reason:** Avoids a third-party request before consent, gives a clear privacy choice, and supports per-cassette playback where the API permits it.

**Consequences:** Playback is unavailable before interaction. The fallback embed is used when the API cannot initialize.

## ADR-06 — Plain favorite-games list replaced by shelf behavior

**Decision:** Keep five favorite games as a generated shelf with CD art, snap browsing, and a selected-game detail strip. Do not add filters, search, random selection, or dialogs.

**Reason:** The owner asked for a simple, browsable collection without speculative controls.

**Consequences:** The page has more generated markup and carousel state, but fewer speculative UI states.

## ADR-07 — Eight-track sequencer

**Decision:** Provide eight tracks by sixteen steps with synthesized Web Audio drums.

**Reason:** A compact pattern sequencer demonstrates rhythm and timing without requiring additional audio files or a backend.

**Consequences:** Patterns live in `localStorage`; clearing storage resets the pattern.

## ADR-08 — Lazy voxel scenes

**Decision:** Load the Three.js scene module lazily and render a static frame when motion is disabled.

**Reason:** Keeps initial load light, supports several voxel scene types, and respects reduced motion.

**Consequences:** If dynamic loading fails, the stage keeps its CSS fallback art.

## ADR-09 — Split translation modules

**Decision:** Keep base dictionaries in `translations.js` and page-specific copy in `page-copy.js`; merge them in `app.js`.

**Reason:** Avoids a single oversized module and lets page modules read `window.siteText` without importing the shared boot module again.

**Consequences:** New page copy must be added to all three languages. `check:i18n` enforces parity.

## ADR-10 — Playwright on port 8090

**Decision:** Use port 8090 for the Playwright web server and base URL.

**Reason:** Port 8080 is occupied by an unrelated local service in the development environment.

**Consequences:** Local preview documentation mentions both 8080 and 8090. CI uses the same 8090 configuration.

## ADR-11 — Fixed viewport and internal scroll

**Decision:** Lock each page section to the viewport and place overflow into explicit carousels, drawers, or internal containers.

**Reason:** The approved pixel-studio direction requires a compact console feel and prevents page scrolling on mobile and desktop.

**Consequences:** New sections must explicitly define their scroll container; content that cannot fit must not be placed in the page body.

## ADR-12 — Nearest-neighbor 8-bit voxel renderer

**Decision:** Build scene models from shared boxes and a fixed limited palette, render to a canvas capped at 360×178 backing pixels, and upscale it with `image-rendering: pixelated`.

**Reason:** The owner asked for a fully pixelated 8-bit look. Voxel geometry, a small palette, and low-resolution output preserve crisp blocks without large textures or image assets.

**Consequences:** Scene detail is intentionally coarse, camera framing must be tuned per stage, and UI borders and shadows use hard pixel offsets to match the renderer.
