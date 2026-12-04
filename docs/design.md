# Design System

## Direction

The interface is an original pixel-lab arcade: dark violet surfaces, chunky borders, offset shadows, lime/pink/cyan accents, pixel display type, scanlines, and small instrument-style indicators. It should feel handmade and technical without copying a commercial game interface.

## Typography

- **Pixelify Sans** — display headings, game art titles, instrument tabs, and compact labels.
- **VT323** — terminal-like status lines, key hints, counters, and metadata.
- **System sans** — body copy and long-form text for readability.
- Fonts are self-hosted WOFF2 subsets with OFL license texts in `public/assets/fonts/`.

## Color Tokens

The base tokens live in `styles.css` and are overridden by accent classes on the document root.

| Token | Role |
|---|---|
| `--bg` | Deep page background |
| `--bg-soft` | Raised background bands |
| `--panel`, `--panel-2` | Cards, panels, instrument surfaces |
| `--ink` | Primary text |
| `--muted` | Secondary text and metadata |
| `--line`, `--line-strong` | Borders and separators |
| `--accent` | Primary lime accent |
| `--accent-2`, `--accent-3` | Pink and cyan support accents |
| `--shadow` | Hard offset shadow color |

Accent options are lime, violet, and cyan. The selected accent is stored in `localStorage` and applied as a root class.

## Layout

- Mobile-first single column with a 375px minimum target.
- Shared page shell with a max-width content column and consistent gutters.
- Desktop breakpoints at 620px, 860px, 980px, and 1280px.
- Home uses a hero plus preview grid; Simulators uses a tabbed instrument panel and sequencer; Arcade uses a picker and cabinet; Favorites uses a card list; Music uses a Spotify panel and track table.

## Components

- Pixel panels with layered borders, offset shadows, corner LEDs, and optional scanlines.
- Buttons with primary, ghost, and icon variants.
- Instrument tabs with `aria-selected`, `aria-controls`, and roving keyboard focus.
- Guitar strings and chord buttons with pressed/active states.
- Piano keybeds with pointer and keyboard states.
- Drum pads with hit animation and live status.
- Sequencer grid with track labels, step buttons, playhead, and transport controls.
- Favorite cards with CSS pixel art, genre label, and optional video layer.
- Spotify facade with a clear load action and privacy note.
- Arcade cabinet with canvas, overlay, score, best score, and touch controls.

## Motion

- Decorative motion is opt-out through the FX toggle and `prefers-reduced-motion`.
- Reduced motion removes transitions, reveal delays, ticker movement, scan travel, and voxel animation.
- Voxel scenes render one static frame when motion is not allowed.
- Arcade motion pauses when the tab is hidden or the window loses focus.
- Instrument animations are short and state-driven; they do not block input.

## Accessibility

- Semantic landmarks and one main heading per page.
- Visible focus styles on links, buttons, tabs, pads, keys, and steps.
- Status messages use `aria-live` or `role="status"`.
- The instrument tab list supports arrow keys, Home, and End.
- Keyboard shortcuts are ignored in text fields and while an arcade game is active.
- Color is not the only state signal; pressed, selected, and disabled states also change labels or borders.
- The Spotify facade explains that loading sends a request to Spotify.

## Content Rules

- No filler copy, placeholder prose, fabricated metrics, or fake authentication.
- Favorite games and tracks are factual owner-provided entries.
- Genre labels are translated; track titles and artist names are not.
- Attribution for audio, fonts, and vendor libraries appears in the footer and README.
