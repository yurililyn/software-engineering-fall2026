# Sitemap

## Pages

| File | Navigation label | Purpose | Primary sections |
|---|---|---|---|
| `index.html` | Home | Profile, instrument preview, arcade preview, favorites preview, GitHub link | Hero, instrument lab preview, arcade preview, favorites preview, GitHub panel |
| `simulators.html` | Simulators | Playable instrument lab and drum sequencer | Guitar, piano, drums, sequencer |
| `games.html` | Arcade | Three original canvas games | Dino Run, Snake, Racer, controls, scores |
| `favorite-games.html` | Favorites | Plain list of five favorite games | Intro, favorite cards, note |
| `favorite-music.html` | Music | Fifteen-track list and Spotify facade | Spotify player, track list, preview note |
| `404.html` | — | Generated not-found page | Error message, return links |

## Navigation Order

1. Home → `index.html`
2. Simulators → `simulators.html`
3. Arcade → `games.html`
4. Favorites → `favorite-games.html`
5. Music → `favorite-music.html`

The current page receives `aria-current="page"`. The 404 page has no active navigation item.

## Page Relationships

```mermaid
flowchart TD
  Home[Home] --> Simulators[Simulators]
  Home --> Arcade[Arcade]
  Home --> Favorites[Favorite games]
  Home --> Music[Favorite music]
  Simulators --> Arcade
  Arcade --> Favorites
  Favorites --> Music
  Missing[Missing path] --> NotFound[404]
```

## Section Anchors

- Home: profile, instrument preview, arcade preview, favorites preview, GitHub panel.
- Simulators: `#guitar`, `#piano`, `#drums`, `#sequencer`.
- Arcade: game cabinet, game picker, keyboard and touch controls, score panels.
- Favorite games: `#favorites`.
- Favorite music: `#playlist`, `#tracks`.

## Error Handling

Unknown paths are served `404.html` through `ErrorDocument 404 /404.html`. The page is marked `noindex` and offers links back to Home and the main sections.
