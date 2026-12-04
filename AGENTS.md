# AGENTS.md

## Project Scope
Build an original personal website deployed as static files to InfinityFree (`htdocs/`).
No paid hosting or custom domain purchase. No fake/cosmetic login pages; only add real authentication if backed by genuine access control and a threat model.

## Stack & Structure
- Semantic HTML5, CSS framework (Tailwind CSS or Bulma/Bootstrap), and modular vanilla ES6 JavaScript.
- Store structured portfolio/note content in `public/assets/data/content.json` and render dynamically with clean fallback HTML.
- Keep all deployable site files inside `public/`.
- Keep design docs, wireframes, and editable UML diagrams (`PlantUML` or `Mermaid`) inside `docs/`.

## Conventions & Quality Rules
- Mobile-first responsive layouts supporting mobile (`375px`) and desktop (`1280px`).
- Smooth CSS/JS animations must respect `prefers-reduced-motion: reduce`.
- Optional multilingual switcher (`EN` / `RU` / `KZ`) must translate visible UI copy cleanly without broken keys.
- Bundle instrument audio under `public/assets/audio/` only when the license permits redistribution (CC BY, CC0, or public domain); keep attribution in the footer and README. Do not hotlink or stream remote audio, and do not use unlicensed recordings.
- Zero `lorem ipsum` or placeholder copy, zero fabricated claims or fake metrics, zero unused files/packages, and zero hardcoded secrets, tokens, or private credentials.
- Every commit must be scoped to a single logical change with a clear commit message.

## Commands & Verification
- Local preview server: `python3 -m http.server 8080 -d public`
- Before finishing any task: check for broken relative links, missing assets, dead/unused code, console/runtime errors, and unverified claims.

## Acceptance Criteria
- Original personal site tailored to the author with no template leftovers or copied structure.
- Sitemap, desktop + mobile wireframes, and editable UML diagrams (sequence + component/class) exist in `docs/`.
- `README.md` documents architecture, setup/preview commands, InfinityFree deployment notes, and requirement-to-implementation traceability.
