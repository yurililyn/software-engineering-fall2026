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

**Reason:** Shared header/footer/layout markup stays consistent, while InfinityFree can serve the site without a build step.

**Consequences:** Generated files must not be edited directly. `check:generated` compares a fresh render with the committed output.

## ADR-04 — Local vendor assets

**Decision:** Vendor Bootstrap CSS and Three.js under `public/assets/vendor/`.

**Reason:** Removes CDN dependency, works offline, keeps versions pinned, and makes license files explicit.

**Consequences:** Vendor updates require `npm run build:vendor` and a rebuild.

## ADR-05 — Click-to-load Spotify

**Decision:** Render a local Spotify facade and create the official iframe only after a button click.

**Reason:** Avoids a third-party request before consent, keeps the page fast, and gives the visitor a clear privacy choice.

**Consequences:** The player is not available without JavaScript. Free or logged-out listeners normally receive previews; Spotify controls playback limits.

## ADR-06 — Plain favorite-games list

**Decision:** Keep five favorite games as a plain generated list with no filters, search, random picker, or detail dialog.

**Reason:** The owner asked for a simple list. Removing interactive controls also removes dead UI and keeps the page focused.

**Consequences:** No client-side filtering state, no dialog focus management, and fewer scripts and styles.

## ADR-07 — Eight-track sequencer

**Decision:** Provide eight tracks by sixteen steps with synthesized Web Audio drums.

**Reason:** A compact pattern sequencer demonstrates rhythm and timing without requiring additional audio files or a backend.

**Consequences:** Patterns live in `localStorage`; clearing storage resets the pattern.

## ADR-08 — Lazy voxel scenes

**Decision:** Load Three.js and voxel scenes only when a stage approaches the viewport, and render statically when motion is disabled.

**Reason:** Keeps initial page load light and respects reduced-motion preferences.

**Consequences:** If the dynamic import fails, the stage keeps its CSS fallback label.

## ADR-09 — Split translation modules

**Decision:** Keep base dictionaries in `translations.js` and page-specific copy in `page-copy.js`; merge them in `app.js`.

**Reason:** Avoids a single oversized module and lets page modules read `window.siteText` without importing the shared boot module again.

**Consequences:** New page copy must be added to all three languages. `check:i18n` enforces parity.

## ADR-10 — Playwright on port 8090

**Decision:** Use port 8090 for the Playwright web server and base URL.

**Reason:** Port 8080 is occupied by an unrelated local service in the development environment.

**Consequences:** Local preview documentation mentions both 8080 and 8090. CI uses the same 8090 configuration.
