# Bundled Audio Licenses

All audio in this directory is stored locally and may be redistributed under the
licenses below. The site never hotlinks or streams remote audio.

## FluidR3 GM soundfont

- Files: `guitar/acoustic/*.mp3`, `guitar/distortion/*.mp3`, `piano/*.mp3`
- Author: Frank Wen
- Source: <https://github.com/gleitz/midi-js-soundfonts>
- License: Creative Commons Attribution 3.0 Unported (CC BY 3.0)
- License text: <https://creativecommons.org/licenses/by/3.0/>
- Changes: sparse note samples were extracted from the published MP3 soundfont
  bundles (acoustic steel guitar, distortion electric guitar, and acoustic grand
  piano); distortion samples were trimmed and gently low-passed for smooth playback.

## Karoryfer Electric Guitar via tonejs-instruments

- Files: `guitar/electric/*.mp3`
- Original recordings: Karoryfer Samples (<https://www.karoryfer.com/karoryfer-samples>)
- Curated sample pack: Nicolaus Brosowsky — <https://github.com/nbrosowsky/tonejs-instruments>
- License: Creative Commons Attribution 3.0 Unported (CC BY 3.0)
- License text: <https://creativecommons.org/licenses/by/3.0/>
- Changes: 16 notes across E2–C6 (3-semitone spacing) were trimmed of leading
  silence, faded smoothly at the tail, and re-encoded to 128 kbps MP3 for fast
  static delivery.

## Tonejs/audio Acoustic Kit + DrumGizmo DRSKit + open-drums TR-707 cymbals

- Files: `drums/*.wav`
- Acoustic kit (`kick.wav`, `closed-hat.wav`, `low-tom.wav`, `medium-tom.wav`, `high-tom.wav`): Tone.js Audio repository (<https://github.com/Tonejs/audio>), CC BY 3.0 / MIT.
- Real studio acoustic snare & stick rim click (`snare.wav`, `sticks.wav`): DrumGizmo DRSKit (<https://github.com/sfzinstruments/DrumGizmo.DRSKit>), CC BY 3.0.
- Cymbals (`open-hat.wav`, `crash-1.wav`, `ride.wav`): `open-drums` TR-707 by Francois Dion (<https://github.com/fluid-music/open-drums>), public domain.
- Changes: converted to 44.1 kHz 16-bit WAV and renamed by pad role; `kick-2` shares `kick.wav`, and `crash-1.wav` is reused for the second crash pad with a slight playback-rate change.

## Site owner local background music

- Files: `bgm/sunlit-clearing-ambiance.mp3`, `bgm/silly-cat.mp3`
- Supplied locally by the site owner for the optional site background music widget.

Attribution is also shown in the site footer and in the project `README.md`.
