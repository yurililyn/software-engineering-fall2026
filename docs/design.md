# Design System

## Direction

The interface is an original 8-bit pixel studio: near-black graphite surfaces, bone text, acid-lime accent, cyan and amber support colors, hard pixel borders and offset shadows, compact mono metadata, and voxel dioramas drawn on low-resolution canvases. Each page behaves like a fixed console screen with a stage, shelf, or drawer rather than a scrolling document.

## Typography

- **Pixelify Sans** — display headings, game art titles, instrument tabs, and compact labels.
- **VT323** — terminal-like status lines, key hints, counters, and metadata.
- **System sans** — body copy and long-form text for readability.
- Fonts are self-hosted WOFF2 subsets with OFL license texts in `public/assets/fonts/`.

## Color Tokens

The base tokens live in `styles.css` and are shared by every page.

| Token | Role |
|---|---|
| `--bg` | Near-black graphite page background |
| `--bg-soft` | Raised background bands |
| `--panel`, `--panel-2` | Cards, panels, instrument surfaces |
| `--ink` | Bone primary text |
| `--muted`, `--muted-2` | Secondary and tertiary metadata |
| `--line`, `--line-strong` | Hairline and emphasized borders |
| `--accent` | Acid-lime primary accent |
| `--accent-soft` | Translucent lime wash |
| `--accent-2`, `--accent-3` | Cyan and amber support accents |
| `--shadow` | Hard offset shadow color |
| `--pixel-shadow` | Small hard black shadow used on pixel panels and buttons |
| `--radius` | Global zero radius for square pixel corners |
| `--dock-h` | Mobile bottom navigation height including safe area |

There is no accent picker. Lime is the stable identity accent; cyan and amber mark scene, cassette, and arcade details.

## Layout

- Mobile-first fixed shell with a 375px minimum target.
- Desktop breakpoints at 620px, 860px, 980px, and 1280px.
- The page grid fills the space between the header and footer. `overflow` is clipped at page level; carousels and the sequencer drawer own any internal scrolling.
- On mobile, the header becomes a five-item bottom dock with safe-area padding. The dock is a normal fixed element; no ancestor may create a containing block through `backdrop-filter`, `transform`, or `filter`.
- Home uses a copy column plus a voxel desk stage and a four-link station list.
- Simulators uses an instrument stage, console, and a modal sequencer drawer. On mobile the stage contracts to a short preview band so the active instrument controls fit in the same screen.
- Arcade uses a game picker and a fixed-ratio cabinet.
- Favorite games uses a horizontal shelf, a persistent detail strip, and a compact voxel shelf stage on desktop.
- Favorite music uses a boombox stage, now-playing panel, cassette shelf, and hidden Spotify dock.
- The 404 page uses a centered copy block and a missing-cartridge voxel stage.

## Components

- Pixel panels with hairline borders, offset shadows, corner marks, and optional scan texture.
- Buttons with primary, ghost, mini, and icon variants.
- A fixed mobile dock with active station, language buttons, and FX toggle.
- Instrument tabs with `aria-selected`, `aria-controls`, and roving keyboard focus.
- Guitar strings and chord buttons with pressed/active states.
- Piano keybeds with pointer and keyboard states.
- Drum pads with hit animation and live status.
- Sequencer grid with track labels, step buttons, playhead, and transport controls inside a modal drawer.
- Game cases with CD art, pixel cover fallback, optional video layer, and selected detail strip.
- Cassette cards with reel windows, track metadata, playing state, and click-to-play behavior.
- Spotify dock with official controller, fallback iframe, transport controls, and privacy note.
- Arcade cabinet with canvas, overlay, score, best score, and touch controls.
- Voxel stages with a limited color palette, block-built models, hard pixel borders, and low-resolution canvases upscaled with nearest-neighbor sampling.

## Motion

- Decorative motion is opt-out through the FX toggle and `prefers-reduced-motion`.
- Reduced motion removes the pixel field, page transition, reveal delays, ticker movement, scan travel, cassette reel spin, and scene animation.
- Scenes render one static frame when motion is not allowed.
- Page transitions slide five pixel columns over same-origin links and are bypassed when motion is disabled.
- Arcade motion pauses when the tab is hidden or the window loses focus.
- Instrument animations are short and state-driven; they do not block input.

## Accessibility

- Semantic landmarks and one main heading per page.
- Visible focus styles on links, buttons, tabs, pads, keys, steps, and cassettes.
- Status messages use `aria-live` or `role="status"`.
- The instrument tab list supports arrow keys, Home, and End.
- The sequencer drawer is a labelled modal dialog with a close button and backdrop.
- Keyboard shortcuts are ignored in text fields and while an arcade game is active.
- Color is not the only state signal; pressed, selected, playing, and disabled states also change labels, icons, or borders.
- The Spotify note explains that loading sends a request to Spotify.

## Content Rules

- No filler copy, placeholder prose, fabricated metrics, or fake authentication.
- Favorite games and tracks are factual owner-provided entries.
- Genre labels are translated; track titles and artist names are not.
- Attribution for audio, fonts, and vendor libraries appears in the footer and README.
