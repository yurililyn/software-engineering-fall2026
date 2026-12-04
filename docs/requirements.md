# Personal Website Requirements

## Product Summary

A static personal website for Khan Maksim, an IT student and beginner game developer. The site has two interactive pillars:

1. A tabbed music-instrument lab with guitar, piano, and drum simulators.
2. An original arcade with three playable canvas games: Dino Run, Snake, and Racer.

A compact “Games I play” block lists five owner-named favorites, and an optional music section appears only when real selections are added. The design keeps the static-site structure and an original pixel-arcade lab style without copied game artwork or fabricated personal claims.

Instrument audio uses locally bundled, freely licensed samples decoded with the Web Audio API: FluidR3 GM (CC BY 3.0) for guitar and piano, and public-domain open-drums TR-707 one-shots for drums. Original synthesis remains as a fallback when a sample cannot load. The arcade uses original Canvas 2D drawing. Pixel display fonts are self-hosted under the SIL Open Font License. No remote audio, copied sprites, screenshots, microphone/recording permissions, accounts, or backend services are used.

## Functional Requirements

| ID | Requirement | Verification |
|---|---|---|
| FR-01 | Present the owner as a beginner game developer and IT student, with a short learning-focused bio. | Compare visible EN/RU/KZ copy with the supplied profile and `content.json`. |
| FR-02 | Group guitar, piano, and drums in one instrument lab with keyboard-operable tabs; only the active simulator is visible. | Switch tabs by mouse and arrow keys; confirm one panel is visible and focus/selection states update. |
| FR-03 | Provide a playable guitar with six strings, acoustic and electric presets, twelve major + twelve minor acoustic chords, twenty-four power chords, a play-all key, pointer sweeps, and visible keyboard bindings. | Switch presets; confirm strings display high E to low E, acoustic chord selection is silent and all six strings sound, electric power chords mute unused strings, holding the left mouse button while sweeping plays each hovered string, `;` plays every sounding string at once, `Strum all` plays only sounding strings, the electric tone is driven, and `/ . l p [ ]` / `q w e r t y u i a s d f g h j k z x c v b n m ,` work in both presets. |
| FR-04 | Provide a two-row piano: upper C4–E5 and lower C3–E4, with QWERTY layouts, octave shift, polyphonic notes, pointer/touch input, and keyboard note release. | Play multiple notes on both rows, release keys, confirm the upper and lower bindings, shift the range, and confirm each key row scrolls on narrow screens. |
| FR-05 | Provide a twelve-pad sampled drum kit with three kit presets and keyboard bindings. | Trigger kick, kick 2, snare, closed hat, open hat, low tom, medium tom, high tom, crash 1, crash 2, ride, and sticks by pad and key; switch Studio, Punch, and Lo-fi; confirm pad feedback, status text, audibly different kit character, and the footer attribution. |
| FR-06 | Keep instrument shortcuts isolated by active instrument and from typing, dialogs, and running arcade games. | Type in game search, open the game dialog, switch instruments, and run a game while pressing instrument keys; no hidden instrument should sound. |
| FR-07 | Provide a fully playable Dino Run game with jumping, obstacles, scoring, and game over. | Start, jump with Space/↑/W and touch, reach game over, restart, and confirm the score updates. |
| FR-08 | Provide a fully playable Snake game with grid movement, food, growth, and collision. | Steer with arrows/WASD and touch, eat food, hit a wall or tail, restart, and confirm the score updates. |
| FR-09 | Provide a fully playable Racer game with lane steering and traffic avoidance. | Steer with ←/→ or A/D and touch, collide with traffic, restart, and confirm the score updates. |
| FR-10 | Give every arcade game start, pause/resume, restart, score, best score, and touch controls; pause when hidden. | Test controls with mouse, keyboard, and touch; reload to confirm best scores persist; switch tabs/windows and confirm pausing. |
| FR-11 | Show the five stated favorites with genre filters, instant search, and detail access. | Verify Elden Ring, Dark Souls III, Counter-Strike 2, Minecraft, and Terraria; test filters, combined search, no-match state, and dialog navigation. |
| FR-12 | Load profile, favorite games, socials, and optional music from `public/assets/data/content.json`; keep instrument and arcade metadata in static HTML/JS. | Inspect the JSON request, rendered content, and static arcade/instrument markup. |
| FR-13 | Retain readable static profile and favorite-game content if JavaScript or JSON is unavailable. | Disable JavaScript and separately block the JSON request; confirm content remains visible and an error status is shown for JSON failure. |
| FR-14 | Support EN/RU/KZ interface and profile translations with English fallback. | Switch languages, verify matching keys, page language, placeholders, instrument labels, arcade copy, and invalid stored preference fallback. |
| FR-15 | Persist language choice locally when browser storage is available. | Change language, reload, and confirm the preference; block storage and confirm the site remains usable. |
| FR-16 | Use semantic navigation, headings, labels, tab semantics, keyboard-operable controls, and live status messages. | Keyboard-only navigation and accessibility-tree check; verify tab roles, `aria-pressed`, focus styles, and `aria-live` statuses. |
| FR-17 | Include no authentication, fake profile editing, contact form, invented reviews, fabricated metrics, or unprovided music. | Inspect DOM, source, storage, and network activity. |
| FR-18 | Provide scroll progress, viewport reveal, and a persistent FX toggle that stops decorative motion without hiding content. | Scroll the page, toggle FX on and off, reload, and confirm the preference and readable content in both states. |

## Non-Functional Requirements

| ID | Requirement | Verification |
|---|---|---|
| NFR-01 | Use semantic HTML5, the existing Bootstrap CSS dependency, custom CSS, and vanilla ES6 modules. | Inspect `public/` imports and assets. |
| NFR-02 | Keep every deployable file under `public/`; keep requirements, wireframes, and diagrams under `docs/`. | Review project tree and deployment package. |
| NFR-03 | Use mobile-first responsive layouts that work at 375px and 1280px without page-level horizontal overflow. | Check both viewport sizes, including the scrollable piano keybed, instrument tabs, arcade controls, and favorite cards. |
| NFR-04 | Respect `prefers-reduced-motion: reduce` and let the FX toggle disable decorative animation while keeping all content visible. | Emulate reduced motion, toggle FX off, and inspect computed styles, reveal states, and page behavior. |
| NFR-05 | Use original CSS/Canvas pixel visuals, self-hosted OFL fonts, and locally bundled, redistributable audio (CC BY 3.0 or public domain) rather than copied game art, sprites, screenshots, or unlicensed recordings. | Review game/instrument visuals, font/audio licenses, footer/README attribution, and network requests. |
| NFR-06 | Avoid invented personal details, fake metrics, placeholder prose, secrets, trackers, and unnecessary remote dependencies. | Review JSON, markup, browser storage, and network requests. |
| NFR-07 | Keep HTML, CSS, JS, JSON, icon, and font assets comfortably under 1 MB each for static hosting. | Check asset sizes. |
| NFR-08 | Avoid uncaught runtime errors and keep useful fallbacks when dynamic content, storage, or Web Audio is unavailable. | Browser console review with normal, failed-JSON, blocked-storage, and missing-AudioContext cases. |
| NFR-09 | All local links and asset references must resolve in the `public/` root on local preview and InfinityFree. | Static path audit and HTTP checks. |
| NFR-10 | Pause active game loops when the game is switched, paused, or the page/window loses visibility; keep controls responsive. | Switch games while running, hide the tab, blur the window, and verify scores stop changing. |
| NFR-11 | Bundle only audio that permits redistribution and display its attribution in the footer and README. | Confirm FluidR3 GM (CC BY 3.0) and open-drums TR-707 (public domain) credits, and confirm no remote audio requests. |

## Privacy and Scope Boundaries

- The site is public and static. It has no user accounts, login, registration, private profile, backend, or protected data.
- Language preference, FX preference, and per-game best scores are the only browser-persisted values.
- Search terms, selected genre, instrument notes, and live game state stay in memory and are not submitted to a server.
- Instrument samples are bundled locally with attribution; the site requests no microphone access, records nothing, and streams no third-party audio.
- Arcade scores are local `localStorage` values with no leaderboard or identity.
- No analytics, tracking pixels, remote audio/video embeds, or personal-data forms are included.
- Favorite-game cards use original CSS pixel-panel art. Games and instruments use original Canvas/Web Audio code, not official assets.
- The owner-named favorites are shown as preferences, without invented reviews, platform claims, playtime, or ownership claims.
- Favorite music remains absent until real selections are supplied.

## Acceptance Criteria

- The site presents the owner as a beginner game developer and IT student, with no fabricated experience or metrics.
- Guitar, piano, and drums live in one tabbed lab with locally bundled CC BY 3.0 / public-domain samples and synth fallbacks; only the active instrument is visible and only its bindings fire.
- The guitar has acoustic and electric presets with high-to-low string display, a paired major/minor acoustic bank, and a two-octave power-chord bank: silent chord selection, fretted note playback, pointer string sweeps, a `;` key that plays every sounding string at once, open strings in acoustic chords, muted strings in power chords, driven electric tone, and working `Strum all`.
- Piano supports two stacked 17-key rows over C3–E5, octave shift, polyphonic sustain/release, keyboard input, pointer/touch input, and mobile keybed scrolling.
- Drums trigger all twelve sampled voices from pads and `Z C X O J K A S D P [ I`, with Studio, Punch, and Lo-fi kit presets; attribution is shown in the footer.
- Dino Run, Snake, and Racer are genuinely playable, with start/pause/restart, score, best score, keyboard controls, and touch controls.
- Game loops pause on hidden tabs/windows and when switching games.
- All five supplied favorite games remain searchable/filterable in a compact secondary block.
- No unprovided music picks or personal claims are shown.
- EN/RU/KZ translations have complete matching keys and a reliable English fallback.
- Static content remains readable without JavaScript and when the JSON fetch fails.
- Layout works at 375px and 1280px; reduced-motion preferences are honored, and the persistent FX toggle disables decorative motion without hiding content.
- Pixelify Sans and VT323 load locally from `public/assets/fonts/` under the SIL OFL, with license texts bundled alongside them.
- `README.md`, sitemap, wireframes, and both PlantUML diagrams describe the same implementation.
