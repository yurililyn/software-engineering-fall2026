# Wireframes

The wireframes describe the two required viewport sizes. The layout is mobile-first; the desktop view adds columns and larger media but keeps the same content order.

## Desktop — 1280px

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ KHAN MAKSIM        Home  Simulators  Arcade  Favorites  Music   EN RU KZ  FX │
├──────────────────────────────────────────────────────────────────────────────┤
│ HOME                                                                         │
│ ┌───────────────────────────────────────┐  ┌─────────────────────────────┐  │
│ │ eyebrow / role                        │  │ voxel scene                 │  │
│ │ H1: name                              │  │                             │  │
│ │ bio                                   │  │                             │  │
│ │ [Play arcade] [Explore instruments]   │  └─────────────────────────────┘  │
│ └───────────────────────────────────────┘                                   │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │
│ │ instrument  │ │ arcade      │ │ favorites   │ │ GitHub      │            │
│ │ preview     │ │ preview     │ │ preview     │ │ panel       │            │
│ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘            │
├──────────────────────────────────────────────────────────────────────────────┤
│ SIMULATORS                                                                   │
│ [Guitar] [Piano] [Drums] [Sequencer]                                         │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ active instrument controls, strings/keys/pads, status                    │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ sequencer: transport, tempo, volume, 8 tracks × 16 steps                 │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────────────────────┤
│ ARCADE                                                                       │
│ ┌──────────────┐  ┌───────────────────────────────────────────────────────┐  │
│ │ game picker  │  │ canvas cabinet, score, best, pause, restart           │  │
│ │ Dino/Snake/  │  │                                                       │  │
│ │ Racer        │  │                                                       │  │
│ └──────────────┘  └───────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────┤
│ FAVORITES                                                                    │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐  │
│ │ game 01    │ │ game 02    │ │ game 03    │ │ game 04    │ │ game 05    │  │
│ │ pixel art  │ │ pixel art  │ │ pixel art  │ │ pixel art  │ │ pixel art  │  │
│ │ title/genre│ │ title/genre│ │ title/genre│ │ title/genre│ │ title/genre│  │
│ └────────────┘ └────────────┘ └────────────┘ └────────────┘ └────────────┘  │
├──────────────────────────────────────────────────────────────────────────────┤
│ MUSIC                                                                        │
│ ┌───────────────────────────────────────┐  ┌─────────────────────────────┐  │
│ │ Spotify facade + load button          │  │ track list 01–15            │  │
│ │ privacy note                          │  │ # / track / artist / time   │  │
│ └───────────────────────────────────────┘  └─────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────┤
│ footer: local time · GitHub · back to top · attribution                      │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile — 375px

```text
┌─────────────────────────────┐
│ KHAN MAKSIM          [menu] │
├─────────────────────────────┤
│ HOME                        │
│ role                        │
│ H1: name                    │
│ bio                         │
│ [Play arcade]               │
│ [Explore instruments]       │
│ ┌─────────────────────────┐ │
│ │ voxel scene / fallback  │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ instrument preview      │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ arcade preview          │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ favorites preview       │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ GitHub panel            │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ SIMULATORS                  │
│ [Guitar][Piano][Drums][Seq] │
│ ┌─────────────────────────┐ │
│ │ active instrument       │ │
│ │ controls and status     │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ sequencer               │ │
│ │ horizontal step grid    │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ ARCADE                      │
│ [Dino] [Snake] [Racer]      │
│ ┌─────────────────────────┐ │
│ │ canvas cabinet          │ │
│ │ score / best            │ │
│ │ [pause] [restart]       │ │
│ └─────────────────────────┘ │
│ [touch controls]            │
├─────────────────────────────┤
│ FAVORITES                   │
│ ┌─────────────────────────┐ │
│ │ game 01 pixel art       │ │
│ │ title / genre           │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ game 02 pixel art       │ │
│ └─────────────────────────┘ │
│ … games 03–05 …             │
├─────────────────────────────┤
│ MUSIC                       │
│ ┌─────────────────────────┐ │
│ │ Spotify facade          │ │
│ │ [Load Spotify player]   │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ tracks 01–15            │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ footer                      │
└─────────────────────────────┘
```

## 404

Both viewports use a centered panel with the error code, a short explanation, and links to Home, Arcade, and Music.

## Interaction Notes

- The primary navigation collapses behind a keyboard-operable menu button on narrow screens.
- Instrument panels use a tab list; only the active panel is visible.
- The sequencer scrolls horizontally on mobile rather than shrinking steps below a usable target size.
- Favorite cards stack in one column on mobile and use up to five columns on wide screens.
- Motion is removed when the visitor disables FX or requests reduced motion.
