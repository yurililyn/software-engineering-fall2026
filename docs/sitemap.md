# Sitemap and Navigation

## Site Hierarchy

```text
/ — Khan Maksim personal website
├── #about
│   ├── name
│   ├── beginner game developer / IT student bio
│   └── link to the playable games
├── #instruments
│   ├── Guitar tab
│   │   ├── six chord-aware strings
│   │   ├── acoustic / electric presets
│   │   ├── twelve major + twelve minor acoustic chords
│   │   ├── twenty-four electric power chords
│   │   └── keyboard bindings
│   ├── Piano tab
│   │   ├── two-row 17-key keybeds
│   │   ├── octave shift C2–E6
│   │   └── keyboard and touch note release
│   └── Drums tab
│       ├── twelve sampled TR-707 pads
│       ├── Studio / Punch / Lo-fi kits
│       └── letter-key bindings
├── #games
│   ├── playable arcade
│   │   ├── Dino Run
│   │   ├── Snake
│   │   └── Racer
│   └── “Games I play” favorites
│       ├── genre filters
│       ├── instant search
│       ├── five favorite-game cards with pixel-panel art
│       └── no-results message
├── #github
│   └── public repository panel
├── #music (conditional; hidden until music entries are supplied)
└── footer
```

## Global UI

- A fixed scroll-progress bar fills as the visitor moves through the page.
- The sticky header contains an FX toggle, accent-color buttons, and the EN/RU/KZ switcher.
- The FX toggle stores its on/off preference in `localStorage`; FX off stops decorative motion without hiding content.
- Section content reveals on entry, and `prefers-reduced-motion: reduce` bypasses those transitions.

## Header Navigation

| Link | Destination | Purpose |
|---|---|---|
| About | `#about` | Jump to the personal intro. |
| Instruments | `#instruments` | Jump to the guitar, piano, and drum lab. |
| Games | `#games` | Jump to the playable arcade and favorite games. |
| GitHub | `#github` | Jump to the public repository panel. |
| Music | `#music` (conditional) | Appears only after real music selections are added to content data. |

EN/RU/KZ buttons are language controls, not page destinations. Accent swatches change the theme color only.

## Section Notes

### About

The header names Khan Maksim. The introduction presents the owner-supplied beginner game developer and IT student role, a short learning-focused bio, and links into the playable parts of the site.

### Music instrument lab

The instrument lab uses a tab list with three panels. Only the selected instrument is visible.

**Guitar** keeps standard tuning E2–E4 as the base for the active chord and displays the strings from high E down to low E. Both presets use twenty-four roots arranged in keyboard rows (`qwertyui`, `asdfghjk`, `zxcvbnm,`), with a paired chord group placed to the right of the first. Each button shows its six frets as a compact number row (`x` muted, `0` open). Notes come from locally bundled FluidR3 GM samples (pitch-shifted between sparse source notes), are normalized per pitch, and mix through a shared guitar bus compressor so single notes and strums stay at an even level; the acoustic voice adds light body resonance and the electric voice runs clean samples through a saturated amp and cabinet filter. If a sample fails to load, the original plucked-string synthesizer is used. The **Acoustic** preset pairs every major chord with its same-root minor — E / Em through D# / D#m — with G selected by default. The **Electric** preset plays the matching power chords — E5 through D#5 in two octaves — adds a driven amp tone, and mutes unused strings. Chord controls only select a chord; string controls play that chord's fretted notes, with open strings sounding in acoustic chords. Hold the left mouse button and sweep over the strings to play each hovered note, or press `;` to play every sounding string at once. Bindings are `/ . l p [ ]` for the six displayed strings.

**Piano** renders two stacked 17-key rows: the upper row covers C4–E5 and the lower row covers C3–E4, with octave shift across C2–E6. It supports polyphonic sampled voices (FluidR3 GM with a synth fallback), keyboard note-on/note-off, pointer and touch input, and sideways-scrolling key rows on narrow screens. Upper white keys `Q W E R T Y U I O P` and black keys `2 3 5 6 7 9 0` play C4–E5; lower white keys `Z X C V B N M , . /` and black keys `S D G H J L ;` play C3–E4. The rows overlap at C4–E4.

**Drums** provides kick, kick 2, snare, closed hat, open hat, low tom, medium tom, high tom, crash 1, crash 2, ride, and sticks on pads and keys `Z C X O J K A S D P [ I`, using public-domain TR-707 samples with a synth fallback. Studio, Punch, and Lo-fi presets reshape the same pads with different room, compression, EQ, saturation, pitch, and decay settings.

Instrument audio is decoded from locally bundled, freely licensed samples with a synthesized fallback; the lab is static HTML and does not depend on `content.json`. Attribution appears in the footer.

### Games

The playable arcade sits above the favorites. Each game uses one reusable canvas stage with a start overlay, score, per-game best score, pause/resume, restart, and touch controls. Games pause when the tab is hidden, the window loses focus, or another game is selected.

**Dino Run** is an endless runner controlled with `Space`, `↑`, `W`, or the Jump button. **Snake** is a grid game controlled with arrow keys, `WASD`, or directional buttons. **Racer** is a lane dodger controlled with `←`/`→`, `A`/`D`, or left/right buttons. All three use original Canvas drawing.

The compact **Games I play** block renders five named favorites from JSON: Elden Ring, Dark Souls III, Counter-Strike 2, Minecraft, and Terraria. Cards use original CSS pixel-panel art and factual genre labels. Genre buttons and instant search work together in the browser, and a card opens a detail dialog with previous/next navigation.

### GitHub

The GitHub panel links to the owner's public profile and can load public repository metadata on request. It is not required for the instrument lab, arcade, or favorites.

### Music

Music is optional. Its default data list is empty, so the section and navigation item are hidden rather than showing generic or placeholder content. Add actual music selections before making it visible.

## Navigation Behavior

- All active navigation destinations are in-page anchors.
- Navigation wraps naturally on narrow screens; it is not hidden behind a menu.
- The language switcher updates interface and profile copy and stores the selected language locally when possible.
- Search, filters, and game input do not leave the page or send user input to a service.
- Guitar, piano, and drum shortcuts only work for the active instrument.
- Instrument shortcuts are ignored while focus is inside a text field, while the game dialog is open, and while an arcade game is running.
- Arcade keyboard controls only act while a game is running; the page is not scrolled by game keys.
- Game best scores and the language preference are the only values stored in the browser.
