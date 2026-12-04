# Khan Maksim — Game & Instrument Lab

A static personal website for Khan Maksim, an IT student who describes himself as a beginner game developer. The site combines a playable music-instrument lab, three original browser mini-games, and a compact list of favorite games.

Everything is built from semantic HTML5, Bootstrap 5.3.3 CSS, custom CSS, and vanilla ES modules. Pixel display fonts are self-hosted under the SIL Open Font License. It deploys as static files to InfinityFree and needs no backend or accounts, and it loads no remote audio.

## Visual System

The interface uses an original "pixel forge" arcade-lab theme: deep violet panels, chunky three-pixel borders, lime/pink/cyan accents, animated starfields, scanlines, pixel shards, and an orbiting KM console. Pixelify Sans and VT323 are bundled in `public/assets/fonts/` with their OFL licenses, so the design does not depend on a remote font service.

A slim scroll-progress bar tracks reading position, sections reveal as they enter the viewport, and the header FX button persists an on/off preference in `localStorage` (`personal-site-fx`). Turning FX off stops decorative motion without hiding content. `prefers-reduced-motion: reduce` removes transitions, reveal delays, and decorative animation automatically.

## Architecture

| File | Purpose |
|---|---|
| `public/index.html` | Semantic page sections, readable fallbacks, scroll chrome, FX toggle, and static game-favorite cards |
| `public/assets/css/styles.css` | Original pixel-forge design, instrument controls, arcade cabinet, pixel-panel card art, scroll chrome, and reduced-motion/FX rules |
| `public/assets/js/app.js` | EN/RU/KZ switching, FX preference, scroll progress and reveal, Web Audio sample playback plus synthesis fallback for guitar/piano/drums, instrument tabs, keyboard isolation, favorite-game search/filter/dialog, GitHub panel, clock, optional music |
| `public/assets/js/arcade.js` | Canvas engines for Dino Run, Snake, and Racer, plus score, best-score, pause, restart, and touch-control handling |
| `public/assets/data/content.json` | Owner-provided profile, five favorite titles, socials, and an empty optional music list |
| `public/assets/fonts/` | Self-hosted Pixelify Sans and VT323 woff2 files with SIL OFL 1.1 license texts |
| `public/assets/audio/` | Locally bundled FluidR3 GM guitar/piano samples and public-domain TR-707 drum samples |
| `public/assets/favicon.svg` | Site icon |
| `docs/requirements.md` | Scope, functional/non-functional requirements, privacy boundaries, and acceptance criteria |
| `docs/sitemap.md` | Page hierarchy, navigation, and section behavior |
| `docs/wireframes.md` | Desktop and mobile wireframes |
| `docs/diagrams/sequence.puml` | Editable PlantUML interaction flows |
| `docs/diagrams/component.puml` | Editable PlantUML component and hosting map |

Bootstrap 5.3.3 is loaded as a pinned CSS-only dependency from jsDelivr. All layout, interaction, audio, game code, and display fonts are local and framework-free.

## Music Instrument Lab

The `#instruments` section groups three simulators behind a keyboard-operable tab list. Only the selected instrument is visible, and only that instrument receives its shortcuts. Switching instruments releases sustained piano notes.

### Guitar

The guitar keeps its six-string behavior with two presets. Standard tuning E2–E4 is the base, and the strings are displayed from high E down to low E. Both banks use twenty-four roots laid out in keyboard rows: `q`–`i` is E–G, `a`–`k` is G#–B, and `z`–`,` is C–D#; each row keeps its paired chord group to the right, so the buttons read `qwertyui`, `asdfghjk`, and `zxcvbnm,`. **Acoustic** pairs each major chord with its same-root minor (for example E / Em and F / Fm) and opens on G; **Electric** plays power chords, places the matching upper-octave shape to the right, adds a driven amp tone, and opens on E5.

- Each chord shows its six string frets as a compact row of number cells (`x` = muted, `0` = open).
- Presets: `Acoustic` / `Electric` switch the chord bank and tone.
- Acoustic chords: E through D# as majors paired with same-root minors (12 major + 12 minor chords), voiced with FluidR3 GM steel-string guitar samples, light body resonances, and a presence lift.
- Electric power chords: E5 through D#5 in two octaves (24 power chords), voiced with clean electric-guitar samples through a saturated amp and cabinet filter.
- Samples are decoded once, normalized per pitch, pitch-shifted between the sparse source notes, and run through a shared guitar bus compressor so single notes, strums, and `Strum all` stay at a consistent level. If a sample cannot load, the guitar falls back to the original plucked-string synthesizer.
- Strings: `/` `.` `l` `p` `[` `]` from high E down to low E.
- Hold the left mouse button and sweep across the strings to play each one under the pointer.
- Press `;` to play all sounding strings at once for the active chord.
- Chord selection changes the active shape silently.
- A string control plays that chord's fretted note; open strings (`0`) sound as well.
- Electric power chords mute unused strings, which are dimmed and skipped by clicks, keys, pointer sweeps, `;`, and `Strum all`.
- `Strum all` plays the active chord from low to high.

### Piano

The piano shows two stacked 17-key rows. The upper row covers C4–E5 and the lower row covers C3–E4, so the default overall range is C3–E5. The minus and plus controls shift both rows across C2–E6. Up to 34 keys and simultaneous pointer or touch contacts are supported, so chords sustain until release.

- Upper white keys: `Q W E R T Y U I O P` → C4–E5; upper black keys: `2 3 5 6 7 9 0` → C#4–D#5.
- Lower white keys: `Z X C V B N M , . /` → C3–E4; lower black keys: `S D G H J L ;` → C#3–D#4.
- The rows overlap at C4–E4, so both bindings play the same notes there.
- On narrow screens each key row scrolls sideways; a short hint explains the gesture.
- Notes use FluidR3 GM acoustic-grand-piano samples with nearest-note pitch shifting; the original oscillator voice remains as a fallback.

### Drums

The drum kit has twelve sampled pads: kick, kick 2, snare, closed hat, open hat, low tom, medium tom, high tom, crash 1, crash 2, ride, and sticks on `Z C X O J K A S D P [ I`. Pads flash and report their hit in a live status line.

Three kits change the character: **Studio** (balanced, medium room), **Punch** (tight, compressed, clicky), and **Lo-fi** (dark, saturated, roomy). Each kit feeds public-domain TR-707 one-shots into a shared bus with drive, EQ, glue compression, a generated room impulse, and light stereo placement. If a sample cannot load, the original synthesized drum voices remain as a fallback.

- Presets: `Studio` / `Punch` / `Lo-fi` switch the kit character without changing the pads or keys.
- Keyboard: `z` kick, `c` kick 2, `x` sticks, `o` snare, `j` closed hat, `k` open hat, `a` low tom, `s` medium tom, `d` high tom, `p` crash 1, `[` crash 2, `i` ride.

Instrument audio uses locally bundled, freely licensed samples: FluidR3 GM (CC BY 3.0) for guitar and piano, and the public-domain open-drums TR-707 kit for drums. Files live in `public/assets/audio/`, are decoded with the Web Audio API, and fall back to local synthesis if a sample cannot load. No remote audio, microphone access, or recording permissions are used; attribution appears in the footer.

### Keyboard isolation

Instrument keys are ignored when focus is inside a text field, when another instrument is active, and while a playable arcade game is running. This keeps search, tab navigation, and game controls separate from instrument shortcuts.

## Playable Arcade

The top of `#games` is an original arcade cabinet with three canvas games. Each game has a start overlay, score, best score, pause, and restart controls. Best scores are stored per game in `localStorage` when storage is available. Games pause when the tab becomes hidden or the window loses focus.

### Dino Run

An endless side-scrolling runner. Jump over approaching obstacles while the speed slowly rises.

- Keyboard: `Space`, `↑`, or `W` to jump.
- Touch: the `Jump` button.

### Snake

A 20×20 grid classic. Eat the food token to grow, and avoid the walls and your own tail.

- Keyboard: arrow keys or `WASD`.
- Touch: directional buttons.

### Racer

A three-lane road dodger. Steer left and right to avoid oncoming traffic while the speed increases.

- Keyboard: `←` / `→` or `A` / `D`.
- Touch: left and right steering buttons.

The games use original Canvas 2D drawing, original CSS card art, and no copied sprites, screenshots, or official game assets. Instrument audio is separate; the arcade games do not play sound.

## Favorite Games

Below the arcade, a compact “Games I play” block keeps the five owner-named favorites: Elden Ring, Dark Souls III, Counter-Strike 2, Minecraft, and Terraria. The cards use original CSS pixel-panel visuals and factual genre labels.

Genre buttons and instant search work together in the browser. Selecting a card opens a native `<dialog>` with previous/next navigation. Search terms and filters stay in memory and are not sent to a server.

## Optional Music

The music section and its navigation link stay hidden while the `music` array in `content.json` is empty. To reveal them, add real entries in this format:

```json
{
  "title": "Track, album, or artist",
  "artist": "Artist name"
}
```

## Languages and Content Loading

The interface supports EN, RU, and KZ with complete matching key sets and English fallback for unsupported values. The selected language is stored locally when browser storage is available.

Profile role and bio, favorite games, socials, and optional music are loaded from `public/assets/data/content.json`. Instrument controls, arcade metadata, and static favorite cards remain readable if JavaScript or the JSON request fails. When the JSON request fails, the page keeps its built-in profile copy and five static favorite cards and shows a status message instead of an empty section.

The HTML title and meta description are translated, while the page starts from readable English markup.

## Local Preview

From the project root, run:

```bash
python3 -m http.server 8081 -d public
```

Open [http://localhost:8080/](http://localhost:8080/). Use an HTTP server so the browser can fetch `content.json` and the ES modules.

Useful checks:

```bash
cp public/assets/js/app.js /tmp/app.mjs
cp public/assets/js/arcade.js /tmp/arcade.mjs
node --check /tmp/app.mjs
node --check /tmp/arcade.mjs
python3 -m json.tool public/assets/data/content.json > /dev/null
```

Both JavaScript files are ES modules, so `node --check` needs an `.mjs` copy or a package with `"type": "module"`.

## InfinityFree Deployment

1. Preview the page locally and check the instrument tabs, arcade controls, game filters, and language switcher.
2. Open InfinityFree File Manager and enter `htdocs/`.
3. Upload the **contents** of `public/` into `htdocs/` (do not upload the `public/` folder as a nested directory).
4. Confirm the deployment layout:

   ```text
   htdocs/
   ├── index.html
   └── assets/
       ├── favicon.svg
       ├── css/styles.css
       ├── fonts/
       │   ├── pixelify-sans-cyrillic.woff2
       │   ├── pixelify-sans-latin.woff2
       │   ├── vt323-latin.woff2
       │   ├── OFL-PixelifySans.txt
       │   └── OFL-VT323.txt
       ├── data/content.json
       ├── audio/
       │   ├── drums/
       │   ├── guitar/acoustic/
       │   ├── guitar/electric/
       │   └── piano/
       └── js/
           ├── app.js
           └── arcade.js
   ```

5. Open the hosted page and verify local assets, audio, and games. Bootstrap CSS is requested from jsDelivr; no other remote asset is required.

InfinityFree serves static files only, which matches the project scope. There is no database, server-side code, login, or secret to configure.

## Requirement and Diagram Traceability

| Requirement | Implementation |
|---|---|
| FR-01 — beginner game developer profile | Hero role/bio in `index.html` and localized `profile` values in `content.json` |
| FR-02 — tabbed instrument lab | `#instruments`, tab list/panels, `selectInstrument()`, and `initializeInstrumentTabs()` |
| FR-03 — guitar simulator | Six-string UI with acoustic/electric presets, twelve major + twelve minor acoustic chords, twenty-four power chords, a play-all string key, pointer sweeps, driven amp tone, and original keyboard bindings |
| FR-04 — piano simulator | Two stacked 17-key rows (C3–E5), upper/lower QWERTY layouts, octave shift, sampled polyphonic voices with synth fallback, pointer/keyboard sustain and release |
| FR-05 — drum kit | Twelve pads, three kit presets, public-domain TR-707 samples, room/compression bus, letter-key bindings, and synth fallback |
| FR-06 — keyboard isolation | Active-instrument guards, typing-target checks, dialog/arcade guards, note release on switch/blur |
| FR-07 — Dino Run | Obstacle/jump/speed engine in `arcade.js` with keyboard and touch input |
| FR-08 — Snake | Grid movement, food growth, wall/tail collision, keyboard and touch input |
| FR-09 — Racer | Lane steering, traffic spawning, collision, keyboard and touch input |
| FR-10 — arcade lifecycle and scores | Start/pause/restart, per-game `localStorage` best scores, hidden-tab/window-blur pause |
| FR-11 — favorite games | Five JSON-driven favorites plus genre filters, search, and detail dialog |
| FR-12 — JSON content and static fallback | `loadContent()` validation, static profile/cards, and `data.error` status |
| FR-13 — optional music | Empty `music` array hides the section and nav link; real entries reveal them |
| FR-14/FR-15 — EN/RU/KZ and persistence | Matching dictionaries, `setLanguage()`, English fallback, and stored preference |
| FR-16 — accessible semantic UI | Landmarks, headings, labels, tab semantics, focus styles, `aria-pressed`, `aria-live` statuses |
| FR-17 — no fake auth or invented claims | No login, reviews, fabricated metrics, remote media, or unused features |
| FR-18 — visual effects control | Scroll progress, viewport reveal, pixel shards, and a persistent FX toggle that disables decorative motion without hiding content |
| NFR-01/02 — stack and static layout | Semantic HTML, Bootstrap CSS, vanilla ES modules, and `public/` deployment tree |
| NFR-03/04 — responsive and reduced motion | Mobile-first breakpoints at 375px/620px/860px/980px, `prefers-reduced-motion` rules, and a persistent FX toggle that stops decorative motion without hiding content |
| NFR-05/06 — original, factual assets | CSS/Canvas originals, owner-supplied data, self-hosted OFL fonts, locally hosted CC BY 3.0 / public-domain audio with footer attribution, no external game art, remote audio, or trackers |
| NFR-07/08 — asset size and runtime health | Compressed text, icon, and font assets well under 1 MB each; checked without uncaught exceptions |
| NFR-09 — links and assets | Local paths audited, including self-hosted fonts; Bootstrap is the only remote asset |
| NFR-10 — game loop lifecycle | Frame guards plus `visibilitychange`, `blur`, pause, and `selectGame()` loop cleanup in `arcade.js` |
| NFR-11 — audio licensing | `public/assets/audio/LICENSES.md`, footer credit, and README credits for FluidR3 GM (CC BY 3.0) and open-drums TR-707 (public domain) |
| UML sequence | `docs/diagrams/sequence.puml` covers startup, visual effects, instruments, arcade, favorites, and language |
| UML components | `docs/diagrams/component.puml` maps the actual files to fonts, Web Audio, Canvas, storage, and hosting |

## Asset Credits and Licenses

- **FluidR3 GM** soundfont by Frank Wen, distributed via [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts). Licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Sparse guitar and piano notes were extracted and are pitch-shifted at playback.
- **open-drums** TR-707 sample set from [fluid-music/open-drums](https://github.com/fluid-music/open-drums). Public domain, originally recorded by Francois Dion. Kick, snare, hats, toms, cymbals, ride, and rim shot are mapped to the twelve pads.
- All samples are bundled inside `public/assets/audio/`; the site never hotlinks or streams remote audio. Attribution is also shown in the site footer.
- **Pixelify Sans** font project, Copyright 2021 The Pixelify Sans Project Authors. SIL Open Font License 1.1; the woff2 subsets and `public/assets/fonts/OFL-PixelifySans.txt` are bundled locally.
- **VT323** font project, Copyright 2011 The VT323 Project Authors. SIL Open Font License 1.1; the woff2 subset and `public/assets/fonts/OFL-VT323.txt` are bundled locally.
