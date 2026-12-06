# Sitemap

## Pages

| File | Navigation label | Purpose | Primary sections |
|---|---|---|---|
| `index.html` | Home | Profile, personal statement, studio stations, detailed 8-bit voxel desk | Statement, 5 station links, 3D desk scene |
| `simulators.html` | Simulators | Playable instrument stage with floating 3D notes and sequencer drawer | Guitar, piano, drums, drum sequencer |
| `favorite-games.html` | Favorite Games | Full-width 5-column cover art showcase with hover gameplay preview | Five game covers, compact selected-game bar |
| `favorite-music.html` | Music | Pixel cassette wall, 3D boombox, and optional Spotify playback | 15 pixel cassettes, now playing panel, Spotify dock |
| `pets.html` | My Pets | Interactive pixel cat & dog playground and pet photo galleries | Draggable/pettable pixel cat & dog, My Pets / Cats & Dogs photo frames |
| `photography.html` | Photography | Animated pixel landscape view framing personal photography | Animated pixel sky/mountain/lake canvas, sky mood switcher, photo frames |
| `404.html` | — | Generated not-found page | Error panel, 3D missing-cartridge cabinet, return links |

## Navigation Order

1. Home → `index.html`
2. Simulators → `simulators.html`
3. Favorite Games → `favorite-games.html`
4. Music → `favorite-music.html`
5. My Pets → `pets.html`
6. Photography → `photography.html`

The current page receives `aria-current="page"`. The 404 page has no active navigation item.

## Page Relationships

```mermaid
flowchart TD
  Home[Home] --> Simulators[Simulators]
  Home --> Favorites[Favorite Games]
  Home --> Music[Favorite Music]
  Home --> Pets[My Pets]
  Home --> Photography[Photography]
  Missing[Missing path] --> NotFound[404]
```

## Section Anchors

- Home: direct page links via the five-room station list.
- Simulators: `#sequencer` modal drawer.
- Favorite Games: selection state via `data-favorite-*`.
- Favorite Music: playback state via cassette data attributes.
- My Pets: gallery tabs (`mine` / `friends`) and lightbox modal.
- Photography: sky mood switcher (`sunset` / `night` / `dawn`) and lightbox modal.

## Error Handling

Unknown paths are served `404.html` through `ErrorDocument 404 /404.html`. The page is marked `noindex` and offers links back to Home and Instrument Simulators.
