import { initializeBgPlayer } from "./bg-player.js";
import { initializePageTransition } from "./page-transition.js";
import { initializePixelField } from "./pixel-field.js";
import { pageTranslations } from "./page-copy.js";
import { initializeSfx } from "./sfx.js";
import { initializeTextFx } from "./text-fx.js";
import { translations } from "./translations.js";

for (const [language, entries] of Object.entries(pageTranslations)) {
  if (translations[language]) Object.assign(translations[language], entries);
}

const supportedLanguages = Object.keys(translations);
const state = {
  language: "en",
  profile: null,
};

let audioContext;
let instrumentCompressor;
let activeChordButton = null;
let guitarPreset = "acoustic";
let guitarDistortion = false;
let guitarBindings = new Map();
let guitarDragActive = false;
const pluckBufferCache = new Map();
let guitarBus = null;
const activeGuitarVoices = [];
let noiseBufferCache = null;
let activeInstrument = "overview";
let pianoBaseOctave = 4;
let pianoMode = "chords";
let pianoStatusMidi = null;
let pianoStatusKey = "";
const pianoChordHeld = new Map();
const pianoChordPointerHeld = new Map();
const pianoChordMap = new Map([
  ["q", { name: "E", semitones: [-8, -4, -1, 4] }],
  ["w", { name: "F", semitones: [-7, -3, 0, 5] }],
  ["e", { name: "F#", semitones: [-6, -2, 1, 6] }],
  ["r", { name: "G", semitones: [-5, -1, 2, 7] }],
  ["t", { name: "Em", semitones: [-8, -5, -1, 4] }],
  ["y", { name: "Fm", semitones: [-7, -4, 0, 5] }],
  ["u", { name: "F#m", semitones: [-6, -3, 1, 6] }],
  ["i", { name: "Gm", semitones: [-5, -2, 2, 7] }],
  ["a", { name: "G#", semitones: [-4, 0, 3, 8] }],
  ["s", { name: "A", semitones: [-3, 1, 4, 9] }],
  ["d", { name: "A#", semitones: [-2, 2, 5, 10] }],
  ["f", { name: "B", semitones: [-1, 3, 6, 11] }],
  ["g", { name: "G#m", semitones: [-4, -1, 3, 8] }],
  ["h", { name: "Am", semitones: [-3, 0, 4, 9] }],
  ["j", { name: "A#m", semitones: [-2, 1, 5, 10] }],
  ["k", { name: "Bm", semitones: [-1, 2, 6, 11] }],
  ["z", { name: "C", semitones: [0, 4, 7, 12] }],
  ["x", { name: "C#", semitones: [1, 5, 8, 13] }],
  ["c", { name: "D", semitones: [2, 6, 9, 14] }],
  ["v", { name: "D#", semitones: [3, 7, 10, 15] }],
  ["b", { name: "Cm", semitones: [0, 3, 7, 12] }],
  ["n", { name: "C#m", semitones: [1, 4, 8, 13] }],
  ["m", { name: "Dm", semitones: [2, 5, 9, 14] }],
  [",", { name: "D#m", semitones: [3, 6, 10, 15] }],
]);
let drumStatusPad = null;
let drumPreset = "studio";
let drumBus = null;
const saturationCurveCache = new Map();
const guitarSampleNotes = [40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84];
const guitarElectricSampleNotes = [40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84];
const pianoSampleNotes = [36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88];
const drumSampleMap = {
  kick: { file: "kick", gain: 0.95 },
  "kick-2": { file: "kick-2", gain: 0.88 },
  snare: { files: ["snare", "snare-alt"], gain: 0.72 },
  "closed-hat": { file: "closed-hat", gain: 0.34, pan: 0.16 },
  "open-hat": { file: "open-hat", gain: 0.36, pan: 0.16 },
  "low-tom": { file: "low-tom", gain: 0.68, pan: -0.22 },
  "medium-tom": { file: "medium-tom", gain: 0.66, pan: 0.05 },
  "high-tom": { file: "high-tom", gain: 0.64, pan: 0.24 },
  "crash-1": { file: "crash-1", gain: 0.55, pan: -0.18 },
  "crash-2": { file: "crash-1", gain: 0.55, pan: 0.18, rate: 0.94 },
  ride: { file: "ride", gain: 0.42, pan: 0.26 },
  sticks: { file: "sticks", gain: 0.6, pan: -0.08 },
};
const sampleRootUrl = new URL("../audio/", import.meta.url);
const sampleDataCache = new Map();
const sampleBufferCache = new Map();
const sampleFetchPromises = new Map();
const sampleDecodePromises = new Map();
const sampleFailures = new Set();
let samplePreloadStarted = false;
const pianoVoices = new Map();
const pianoKeyboardHeld = new Set();
const pianoPointerHeld = new Map();
const pianoWhiteSemitones = [0, 2, 4, 5, 7, 9, 11];
const pianoKeybeds = [
  {
    selector: "#piano-keys-upper",
    keys: [
      ["q", 0], ["2", 1], ["w", 2], ["3", 3], ["e", 4], ["r", 5], ["5", 6],
      ["t", 7], ["6", 8], ["y", 9], ["7", 10], ["u", 11], ["i", 12],
      ["9", 13], ["o", 14], ["0", 15], ["p", 16],
    ],
  },
  {
    selector: "#piano-keys-lower",
    keys: [
      ["z", -12], ["s", -11], ["x", -10], ["d", -9], ["c", -8], ["v", -7],
      ["g", -6], ["b", -5], ["h", -4], ["n", -3], ["j", -2], ["m", -1],
      [",", 0], ["l", 1], [".", 2], [";", 3], ["/", 4],
    ],
  },
];
const pianoKeyBindings = new Map(pianoKeybeds.flatMap((bed) => bed.keys));
const pianoLowestSemitone = Math.min(...pianoKeyBindings.values());
const pianoHighestSemitone = Math.max(...pianoKeyBindings.values());
const guitarTuningMidi = [40, 45, 50, 55, 59, 64];
const guitarNoteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

function text(key) {
  return translations[state.language]?.[key] ?? translations.en[key] ?? key;
}

window.siteText = text;

function emitInstrument(instrument, action, detail = {}) {
  window.dispatchEvent(new CustomEvent("studio:instrument", {
    detail: { instrument, action, ...detail },
  }));
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function effectsEnabled() {
  return document.documentElement.dataset.fx !== "off" && !prefersReducedMotion();
}

function applyFx(enabled, persist = true) {
  const on = Boolean(enabled);
  if (on) delete document.documentElement.dataset.fx;
  else document.documentElement.dataset.fx = "off";
  document.querySelectorAll("[data-fx-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(on));
  });
  if (persist) {
    try {
      localStorage.setItem("personal-site-fx", on ? "on" : "off");
    } catch {
      // The choice still applies for the current visit.
    }
  }
  window.dispatchEvent(new CustomEvent("site:fx", { detail: { enabled: on } }));
}

function initializeFx() {
  let savedFx = "on";
  try {
    savedFx = localStorage.getItem("personal-site-fx") ?? "on";
  } catch {
    savedFx = "on";
  }
  applyFx(savedFx !== "off", false);
}

function translateStaticContent() {
  document.documentElement.lang = state.language === "kz" ? "kk" : state.language;
  const page = document.body.dataset.page ?? "home";
  const pageTitle = text(`page.${page}.title`);
  document.title = pageTitle === `page.${page}.title` ? text("document.title") : pageTitle;
  const description = document.querySelector('meta[name="description"]');
  if (description) {
    const pageDescription = text(`page.${page}.description`);
    description.content = pageDescription === `page.${page}.description`
      ? text("meta.description")
      : pageDescription;
  }

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = text(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = text(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", text(element.dataset.i18nAriaLabel));
  });
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === state.language));
  });
  translateGuitarLabels();
  translateInstrumentLabels();
}

function translateGuitarLabels() {
  updateStringRows();
  updateGuitarKeysHint();
  document.querySelectorAll(".chord-button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === activeChordButton));
    if (button.dataset.chord && button.dataset.key) {
      button.setAttribute("aria-label", `${text("guitar.selectChord")} ${button.dataset.chord} · ${button.dataset.key}`);
    }
  });
  if (activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ${activeChordButton.dataset.key}`);
  }
}

function setLanguage(language) {
  state.language = supportedLanguages.includes(language) ? language : "en";
  try {
    localStorage.setItem("personal-site-language", state.language);
  } catch {
    // Continue with the selected language when storage is disabled.
  }
  translateStaticContent();
  renderProfile();
  window.dispatchEvent(new CustomEvent("site:language", { detail: { language: state.language } }));
}

function initializeLanguage() {
  let savedLanguage = "en";
  try {
    savedLanguage = localStorage.getItem("personal-site-language") ?? "en";
  } catch {
    savedLanguage = "en";
  }
  setLanguage(savedLanguage);
}

function renderProfile() {
  const profile = state.profile;
  if (!profile) return;
  const role = document.querySelector("#profile-role");
  const bio = document.querySelector("#profile-bio");
  if (role) role.textContent = profile.role[state.language] ?? profile.role.en;
  if (bio) bio.textContent = profile.bio[state.language] ?? profile.bio.en;
}

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) {
    try {
      audioContext = new AudioContextClass();
    } catch {
      return null;
    }
  }
  return audioContext;
}

function getInstrumentOutput(context) {
  if (!instrumentCompressor || instrumentCompressor.context !== context) {
    instrumentCompressor = context.createDynamicsCompressor();
    instrumentCompressor.threshold.value = -18;
    instrumentCompressor.knee.value = 18;
    instrumentCompressor.ratio.value = 6;
    instrumentCompressor.attack.value = 0.004;
    instrumentCompressor.release.value = 0.25;
    instrumentCompressor.connect(context.destination);
  }
  return instrumentCompressor;
}

function instrumentSampleUrl(folder, name) {
  return new URL(`${folder}/${name}`, sampleRootUrl).href;
}

function nearestSampleNote(notes, midi) {
  return notes.reduce((best, note) => (Math.abs(note - midi) < Math.abs(best - midi) ? note : best), notes[0]);
}

function fetchSampleData(url) {
  const cached = sampleDataCache.get(url);
  if (cached) return Promise.resolve(cached);
  if (sampleFailures.has(url)) return Promise.resolve(null);
  const pending = sampleFetchPromises.get(url);
  if (pending) return pending;
  const promise = fetch(url, { cache: "force-cache" })
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.arrayBuffer();
    })
    .then((data) => {
      sampleDataCache.set(url, data);
      return data;
    })
    .catch(() => {
      sampleFailures.add(url);
      return null;
    })
    .finally(() => sampleFetchPromises.delete(url));
  sampleFetchPromises.set(url, promise);
  return promise;
}

function normalizeSample(buffer, peak) {
  let maximum = 0;
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let index = 0; index < data.length; index += 1) maximum = Math.max(maximum, Math.abs(data[index]));
  }
  if (maximum < 0.00001) return;
  const scale = peak / maximum;
  if (Math.abs(scale - 1) < 0.02) return;
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let index = 0; index < data.length; index += 1) data[index] *= scale;
  }
}

async function getSampleBuffer(context, url) {
  if (sampleFailures.has(url)) return null;
  const key = `${context.sampleRate}:${url}`;
  const cached = sampleBufferCache.get(key);
  if (cached) return cached;
  const pending = sampleDecodePromises.get(key);
  if (pending) return pending;
  const promise = (async () => {
    const data = sampleDataCache.get(url) ?? (await fetchSampleData(url));
    if (!data) return null;
    let buffer;
    try {
      buffer = await context.decodeAudioData(data.slice(0));
    } catch {
      sampleFailures.add(url);
      return null;
    }
    if (!url.includes("/drums/")) normalizeSample(buffer, 0.85);
    sampleBufferCache.set(key, buffer);
    return buffer;
  })().finally(() => sampleDecodePromises.delete(key));
  sampleDecodePromises.set(key, promise);
  return promise;
}

function preloadSampleData() {
  if (samplePreloadStarted) return;
  samplePreloadStarted = true;
  const urls = [];
  guitarSampleNotes.forEach((note) => {
    urls.push(instrumentSampleUrl("guitar/acoustic", `${note}.mp3`));
    urls.push(instrumentSampleUrl("guitar/distortion", `${note}.mp3`));
  });
  guitarElectricSampleNotes.forEach((note) => {
    urls.push(instrumentSampleUrl("guitar/electric", `${note}.mp3`));
  });
  pianoSampleNotes.forEach((note) => urls.push(instrumentSampleUrl("piano", `${note}.mp3`)));
  Object.values(drumSampleMap).forEach((config) => {
    (config.files ?? [config.file]).forEach((file) => urls.push(instrumentSampleUrl("drums", `${file}.wav`)));
  });
  urls.forEach((url) => {
    fetchSampleData(url);
  });
}

function scheduleSamplePreload() {
  if (!document.querySelector("[data-instrument]")) return;
  const start = () => preloadSampleData();
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(start, { timeout: 2000 });
  else window.setTimeout(start, 900);
}

function getPluckBuffer(context, frequency) {
  const cacheKey = `${context.sampleRate}:${frequency.toFixed(3)}`;
  const cached = pluckBufferCache.get(cacheKey);
  if (cached) return cached;

  const duration = Math.min(3.6, Math.max(2.2, (440 / frequency) * 1.35));
  const length = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  const period = Math.max(2, Math.round(context.sampleRate / frequency));
  const delayLine = new Float32Array(period);
  const damping = 0.9986 - Math.min(0.005, frequency / 110000);

  let pick = 0;
  for (let index = 0; index < period; index += 1) {
    const noise = Math.random() * 2 - 1;
    pick = pick * 0.24 + noise * 0.76;
    delayLine[index] = pick;
  }

  const clickLength = Math.min(period, Math.max(6, Math.round(context.sampleRate * 0.0012)));
  for (let index = 0; index < clickLength; index += 1) {
    delayLine[index] += (Math.random() * 2 - 1) * 0.55 * (1 - index / clickLength);
  }

  let reader = 0;
  let peak = 0;
  for (let index = 0; index < length; index += 1) {
    const next = (reader + 1) % period;
    const sample = delayLine[reader];
    data[index] = sample;
    peak = Math.max(peak, Math.abs(sample));
    delayLine[reader] = (sample * 0.62 + delayLine[next] * 0.38) * damping;
    reader = next;
  }

  const scale = peak > 0.0001 ? 0.82 / peak : 1;
  for (let index = 0; index < length; index += 1) data[index] *= scale;

  const fadeLength = Math.min(length, Math.round(context.sampleRate * 0.05));
  for (let index = 0; index < fadeLength; index += 1) {
    data[length - 1 - index] *= index / fadeLength;
  }

  pluckBufferCache.set(cacheKey, buffer);
  return buffer;
}

function registerGuitarVoice(context, gain, stopFn, start, end) {
  const now = context.currentTime;
  for (let i = activeGuitarVoices.length - 1; i >= 0; i -= 1) {
    if (activeGuitarVoices[i].end <= now) activeGuitarVoices.splice(i, 1);
  }
  const maxVoices = guitarPreset === "electric" && guitarDistortion ? 8 : 10;
  while (activeGuitarVoices.length >= maxVoices) {
    const oldest = activeGuitarVoices.shift();
    if (!oldest) break;
    try {
      const cutAt = Math.max(now, oldest.start);
      if (typeof oldest.gain.gain.cancelAndHoldAtTime === "function") {
        oldest.gain.gain.cancelAndHoldAtTime(cutAt);
      } else {
        oldest.gain.gain.cancelScheduledValues(cutAt);
      }
      oldest.gain.gain.setValueAtTime(Math.max(0.0001, oldest.gain.gain.value), cutAt);
      oldest.gain.gain.exponentialRampToValueAtTime(0.0001, cutAt + 0.018);
      oldest.stopFn(cutAt + 0.022);
    } catch {
      // Voice already stopped.
    }
  }
  activeGuitarVoices.push({ gain, stopFn, start, end });
}

function getGuitarBus(context) {
  if (guitarBus && guitarBus.context === context) return guitarBus;
  const input = context.createGain();
  const highpass = context.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.value = 55;
  highpass.Q.value = 0.6;
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 22;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.22;
  const master = context.createGain();
  master.gain.value = 0.9;
  input.connect(highpass).connect(compressor).connect(master).connect(getInstrumentOutput(context));

  // Shared acoustic tone chain (zero per-note filter allocation)
  const acousticInput = context.createGain();
  const body = context.createBiquadFilter();
  body.type = "peaking";
  body.frequency.value = 112;
  body.Q.value = 1.05;
  body.gain.value = 1.3;
  const warmth = context.createBiquadFilter();
  warmth.type = "peaking";
  warmth.frequency.value = 225;
  warmth.Q.value = 1.3;
  warmth.gain.value = 0.7;
  const acPresence = context.createBiquadFilter();
  acPresence.type = "peaking";
  acPresence.frequency.value = 3100;
  acPresence.Q.value = 1.1;
  acPresence.gain.value = 1.5;
  const air = context.createBiquadFilter();
  air.type = "lowpass";
  air.frequency.value = 11200;
  air.Q.value = 0.5;
  acousticInput.connect(body).connect(warmth).connect(acPresence).connect(air).connect(input);

  // Shared dry clean electric chain tuned for real recorded Karoryfer electric guitar samples
  const electricCleanInput = context.createGain();
  const elHp = context.createBiquadFilter();
  elHp.type = "highpass";
  elHp.frequency.value = 78;
  elHp.Q.value = 0.65;
  const elWarm = context.createBiquadFilter();
  elWarm.type = "peaking";
  elWarm.frequency.value = 210;
  elWarm.Q.value = 0.85;
  elWarm.gain.value = 1.6;
  const elSparkle = context.createBiquadFilter();
  elSparkle.type = "peaking";
  elSparkle.frequency.value = 2700;
  elSparkle.Q.value = 0.9;
  elSparkle.gain.value = 1.4;
  const elCab = context.createBiquadFilter();
  elCab.type = "lowpass";
  elCab.frequency.value = 6400;
  elCab.Q.value = 0.6;
  const elTrim = context.createGain();
  elTrim.gain.value = 0.62;
  electricCleanInput
    .connect(elHp)
    .connect(elWarm)
    .connect(elSparkle)
    .connect(elCab)
    .connect(elTrim)
    .connect(input);

  // Shared balanced cabinet chain for real FluidR3 GM distortion guitar samples (warm, clean, controlled level)
  const electricDistInput = context.createGain();
  const distHp = context.createBiquadFilter();
  distHp.type = "highpass";
  distHp.frequency.value = 95;
  distHp.Q.value = 0.7;
  const cabLow = context.createBiquadFilter();
  cabLow.type = "peaking";
  cabLow.frequency.value = 165;
  cabLow.Q.value = 0.9;
  cabLow.gain.value = 2.0;
  const distMidPush = context.createBiquadFilter();
  distMidPush.type = "peaking";
  distMidPush.frequency.value = 1150;
  distMidPush.Q.value = 0.95;
  distMidPush.gain.value = 1.6;
  const distShaper = context.createWaveShaper();
  distShaper.curve = getSaturationCurve(context, 1.4);
  distShaper.oversample = "2x";
  const cabFizzCut = context.createBiquadFilter();
  cabFizzCut.type = "lowpass";
  cabFizzCut.frequency.value = 4300;
  cabFizzCut.Q.value = 0.68;
  const distTrim = context.createGain();
  distTrim.gain.value = 0.46;
  electricDistInput
    .connect(distHp)
    .connect(cabLow)
    .connect(distMidPush)
    .connect(distShaper)
    .connect(cabFizzCut)
    .connect(distTrim)
    .connect(input);

  guitarBus = {
    context,
    input,
    highpass,
    compressor,
    master,
    acousticInput,
    electricCleanInput,
    electricDistInput,
  };
  return guitarBus;
}

function getGuitarTargetInput(bus, preset, distorted) {
  if (preset !== "electric") return bus.acousticInput;
  return distorted ? bus.electricDistInput : bus.electricCleanInput;
}

function playAcousticNote(context, bus, frequency, start, volume) {
  const source = context.createBufferSource();
  source.buffer = getPluckBuffer(context, frequency);
  const duration = Math.min(source.buffer.duration, 1.35);
  const end = start + duration;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(volume * 0.5, start + duration * 0.42);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  source.connect(gain).connect(bus.acousticInput);
  source.start(start);
  source.stop(end + 0.02);
  registerGuitarVoice(context, gain, (t) => source.stop(t), start, end + 0.02);
}

function playElectricNote(context, bus, frequency, start, volume, distorted) {
  const duration = distorted ? 1.25 : 1.35;
  const end = start + duration;
  const gain = context.createGain();
  const peak = distorted ? volume * 0.65 : volume * 0.72;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(peak * (distorted ? 0.56 : 0.44), start + duration * 0.42);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  gain.connect(getGuitarTargetInput(bus, "electric", distorted));

  const voices = [
    { type: "triangle", detune: -3, gain: 0.56 },
    { type: "sawtooth", detune: 3, gain: 0.24 },
  ];
  const oscs = voices.map((v) => {
    const oscillator = context.createOscillator();
    oscillator.type = v.type;
    oscillator.frequency.value = frequency;
    oscillator.detune.value = v.detune;
    const level = context.createGain();
    level.gain.value = v.gain;
    oscillator.connect(level).connect(gain);
    oscillator.start(start);
    oscillator.stop(end + 0.03);
    return oscillator;
  });
  registerGuitarVoice(context, gain, (t) => oscs.forEach((o) => o.stop(t)), start, end + 0.03);
}

function getGuitarSampleConfig(preset, distorted) {
  if (preset !== "electric") {
    return { folder: "guitar/acoustic", notes: guitarSampleNotes };
  }
  if (distorted) {
    return { folder: "guitar/distortion", notes: guitarSampleNotes };
  }
  return { folder: "guitar/electric", notes: guitarElectricSampleNotes };
}

function playGuitarSample(context, bus, buffer, rate, start, volume, preset, distorted) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;

  const sustainLimit = preset === "electric" ? (distorted ? 1.55 : 1.75) : 1.5;
  const audible = Math.min(buffer.duration / rate, sustainLimit);
  const end = start + audible;
  const peak = preset === "electric" ? (distorted ? volume * 0.72 : volume * 0.8) : volume;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(
    peak * (preset === "electric" ? (distorted ? 0.52 : 0.46) : 0.55),
    start + audible * 0.5,
  );
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  source.connect(gain).connect(getGuitarTargetInput(bus, preset, distorted));
  source.start(start);
  source.stop(end + 0.02);
  source.addEventListener("ended", () => {
    try {
      source.disconnect();
      gain.disconnect();
    } catch {
      // Already cleaned up.
    }
  }, { once: true });
  registerGuitarVoice(context, gain, (t) => source.stop(t), start, end + 0.02);
}

async function playPluck(frequency, delay = 0, volume = 0.42, startTime = null) {
  const context = getAudioContext();
  if (!context || !Number.isFinite(frequency)) {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      setGuitarStatus(text("guitar.audioError"));
      return;
    }
  }
  if (context.state !== "running") {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }

  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const distorted = guitarPreset === "electric" && guitarDistortion;
  const sampleConfig = getGuitarSampleConfig(guitarPreset, distorted);
  const sampleNote = nearestSampleNote(sampleConfig.notes, midi);
  const buffer = await getSampleBuffer(context, instrumentSampleUrl(sampleConfig.folder, `${sampleNote}.mp3`));

  const start = Number.isFinite(startTime)
    ? Math.max(startTime, context.currentTime + 0.004)
    : context.currentTime + Math.max(0, delay);
  const bus = getGuitarBus(context);
  if (buffer) {
    playGuitarSample(context, bus, buffer, 2 ** ((midi - sampleNote) / 12), start, volume, guitarPreset, distorted);
  } else if (guitarPreset === "electric") {
    playElectricNote(context, bus, frequency, start, volume, distorted);
  } else {
    playAcousticNote(context, bus, frequency, start, volume);
  }
}

function flashString(button, delay = 0) {
  if (!button) return;
  const pulse = () => {
    button.classList.remove("is-plucked");
    void button.offsetWidth;
    button.classList.add("is-plucked");
    window.setTimeout(() => button.classList.remove("is-plucked"), 380);
  };
  if (delay > 0) window.setTimeout(pulse, delay);
  else pulse();
}

function setGuitarStatus(value) {
  const status = document.querySelector("#guitar-status");
  if (status) status.textContent = value;
}


function setPianoStatus(midi = pianoStatusMidi, keyLabel = pianoStatusKey) {
  const status = document.querySelector("#piano-status");
  if (!status) return;
  if (midi === null || midi === undefined) {
    status.textContent = text("piano.ready");
    return;
  }
  const key = keyLabel?.toUpperCase() ?? "";
  status.textContent = `${midiToNoteName(midi)}${key ? ` · ${key}` : ""}`;
}

function setDrumsStatus(pad = drumStatusPad) {
  const status = document.querySelector("#drums-status");
  if (!status) return;
  if (!pad) {
    status.textContent = text("drums.ready");
    return;
  }
  const label = pad.querySelector("strong")?.textContent ?? "";
  status.textContent = `${text("drums.hit")} ${label} · ${pad.dataset.key}`;
}

function getPianoMidi(semitone) {
  return (pianoBaseOctave + 1) * 12 + semitone;
}

function updatePianoRange() {
  const range = document.querySelector("#piano-range");
  const down = document.querySelector('[data-piano-octave="-1"]');
  const up = document.querySelector('[data-piano-octave="1"]');
  if (range) {
    const low = midiToNoteName(getPianoMidi(pianoLowestSemitone));
    const high = midiToNoteName(getPianoMidi(pianoHighestSemitone));
    range.textContent = `${low} – ${high}`;
  }
  if (down) down.disabled = pianoBaseOctave <= 3;
  if (up) up.disabled = pianoBaseOctave >= 5;
}

function isWhitePianoSemitone(semitone) {
  return pianoWhiteSemitones.includes(((semitone % 12) + 12) % 12);
}

function createPianoKey(midi, keyLabel, className) {
  const key = document.createElement("button");
  key.type = "button";
  key.className = `piano-key ${className}`;
  key.dataset.midi = String(midi);
  key.dataset.key = keyLabel;
  key.setAttribute("aria-label", `${text("piano.playNote")} ${midiToNoteName(midi)} · ${keyLabel.toUpperCase()}`);
  const note = document.createElement("span");
  note.className = "piano-key-note";
  note.textContent = midiToNoteName(midi);
  key.append(note);
  const keycap = document.createElement("kbd");
  keycap.textContent = keyLabel.toUpperCase();
  key.append(keycap);
  return key;
}

function renderPianoKeybed(keybed) {
  const container = document.querySelector(keybed.selector);
  if (!container) return;
  container.replaceChildren();
  const whites = keybed.keys.filter(([, semitone]) => isWhitePianoSemitone(semitone));
  const blacks = keybed.keys.filter(([, semitone]) => !isWhitePianoSemitone(semitone));
  const whiteIndexBySemitone = new Map(whites.map(([, semitone], index) => [semitone, index]));
  const fragment = document.createDocumentFragment();

  whites.forEach(([keyLabel, semitone]) => {
    fragment.append(createPianoKey(getPianoMidi(semitone), keyLabel, "piano-white"));
  });

  blacks.forEach(([keyLabel, semitone]) => {
    const whiteIndex = whiteIndexBySemitone.get(semitone - 1);
    if (whiteIndex === undefined) return;
    const key = createPianoKey(getPianoMidi(semitone), keyLabel, "piano-black");
    key.style.left = `${((whiteIndex + 1) / whites.length) * 100}%`;
    fragment.append(key);
  });

  container.append(fragment);
}

function renderPianoKeys() {
  pianoKeybeds.forEach(renderPianoKeybed);
  const fallback = document.querySelector("[data-instrument-fallback]");
  if (fallback) fallback.hidden = true;
  updatePianoRange();
  setPianoStatus();
}

function isPianoMidiHeld(midi) {
  for (const key of pianoKeyboardHeld) {
    const semitone = pianoKeyBindings.get(key);
    if (semitone !== undefined && getPianoMidi(semitone) === midi) return true;
  }
  for (const value of pianoPointerHeld.values()) {
    if (value.midi === midi) return true;
  }
  return false;
}

function setPianoKeyPressed(keyLabel, pressed) {
  if (!keyLabel) return;
  document.querySelectorAll(".piano-key").forEach((key) => {
    if (key.dataset.key === keyLabel) key.classList.toggle("is-pressed", pressed);
  });
}

async function startPianoVoice(context, midi, startTime = null, volumeScale = 1) {
  const sampleNote = nearestSampleNote(pianoSampleNotes, midi);
  const buffer = await getSampleBuffer(context, instrumentSampleUrl("piano", `${sampleNote}.mp3`));
  if (!buffer) return startPianoSynthVoice(context, midi, startTime, volumeScale);
  return startPianoSampleVoice(context, buffer, 2 ** ((midi - sampleNote) / 12), startTime, volumeScale);
}

function startPianoSampleVoice(context, buffer, rate, startTime = null, volumeScale = 1) {
  const now = Number.isFinite(startTime) ? Math.max(startTime, context.currentTime + 0.004) : context.currentTime + 0.004;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const tone = context.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 15000;
  tone.Q.value = 0.4;
  const gain = context.createGain();
  const peak = Math.max(0.01, 0.3 * volumeScale);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.005);
  source.connect(tone).connect(gain).connect(getInstrumentOutput(context));
  const audible = buffer.duration / rate;
  source.start(now);
  source.stop(now + audible + 0.02);
  let released = false;

  return {
    release(delay = 0) {
      if (released) return;
      released = true;
      const releaseAt = Math.max(now + 0.03, context.currentTime + Math.max(0, delay));
      if (typeof gain.gain.cancelAndHoldAtTime === "function") gain.gain.cancelAndHoldAtTime(releaseAt);
      else gain.gain.cancelScheduledValues(releaseAt);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), releaseAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + 0.18);
      try {
        source.stop(releaseAt + 0.2);
      } catch {
        // The sample may already have finished.
      }
      window.setTimeout(() => {
        tone.disconnect();
        gain.disconnect();
      }, 420);
    },
  };
}

function startPianoSynthVoice(context, midi, startTime = null, volumeScale = 1) {
  const now = Number.isFinite(startTime) ? Math.max(startTime, context.currentTime + 0.004) : context.currentTime;
  const frequency = midiToFrequency(midi);
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = Math.min(6500, Math.max(1200, frequency * 6));
  filter.Q.value = 0.45;

  const gain = context.createGain();
  const peak = Math.max(0.01, 0.24 * volumeScale);
  const sustain = Math.max(0.005, 0.075 * volumeScale);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.007);
  gain.gain.exponentialRampToValueAtTime(sustain, now + 0.24);

  const partials = [
    { ratio: 1, type: "triangle", level: 0.6, detune: 0 },
    { ratio: 2, type: "sine", level: 0.2, detune: 4 },
    { ratio: 3, type: "sine", level: 0.08, detune: -5 },
  ];
  const oscillators = partials.map((partial) => {
    const oscillator = context.createOscillator();
    const partialGain = context.createGain();
    oscillator.type = partial.type;
    oscillator.frequency.value = frequency * partial.ratio;
    oscillator.detune.value = partial.detune;
    partialGain.gain.value = partial.level;
    oscillator.connect(partialGain).connect(filter);
    oscillator.start(now);
    return oscillator;
  });

  filter.connect(gain).connect(getInstrumentOutput(context));
  let released = false;

  return {
    release(delay = 0) {
      if (released) return;
      released = true;
      const releaseAt = context.currentTime + Math.max(0, delay);
      if (typeof gain.gain.cancelAndHoldAtTime === "function") gain.gain.cancelAndHoldAtTime(releaseAt);
      else gain.gain.cancelScheduledValues(releaseAt);
      gain.gain.setValueAtTime(0.06, releaseAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + 0.22);
      oscillators.forEach((oscillator) => {
        try {
          oscillator.stop(releaseAt + 0.24);
        } catch {
          // The oscillator may already have been stopped.
        }
      });
      window.setTimeout(() => {
        filter.disconnect();
        gain.disconnect();
      }, 500);
    },
  };
}

async function pressPianoMidi(midi, keyLabel, button) {
  pianoStatusMidi = midi;
  pianoStatusKey = keyLabel;
  setPianoStatus(midi, keyLabel);
  setPianoKeyPressed(keyLabel, true);
  const context = getAudioContext();
  if (!context) {
    setPianoStatus(null);
    const status = document.querySelector("#piano-status");
    if (status) status.textContent = text("piano.audioError");
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      const status = document.querySelector("#piano-status");
      if (status) status.textContent = text("piano.audioError");
      return;
    }
  }
  if (context.state !== "running" || activeInstrument !== "piano" || !isPianoMidiHeld(midi)) return;

  pianoVoices.get(midi)?.release(0.01);
  const voice = await startPianoVoice(context, midi);
  if (context.state !== "running" || activeInstrument !== "piano" || !isPianoMidiHeld(midi)) {
    voice.release(0);
    return;
  }
  pianoVoices.get(midi)?.release(0.01);
  pianoVoices.set(midi, voice);
  const semitone = midi - (pianoBaseOctave + 1) * 12;
  emitInstrument("piano", "press", { note: midiToNoteName(midi), midi, semitone });
  if (button) button.classList.add("is-pressed");
}

function releasePianoMidi(midi, keyLabel) {
  setPianoKeyPressed(keyLabel, false);
  if (isPianoMidiHeld(midi)) return;
  const semitone = midi - (pianoBaseOctave + 1) * 12;
  emitInstrument("piano", "release", { midi, semitone });
  const voice = pianoVoices.get(midi);
  if (voice) {
    voice.release();
    pianoVoices.delete(midi);
  }
}

function setPianoMidiVisual(midi, pressed) {
  document.querySelectorAll(`.piano-key[data-midi="${midi}"]`).forEach((el) => {
    el.classList.toggle("is-pressed", pressed);
  });
}

function findPianoChordButton(key) {
  return [...document.querySelectorAll(".piano-chord-btn")].find((el) => el.dataset.key?.toLowerCase() === key) ?? null;
}

function isMidiHeldByPianoChord(midi) {
  for (const entry of pianoChordHeld.values()) {
    if (entry.midis.some((item) => item.midi === midi)) return true;
  }
  return false;
}

async function pressPianoChord(key, button = null) {
  const chord = pianoChordMap.get(key);
  if (!chord) return;
  const btn = button ?? findPianoChordButton(key);
  if (btn) btn.classList.add("is-pressed");
  const status = document.querySelector("#piano-status");
  if (status) status.textContent = `${chord.name} · ${key.toUpperCase()}`;

  const context = getAudioContext();
  if (!context) {
    if (status) status.textContent = text("piano.audioError");
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      if (status) status.textContent = text("piano.audioError");
      return;
    }
  }
  if (context.state !== "running") return;

  releasePianoChord(key, true);
  const startBase = context.currentTime + 0.008;
  const entry = { voices: [], midis: [], timers: [], releaseTimer: null, pressedAt: performance.now(), button: btn };
  pianoChordHeld.set(key, entry);

  chord.semitones.forEach((semi, idx) => {
    const midi = getPianoMidi(semi);
    const delaySec = idx * 0.016;
    const noteStart = startBase + delaySec;
    entry.midis.push({ midi, semi });
    const visTimer = window.setTimeout(() => {
      if (pianoChordHeld.get(key) !== entry) return;
      setPianoMidiVisual(midi, true);
      emitInstrument("piano", "press", { note: midiToNoteName(midi), midi, semitone: semi });
    }, Math.round(delaySec * 1000));
    entry.timers.push(visTimer);

    startPianoVoice(context, midi, noteStart, 0.78).then((voice) => {
      if (!voice) return;
      if (pianoChordHeld.get(key) !== entry) {
        voice.release(0);
        return;
      }
      entry.voices.push(voice);
    });
  });
}

function finalizePianoChordRelease(key, entry) {
  if (pianoChordHeld.get(key) === entry) pianoChordHeld.delete(key);
  if (entry.releaseTimer) {
    window.clearTimeout(entry.releaseTimer);
    entry.releaseTimer = null;
  }
  if (entry.button) entry.button.classList.remove("is-pressed");
  entry.timers.forEach((id) => window.clearTimeout(id));
  entry.voices.forEach((voice) => voice.release());
  entry.midis.forEach(({ midi, semi }) => {
    if (!isMidiHeldByPianoChord(midi) && !isPianoMidiHeld(midi)) {
      setPianoMidiVisual(midi, false);
      emitInstrument("piano", "release", { midi, semitone: semi });
    }
  });
}

function releasePianoChord(key, immediate = false) {
  const entry = pianoChordHeld.get(key);
  const btn = entry?.button ?? findPianoChordButton(key);
  if (!entry) {
    if (btn) btn.classList.remove("is-pressed");
    return;
  }
  if (entry.releaseTimer) {
    window.clearTimeout(entry.releaseTimer);
    entry.releaseTimer = null;
  }
  const minBloomMs = 340;
  const remaining = immediate ? 0 : Math.max(0, minBloomMs - (performance.now() - entry.pressedAt));
  if (remaining > 16) {
    entry.releaseTimer = window.setTimeout(() => finalizePianoChordRelease(key, entry), remaining);
    return;
  }
  finalizePianoChordRelease(key, entry);
}

function stopAllPianoNotes() {
  pianoKeyboardHeld.clear();
  pianoPointerHeld.clear();
  pianoChordPointerHeld.clear();
  for (const key of [...pianoChordHeld.keys()]) releasePianoChord(key, true);
  pianoVoices.forEach((voice) => voice.release());
  pianoVoices.clear();
  emitInstrument("piano", "releaseAll");
  document.querySelectorAll(".piano-key.is-pressed, .piano-chord-btn.is-pressed").forEach((key) => key.classList.remove("is-pressed"));
  pianoStatusMidi = null;
  pianoStatusKey = "";
  setPianoStatus();
}

function getNoiseBuffer(context) {
  if (noiseBufferCache && noiseBufferCache.sampleRate === context.sampleRate) return noiseBufferCache;
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

const drumPresets = {
  studio: {
    lowpass: 14200,
    highpass: 28,
    drive: 1.24,
    master: 0.9,
    decay: 1.24,
    hatDecay: 1.38,
    pitch: 1,
    compressor: { threshold: -18, knee: 16, ratio: 3, attack: 0.005, release: 0.24 },
  },
  punch: {
    lowpass: 15500,
    highpass: 34,
    drive: 1.68,
    master: 0.92,
    decay: 1.06,
    hatDecay: 1.3,
    pitch: 1.03,
    compressor: { threshold: -21, knee: 12, ratio: 4.2, attack: 0.003, release: 0.18 },
  },
  lofi: {
    lowpass: 6200,
    highpass: 56,
    drive: 1.9,
    master: 0.85,
    decay: 1.36,
    hatDecay: 1.45,
    pitch: 0.95,
    compressor: { threshold: -16, knee: 20, ratio: 2.4, attack: 0.01, release: 0.3 },
  },
};

function getSaturationCurve(context, drive) {
  const cacheKey = `${context.sampleRate}:${drive}`;
  const cached = saturationCurveCache.get(cacheKey);
  if (cached) return cached;
  const samples = 1024;
  const curve = new Float32Array(samples);
  const normalizer = Math.tanh(drive);
  for (let index = 0; index < samples; index += 1) {
    const x = (index * 2) / (samples - 1) - 1;
    curve[index] = Math.tanh(x * drive) / normalizer;
  }
  saturationCurveCache.set(cacheKey, curve);
  return curve;
}

function applyDrumBusPreset() {
  if (!drumBus) return;
  const kit = drumPresets[drumPreset] ?? drumPresets.studio;
  const compressor = drumBus.compressor;
  drumBus.highpass.frequency.value = kit.highpass;
  drumBus.lowpass.frequency.value = kit.lowpass;
  drumBus.master.gain.value = kit.master;
  drumBus.shaper.curve = getSaturationCurve(drumBus.context, kit.drive);
  compressor.threshold.value = kit.compressor.threshold;
  compressor.knee.value = kit.compressor.knee;
  compressor.ratio.value = kit.compressor.ratio;
  compressor.attack.value = kit.compressor.attack;
  compressor.release.value = kit.compressor.release;
}

function getDrumBus(context) {
  if (drumBus && drumBus.context === context) return drumBus;
  const input = context.createGain();
  const highpass = context.createBiquadFilter();
  highpass.type = "highpass";
  highpass.Q.value = 0.6;
  const lowpass = context.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.Q.value = 0.6;
  const shaper = context.createWaveShaper();
  shaper.oversample = "none";
  const compressor = context.createDynamicsCompressor();
  const master = context.createGain();
  input.connect(highpass).connect(lowpass).connect(shaper).connect(compressor).connect(master).connect(getInstrumentOutput(context));
  drumBus = { context, input, highpass, lowpass, shaper, compressor, master, panners: new Map() };
  applyDrumBusPreset();
  return drumBus;
}

function connectDrumOutput(context, node, pan = 0) {
  const bus = getDrumBus(context);
  if (pan && typeof context.createStereoPanner === "function") {
    const clamped = Math.max(-1, Math.min(1, pan));
    const key = clamped.toFixed(2);
    let panner = bus.panners.get(key);
    if (!panner) {
      panner = context.createStereoPanner();
      panner.pan.value = clamped;
      panner.connect(bus.input);
      bus.panners.set(key, panner);
    }
    node.connect(panner);
    return;
  }
  node.connect(bus.input);
}

function scheduleSoftFade(gainParam, start, peak, duration, attack = 0.004) {
  const safePeak = Math.max(0.0002, peak);
  const safeDuration = Math.max(0.03, duration);
  const atkEnd = start + Math.min(attack, safeDuration * 0.2);
  const midPoint = start + safeDuration * 0.46;
  const softTail = start + safeDuration * 0.82;
  const end = start + safeDuration;
  gainParam.setValueAtTime(0.0001, start);
  gainParam.exponentialRampToValueAtTime(safePeak, atkEnd);
  gainParam.exponentialRampToValueAtTime(Math.max(0.00015, safePeak * 0.42), midPoint);
  gainParam.exponentialRampToValueAtTime(Math.max(0.0001, safePeak * 0.09), softTail);
  gainParam.exponentialRampToValueAtTime(0.0001, end);
  gainParam.linearRampToValueAtTime(0, end + 0.015);
  return end + 0.02;
}

function playNoiseBurst(context, { duration, volume, type, frequency, q = 0.8, delay = 0, pan = 0, startTime = null }) {
  const start = Number.isFinite(startTime) ? startTime + delay : context.currentTime + delay;
  const source = context.createBufferSource();
  source.buffer = getNoiseBuffer(context);
  source.loop = duration > 0.9;
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const gain = context.createGain();
  const stopAt = scheduleSoftFade(gain.gain, start, volume, duration, 0.005);
  source.connect(filter).connect(gain);
  connectDrumOutput(context, gain, pan);
  source.start(start);
  source.stop(stopAt);
  source.addEventListener("ended", () => {
    try {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    } catch {
      // Cleaned up.
    }
  }, { once: true });
}

function playToneSweep(context, { from, to, duration, volume, type = "sine", delay = 0, attack = 0.006, pan = 0, startTime = null }) {
  const start = Number.isFinite(startTime) ? startTime + delay : context.currentTime + delay;
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + duration * 0.85);
  const gain = context.createGain();
  const stopAt = scheduleSoftFade(gain.gain, start, volume, duration, attack);
  oscillator.connect(gain);
  connectDrumOutput(context, gain, pan);
  oscillator.start(start);
  oscillator.stop(stopAt);
  oscillator.addEventListener("ended", () => {
    try {
      oscillator.disconnect();
      gain.disconnect();
    } catch {
      // Cleaned up.
    }
  }, { once: true });
}

function playMetallic(context, { base, duration, volume, highpass = 6000, delay = 0, pan = 0, startTime = null }) {
  const start = Number.isFinite(startTime) ? startTime + delay : context.currentTime + delay;
  const filter = context.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = highpass;
  filter.Q.value = 0.65;
  const gain = context.createGain();
  const stopAt = scheduleSoftFade(gain.gain, start, volume, duration, 0.006);
  const mix = context.createGain();
  mix.gain.value = 0.16;
  const ratios = [1, 1.3423, 1.6532, 2.094];
  ratios.forEach((ratio, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = index % 2 === 0 ? "square" : "triangle";
    oscillator.frequency.value = base * ratio;
    oscillator.connect(mix);
    oscillator.start(start);
    oscillator.stop(stopAt);
    if (index === 0) {
      oscillator.addEventListener("ended", () => {
        try {
          mix.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {
          // Cleaned up.
        }
      }, { once: true });
    }
  });
  mix.connect(filter).connect(gain);
  connectDrumOutput(context, gain, pan);
}

function playDrumSustainTail(context, drum, start, kit, volumeScale = 1) {
  const d = kit.decay;
  const p = kit.pitch;
  const v = (amount) => Math.max(0.0002, amount * volumeScale);
  switch (drum) {
    case "kick":
      playToneSweep(context, { from: 74 * p, to: 36 * p, duration: 0.54 * d, volume: v(0.25), delay: 0.012, attack: 0.018, startTime: start });
      break;
    case "kick-2":
      playToneSweep(context, { from: 90 * p, to: 42 * p, duration: 0.45 * d, volume: v(0.22), delay: 0.01, attack: 0.016, startTime: start });
      break;
    case "ride":
      playMetallic(context, { base: 465 * p, duration: 1.48 * d, volume: v(0.105), highpass: 5600, delay: 0.018, pan: 0.26, startTime: start });
      playNoiseBurst(context, { duration: 1.18 * d, volume: v(0.05), type: "bandpass", frequency: 7600, q: 1.0, delay: 0.018, pan: 0.26, startTime: start });
      break;
    case "crash-1":
      playMetallic(context, { base: 300 * p, duration: 1.95 * d, volume: v(0.12), highpass: 4100, delay: 0.02, pan: -0.18, startTime: start });
      playNoiseBurst(context, { duration: 1.7 * d, volume: v(0.08), type: "highpass", frequency: 3900, delay: 0.02, pan: -0.18, startTime: start });
      break;
    case "crash-2":
      playMetallic(context, { base: 268 * p, duration: 2.15 * d, volume: v(0.115), highpass: 4400, delay: 0.02, pan: 0.18, startTime: start });
      playNoiseBurst(context, { duration: 1.85 * d, volume: v(0.075), type: "highpass", frequency: 4200, delay: 0.02, pan: 0.18, startTime: start });
      break;
    case "snare":
      playNoiseBurst(context, { duration: 0.34 * d, volume: v(0.07), type: "bandpass", frequency: 1950, q: 0.72, delay: 0.014, startTime: start });
      break;
    case "low-tom":
      playToneSweep(context, { from: 104 * p, to: 58 * p, duration: 0.52 * d, volume: v(0.15), delay: 0.012, pan: -0.22, startTime: start });
      break;
    case "medium-tom":
      playToneSweep(context, { from: 146 * p, to: 82 * p, duration: 0.44 * d, volume: v(0.135), delay: 0.012, pan: 0.05, startTime: start });
      break;
    case "high-tom":
      playToneSweep(context, { from: 196 * p, to: 110 * p, duration: 0.38 * d, volume: v(0.125), delay: 0.012, pan: 0.24, startTime: start });
      break;
    default:
      break;
  }
}

function playDrumSample(context, buffer, drum, startTime = null, volumeScale = 1) {
  const config = drumSampleMap[drum] ?? {};
  const kit = drumPresets[drumPreset] ?? drumPresets.studio;
  const isHat = drum === "closed-hat" || drum === "open-hat";
  const hatStretch = drum === "closed-hat" ? 0.84 : drum === "open-hat" ? 0.88 : 1;
  const rate = (config.rate ?? 1) * kit.pitch * hatStretch;
  const duration = Math.max(0.05, buffer.duration / rate);
  const start = Number.isFinite(startTime) ? startTime : context.currentTime + 0.004;
  const velocity = 0.94 + Math.random() * 0.06;
  const level = Math.max(0.0002, (config.gain ?? 0.7) * velocity * volumeScale);

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const gain = context.createGain();
  // Smooth soft fade-out across the tail of every sampled drum hit (longer natural ring for hi-hats)
  const fadeStart = start + duration * (isHat ? 0.74 : 0.42);
  const fadeMid = start + duration * (isHat ? 0.91 : 0.78);
  const end = start + duration;
  gain.gain.setValueAtTime(level, start);
  gain.gain.setValueAtTime(level, fadeStart);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.00015, level * (isHat ? 0.36 : 0.28)), fadeMid);
  gain.gain.exponentialRampToValueAtTime(0.0001, end + (isHat ? 0.035 : 0));
  gain.gain.linearRampToValueAtTime(0, end + (isHat ? 0.055 : 0.015));
  source.connect(gain);
  connectDrumOutput(context, gain, config.pan ?? 0);
  source.start(start);
  source.stop(end + (isHat ? 0.06 : 0.02));
  source.addEventListener("ended", () => {
    try {
      source.disconnect();
      gain.disconnect();
    } catch {
      // Cleaned up.
    }
  }, { once: true });
  if (drum === "crash-1" || drum === "crash-2" || drum === "ride") {
    playDrumSustainTail(context, drum, start, kit, volumeScale * 0.55);
  }
}

async function triggerDrumVoice(context, drum, startTime = null, volumeScale = 1) {
  const config = drumSampleMap[drum];
  if (config) {
    const file = config.files ? config.files[Math.floor(Math.random() * config.files.length)] : config.file;
    const buffer = await getSampleBuffer(context, instrumentSampleUrl("drums", `${file}.wav`));
    if (buffer) {
      playDrumSample(context, buffer, drum, startTime, volumeScale);
      return;
    }
  }

  const kit = drumPresets[drumPreset] ?? drumPresets.studio;
  const d = kit.decay;
  const h = kit.hatDecay ?? d;
  const p = kit.pitch;
  const velocity = (0.94 + Math.random() * 0.06) * volumeScale;
  const level = (value) => value * velocity;

  switch (drum) {
    case "kick":
      playToneSweep(context, { from: 148 * p, to: 38 * p, duration: 0.56 * d, volume: level(0.8), attack: 0.002, startTime });
      playToneSweep(context, { from: 76 * p, to: 32 * p, duration: 0.44 * d, volume: level(0.28), type: "triangle", startTime });
      playNoiseBurst(context, { duration: 0.018, volume: level(0.16), type: "highpass", frequency: 1900, startTime });
      break;
    case "kick-2":
      playToneSweep(context, { from: 172 * p, to: 46 * p, duration: 0.46 * d, volume: level(0.72), attack: 0.002, startTime });
      playNoiseBurst(context, { duration: 0.014, volume: level(0.2), type: "bandpass", frequency: 2300, q: 1.2, startTime });
      break;
    case "snare":
      playNoiseBurst(context, { duration: 0.34 * d, volume: level(0.32), type: "bandpass", frequency: 1700, q: 0.7, startTime });
      playNoiseBurst(context, { duration: 0.14 * d, volume: level(0.12), type: "highpass", frequency: 6200, startTime });
      playToneSweep(context, { from: 186 * p, to: 148 * p, duration: 0.2 * d, volume: level(0.2), type: "triangle", attack: 0.001, startTime });
      playToneSweep(context, { from: 300 * p, to: 250 * p, duration: 0.14 * d, volume: level(0.1), type: "triangle", attack: 0.001, startTime });
      break;
    case "closed-hat":
      playMetallic(context, { base: 340 * p, duration: 0.36 * h, volume: level(0.17), highpass: 7200, pan: 0.16, startTime });
      playNoiseBurst(context, { duration: 0.34 * h, volume: level(0.085), type: "highpass", frequency: 7800, pan: 0.16, startTime });
      break;
    case "open-hat":
      playMetallic(context, { base: 330 * p, duration: 1.28 * h, volume: level(0.15), highpass: 6200, pan: 0.16, startTime });
      playNoiseBurst(context, { duration: 1.15 * h, volume: level(0.08), type: "highpass", frequency: 7000, pan: 0.16, startTime });
      break;
    case "low-tom":
      playToneSweep(context, { from: 126 * p, to: 62 * p, duration: 0.52 * d, volume: level(0.52), pan: -0.22, startTime });
      playToneSweep(context, { from: 252 * p, to: 124 * p, duration: 0.32 * d, volume: level(0.1), type: "triangle", pan: -0.22, startTime });
      playNoiseBurst(context, { duration: 0.045, volume: level(0.06), type: "lowpass", frequency: 600, pan: -0.22, startTime });
      break;
    case "medium-tom":
      playToneSweep(context, { from: 172 * p, to: 86 * p, duration: 0.44 * d, volume: level(0.48), pan: 0.05, startTime });
      playToneSweep(context, { from: 344 * p, to: 172 * p, duration: 0.26 * d, volume: level(0.09), type: "triangle", pan: 0.05, startTime });
      playNoiseBurst(context, { duration: 0.04, volume: level(0.055), type: "lowpass", frequency: 700, pan: 0.05, startTime });
      break;
    case "high-tom":
      playToneSweep(context, { from: 224 * p, to: 114 * p, duration: 0.38 * d, volume: level(0.44), pan: 0.24, startTime });
      playToneSweep(context, { from: 448 * p, to: 228 * p, duration: 0.24 * d, volume: level(0.08), type: "triangle", pan: 0.24, startTime });
      playNoiseBurst(context, { duration: 0.035, volume: level(0.05), type: "lowpass", frequency: 800, pan: 0.24, startTime });
      break;
    case "crash-1":
      playMetallic(context, { base: 300 * p, duration: 1.9 * d, volume: level(0.16), highpass: 4100, pan: -0.18, startTime });
      playNoiseBurst(context, { duration: 1.55 * d, volume: level(0.11), type: "highpass", frequency: 3800, pan: -0.18, startTime });
      playNoiseBurst(context, { duration: 1.05 * d, volume: level(0.055), type: "bandpass", frequency: 8600, q: 1.2, pan: -0.18, startTime });
      break;
    case "crash-2":
      playMetallic(context, { base: 260 * p, duration: 2.15 * d, volume: level(0.15), highpass: 4500, pan: 0.18, startTime });
      playNoiseBurst(context, { duration: 1.8 * d, volume: level(0.1), type: "highpass", frequency: 4200, pan: 0.18, startTime });
      playNoiseBurst(context, { duration: 1.2 * d, volume: level(0.05), type: "bandpass", frequency: 9400, q: 1.1, startTime, pan: 0.18 });
      break;
    case "ride":
      playMetallic(context, { base: 470 * p, duration: 1.45 * d, volume: level(0.14), highpass: 5800, pan: 0.26, startTime });
      playNoiseBurst(context, { duration: 1.15 * d, volume: level(0.065), type: "bandpass", frequency: 7600, q: 1.2, pan: 0.26, startTime });
      playToneSweep(context, { from: 1080 * p, to: 990 * p, duration: 0.85 * d, volume: level(0.04), pan: 0.26, startTime });
      break;
    case "sticks":
      playNoiseBurst(context, { duration: 0.032, volume: level(0.22), type: "bandpass", frequency: 2500, q: 1.6, pan: -0.08, startTime });
      playNoiseBurst(context, { duration: 0.028, volume: level(0.17), type: "bandpass", frequency: 3300, q: 1.8, delay: 0.052, pan: 0.08, startTime });
      playToneSweep(context, { from: 1720 * p, to: 1480 * p, duration: 0.06, volume: level(0.05), type: "triangle", pan: -0.08, startTime });
      break;
    default:
      break;
  }
}

function flashDrumPad(pad) {
  if (!pad) return;
  pad.classList.remove("is-hit");
  void pad.offsetWidth;
  pad.classList.add("is-hit");
  window.setTimeout(() => pad.classList.remove("is-hit"), 240);
}

async function triggerDrum(pad) {
  if (!pad) return;
  drumStatusPad = pad;
  setDrumsStatus(pad);
  flashDrumPad(pad);
  const context = getAudioContext();
  if (!context) {
    const status = document.querySelector("#drums-status");
    if (status) status.textContent = text("drums.audioError");
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      const status = document.querySelector("#drums-status");
      if (status) status.textContent = text("drums.audioError");
      return;
    }
  }
  if (context.state !== "running" || activeInstrument !== "drums") return;
  emitInstrument("drums", "hit", { pad: pad.dataset.drum });
  await triggerDrumVoice(context, pad.dataset.drum);
}

function initializePiano() {
  renderPianoKeys();
  const keybeds = [...document.querySelectorAll(".piano-keybed")];
  if (!keybeds.length) return;

  const releasePointer = (event) => {
    const held = pianoPointerHeld.get(event.pointerId);
    if (!held) return;
    pianoPointerHeld.delete(event.pointerId);
    releasePianoMidi(held.midi, held.key);
  };

  keybeds.forEach((keybed) => {
    keybed.addEventListener("pointerdown", (event) => {
      const key = event.target instanceof Element ? event.target.closest(".piano-key") : null;
      if (!key || activeInstrument !== "piano") return;
      event.preventDefault();
      const midi = Number(key.dataset.midi);
      if (!Number.isFinite(midi)) return;
      pianoPointerHeld.set(event.pointerId, { midi, key: key.dataset.key });
      key.setPointerCapture?.(event.pointerId);
      pressPianoMidi(midi, key.dataset.key, key);
    });
    keybed.addEventListener("pointerup", releasePointer);
    keybed.addEventListener("pointercancel", releasePointer);
  });

  document.querySelectorAll("[data-piano-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.pianoMode;
      if (!["chords", "notes"].includes(next) || next === pianoMode) return;
      stopAllPianoNotes();
      pianoMode = next;
      document.querySelectorAll("[data-piano-mode]").forEach((btn) => {
        const active = btn.dataset.pianoMode === pianoMode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    });
  });

  document.querySelectorAll(".piano-chord-btn").forEach((button) => {
    const key = button.dataset.key?.toLowerCase();
    if (!key) return;
    button.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      pianoChordPointerHeld.set(event.pointerId, key);
      button.setPointerCapture?.(event.pointerId);
      pressPianoChord(key, button);
    });
    const endChordPointer = (event) => {
      const heldKey = pianoChordPointerHeld.get(event.pointerId);
      if (!heldKey) return;
      pianoChordPointerHeld.delete(event.pointerId);
      releasePianoChord(heldKey);
    };
    button.addEventListener("pointerup", endChordPointer);
    button.addEventListener("pointercancel", endChordPointer);
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      pressPianoChord(key, button);
      window.setTimeout(() => releasePianoChord(key), 420);
    });
  });

  document.querySelectorAll("[data-piano-octave]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = pianoBaseOctave + Number(button.dataset.pianoOctave);
      if (next < 3 || next > 5 || next === pianoBaseOctave) return;
      stopAllPianoNotes();
      pianoBaseOctave = next;
      renderPianoKeys();
      setPianoStatus();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (activeInstrument !== "piano" || isTypingTarget(event.target)) return;
    const key = event.key.toLowerCase();
    if (pianoMode === "chords" && pianoChordMap.has(key)) {
      event.preventDefault();
      pressPianoChord(key);
      return;
    }
    const semitone = pianoKeyBindings.get(key);
    if (semitone === undefined) return;
    event.preventDefault();
    pianoKeyboardHeld.add(key);
    pressPianoMidi(getPianoMidi(semitone), key);
  });

  document.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    if (pianoChordHeld.has(key)) {
      releasePianoChord(key);
      return;
    }
    if (!pianoKeyboardHeld.has(key)) return;
    pianoKeyboardHeld.delete(key);
    const semitone = pianoKeyBindings.get(key);
    if (semitone === undefined) return;
    releasePianoMidi(getPianoMidi(semitone), key);
  });

  window.addEventListener("blur", stopAllPianoNotes);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAllPianoNotes();
  });
}

function applyDrumPreset(preset) {
  if (!drumPresets[preset] || preset === drumPreset) return;
  drumPreset = preset;
  document.querySelectorAll("[data-drum-preset]").forEach((button) => {
    const active = button.dataset.drumPreset === preset;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  applyDrumBusPreset();
  drumStatusPad = null;
  setDrumsStatus();
}

function initializeDrums() {
  document.querySelectorAll(".drum-pad").forEach((pad) => {
    pad.addEventListener("click", () => triggerDrum(pad));
  });
  document.querySelectorAll("[data-drum-preset]").forEach((button) => {
    button.addEventListener("click", () => applyDrumPreset(button.dataset.drumPreset));
  });

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (activeInstrument !== "drums" || isTypingTarget(event.target)) return;
    const key = event.key.toLowerCase();
    if (!/^[a-z\[]$/.test(key)) return;
    const pad = [...document.querySelectorAll(".drum-pad")].find((candidate) => candidate.dataset.key === key);
    if (!pad) return;
    event.preventDefault();
    triggerDrum(pad);
  });
}

function translateInstrumentLabels() {
  document.querySelectorAll(".piano-key").forEach((key) => {
    const midi = Number(key.dataset.midi);
    const keycap = key.dataset.key?.toUpperCase() ?? "";
    key.setAttribute("aria-label", `${text("piano.playNote")} ${midiToNoteName(midi)}${keycap ? ` · ${keycap}` : ""}`);
  });
  document.querySelectorAll(".drum-pad").forEach((pad) => {
    const label = pad.querySelector("strong")?.textContent ?? "";
    pad.setAttribute("aria-label", `${label} · ${pad.dataset.key}`);
  });
  updatePianoRange();
  setPianoStatus();
  setDrumsStatus();
}

function selectInstrument(instrument, allowToggleBack = false) {
  if (!["overview", "guitar", "piano", "drums"].includes(instrument)) return;
  const next = allowToggleBack && activeInstrument === instrument ? "overview" : instrument;
  if (activeInstrument === "piano" && next !== "piano") stopAllPianoNotes();
  if (next !== "guitar") guitarDragActive = false;
  activeInstrument = next;
  document.body.dataset.activeInstrument = next;
  emitInstrument(next, "select", { preset: guitarPreset });
  document.querySelectorAll(".instrument-tab").forEach((tab) => {
    const active = tab.dataset.instrument === next;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active || (next === "overview" && tab.dataset.instrument === "guitar") ? 0 : -1;
  });
  document.querySelectorAll("[data-instrument-overview]").forEach((btn) => {
    const isAll = next === "overview";
    btn.classList.toggle("is-active", isAll);
    btn.setAttribute("aria-pressed", String(isAll));
  });
  document.querySelectorAll(".instrument-panel").forEach((panel) => {
    panel.hidden = panel.id !== `panel-${next}`;
  });
  if (next === "piano") {
    updatePianoRange();
    setPianoStatus();
  } else if (next === "drums") {
    setDrumsStatus();
  }
}

function initializeInstrumentTabs() {
  const tabs = [...document.querySelectorAll(".instrument-tab")];
  if (!tabs.length) return;
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectInstrument(tab.dataset.instrument, true));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      selectInstrument(tabs[nextIndex].dataset.instrument, false);
    });
  });
  document.querySelectorAll("[data-instrument-pick]").forEach((btn) => {
    btn.addEventListener("click", () => selectInstrument(btn.dataset.instrumentPick, false));
  });
  document.querySelectorAll("[data-instrument-overview]").forEach((btn) => {
    btn.addEventListener("click", () => selectInstrument("overview", false));
  });
  selectInstrument("overview", false);
}

window.studioAudio = {
  async ensureContext() {
    const ctx = getAudioContext();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return null;
      }
    }
    return ctx.state === "running" ? ctx : null;
  },
  async playDrum(pad, volumeScale = 0.85, when = null) {
    const ctx = await this.ensureContext();
    if (!ctx) return;
    const mapped = pad === "crash" ? "crash-1" : pad;
    emitInstrument("drums", "hit", { pad: mapped });
    await triggerDrumVoice(ctx, mapped, when, volumeScale);
  },
  async playPiano(midi, duration = 0.28, volumeScale = 0.72, when = null) {
    const ctx = await this.ensureContext();
    if (!ctx) return;
    const semitone = midi - (pianoBaseOctave + 1) * 12;
    const startDelayMs = Number.isFinite(when) ? Math.max(0, (when - ctx.currentTime) * 1000) : 0;
    window.setTimeout(() => {
      emitInstrument("piano", "press", { note: midiToNoteName(midi), midi, semitone });
    }, startDelayMs);
    const voice = await startPianoVoice(ctx, midi, when, volumeScale);
    if (voice) {
      const delayMs = Math.max(40, startDelayMs + duration * 1000);
      window.setTimeout(() => {
        voice.release();
        emitInstrument("piano", "release", { midi, semitone });
      }, delayMs);
    }
  },
  async playPianoChord(midis, duration = 0.44, volumeScale = 0.62, when = null) {
    const ctx = await this.ensureContext();
    if (!ctx || !Array.isArray(midis) || !midis.length) return;
    const baseTime = Number.isFinite(when) ? Math.max(when, ctx.currentTime + 0.005) : ctx.currentTime + 0.006;
    midis.forEach((midi, idx) => {
      this.playPiano(midi, duration, volumeScale, baseTime + idx * 0.028);
    });
  },
  async playGuitarChord(frets, preset = "acoustic", distorted = false, volumeScale = 0.16, when = null) {
    const ctx = await this.ensureContext();
    if (!ctx) return;
    const startBase = Number.isFinite(when) ? Math.max(when, ctx.currentTime + 0.005) : ctx.currentTime + 0.006;
    const bus = getGuitarBus(ctx);
    const isDist = preset === "electric" && distorted;
    const sampleConfig = getGuitarSampleConfig(preset, isDist);
    let voiceIdx = 0;
    frets.forEach((fret, stringIdx) => {
      if (fret === null || fret === undefined) return;
      const midi = guitarTuningMidi[stringIdx] + fret;
      const freq = midiToFrequency(midi);
      const start = startBase + voiceIdx * 0.028;
      const sampleNote = nearestSampleNote(sampleConfig.notes, midi);
      const url = instrumentSampleUrl(sampleConfig.folder, `${sampleNote}.mp3`);
      getSampleBuffer(ctx, url).then((buffer) => {
        if (buffer) {
          playGuitarSample(ctx, bus, buffer, 2 ** ((midi - sampleNote) / 12), Math.max(start, ctx.currentTime + 0.002), volumeScale, preset, isDist);
        } else if (preset === "electric") {
          playElectricNote(ctx, bus, freq, Math.max(start, ctx.currentTime + 0.002), volumeScale, isDist);
        } else {
          playAcousticNote(ctx, bus, freq, Math.max(start, ctx.currentTime + 0.002), volumeScale);
        }
      });
      voiceIdx += 1;
    });
    emitInstrument("guitar", "strum", { preset, distorted: isDist, string: 1 });
  },
};

function initializeInstruments() {
  initializeInstrumentTabs();
  initializePiano();
  initializeDrums();
}

function midiToNoteName(midi) {
  return `${guitarNoteNames[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

function midiToFrequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function getStringButtons() {
  return [...document.querySelectorAll("#guitar-strings .guitar-string")];
}

function getActiveFrets() {
  if (!activeChordButton) return [0, 0, 0, 0, 0, 0];
  const frets = String(activeChordButton.dataset.frets ?? "").split(",");
  return frets.map((value) => (/^\d+$/.test(value) ? Number(value) : null));
}

function getStringState(index) {
  const fret = getActiveFrets()[index];
  if (fret === null) {
    return { note: "—", frequency: null, muted: true };
  }
  const midi = guitarTuningMidi[index] + fret;
  return {
    note: midiToNoteName(midi),
    frequency: midiToFrequency(midi),
    muted: false,
  };
}

function updateStringRows() {
  getStringButtons().forEach((button) => {
    const index = Number(button.dataset.stringIndex);
    const state = getStringState(index);
    button.dataset.currentNote = state.note;
    button.classList.toggle("is-muted", state.muted);
    button.disabled = state.muted;
    const note = button.querySelector(".guitar-string-note");
    if (note) note.textContent = state.note;
    button.setAttribute(
      "aria-label",
      state.muted
        ? `${text("guitar.mutedString")} · ${button.dataset.key}`
        : `${text("guitar.playString")} ${state.note} · ${button.dataset.key}`,
    );
  });
}

function selectChord(button, announce = true) {
  activeChordButton = button ?? null;
  document.querySelectorAll(".chord-button.is-active").forEach((item) => item.classList.remove("is-active"));
  if (activeChordButton) activeChordButton.classList.add("is-active");
  document.querySelectorAll(".chord-button").forEach((item) => {
    item.setAttribute("aria-pressed", String(item === activeChordButton));
  });
  updateStringRows();
  if (announce && activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ${activeChordButton.dataset.key}`);
  }
}

function playString(button) {
  const index = Number(button.dataset.stringIndex);
  if (!Number.isInteger(index)) return;
  const state = getStringState(index);
  if (state.muted) return;
  playPluck(state.frequency, 0, 0.42);
  flashString(button);
  emitInstrument("guitar", "pluck", {
    note: state.note,
    string: index + 1,
    preset: guitarPreset,
    distorted: guitarPreset === "electric" && guitarDistortion,
  });
  setGuitarStatus(`${state.note} · ${button.dataset.key}`);
}

function strumCurrentChord() {
  const strings = getStringButtons().sort((a, b) => Number(a.dataset.stringIndex) - Number(b.dataset.stringIndex));
  const distorted = guitarPreset === "electric" && guitarDistortion;
  let voice = 0;
  strings.forEach((button) => {
    const state = getStringState(Number(button.dataset.stringIndex));
    if (state.muted) return;
    const delay = voice * (distorted ? 0.032 : 0.044);
    playPluck(state.frequency, delay, distorted ? 0.16 : 0.17);
    flashString(button, delay * 1000);
    emitInstrument("guitar", "strum", {
      note: state.note,
      string: Number(button.dataset.stringIndex) + 1,
      preset: guitarPreset,
      distorted,
      isChordRoot: voice === 0,
    });
    voice += 1;
  });
  if (activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ${activeChordButton.dataset.key}`);
  }
}

async function playAllStrings() {
  const context = getAudioContext();
  if (!context) {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      setGuitarStatus(text("guitar.audioError"));
      return;
    }
  }
  if (context.state !== "running") {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }
  const startAt = context.currentTime + 0.014;
  const distorted = guitarPreset === "electric" && guitarDistortion;
  const sorted = getStringButtons().sort((a, b) => Number(a.dataset.stringIndex) - Number(b.dataset.stringIndex));
  let voice = 0;
  sorted.forEach((button) => {
    const state = getStringState(Number(button.dataset.stringIndex));
    if (state.muted) return;
    const microGap = voice * (distorted ? 0.011 : 0.014);
    playPluck(state.frequency, 0, distorted ? 0.16 : 0.17, startAt + microGap);
    flashString(button, Math.round((0.014 + microGap) * 1000));
    emitInstrument("guitar", "strum", {
      note: state.note,
      string: Number(button.dataset.stringIndex) + 1,
      preset: guitarPreset,
      distorted,
      isChordRoot: voice === 0,
    });
    voice += 1;
  });
  if (activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ;`);
  }
}

function isTypingTarget(target) {
  return target instanceof HTMLElement && (
    target.isContentEditable ||
    Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
  );
}

function getPresetChordButtons() {
  return [...document.querySelectorAll(`.guitar-chords[data-chord-bank="${guitarPreset}"] .chord-button`)];
}

function rebuildGuitarBindings() {
  guitarBindings = new Map();
  getStringButtons().forEach((button) => {
    const key = button.dataset.key?.toLowerCase();
    if (key) guitarBindings.set(key, { kind: "string", button });
  });
  getPresetChordButtons().forEach((button) => {
    const key = button.dataset.key?.toLowerCase();
    if (key) guitarBindings.set(key, { kind: "chord", button });
  });
}

function updateGuitarKeysHint() {
  const hint = document.querySelector("#guitar-keys-hint");
  if (!hint) return;
  hint.textContent = text(guitarPreset === "electric" ? "guitar.keysHintElectric" : "guitar.keysHintAcoustic");
}

function syncDistortionUi() {
  const isElectric = guitarPreset === "electric";
  const active = isElectric && guitarDistortion;
  document.body.dataset.guitarDistortion = active ? "on" : "off";
  document.querySelectorAll("button[data-guitar-distortion]").forEach((button) => {
    button.disabled = !isElectric;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function setGuitarDistortion(enabled) {
  if (guitarPreset !== "electric") return;
  const next = Boolean(enabled);
  if (next === guitarDistortion) return;
  guitarDistortion = next;
  syncDistortionUi();
  window.siteSfx?.("stomp");
  emitInstrument("guitar", "distortion", { preset: guitarPreset, distorted: guitarDistortion });
}

function applyGuitarPreset(preset) {
  if (!["acoustic", "electric"].includes(preset) || preset === guitarPreset) return;
  guitarPreset = preset;
  if (preset !== "electric") guitarDistortion = false;
  document.body.dataset.guitarPreset = preset;
  document.querySelectorAll("[data-guitar-preset]").forEach((button) => {
    const active = button.dataset.guitarPreset === preset;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll(".guitar-chords").forEach((bank) => {
    bank.hidden = bank.dataset.chordBank !== preset;
  });
  syncDistortionUi();
  rebuildGuitarBindings();
  updateGuitarKeysHint();
  const chords = getPresetChordButtons();
  const first = chords.find((button) => preset === "acoustic" && button.dataset.chord === "G") ?? chords[0];
  if (first) selectChord(first, false);
  emitInstrument("guitar", "preset", { preset, distorted: guitarPreset === "electric" && guitarDistortion });
}

function renderChordShapes() {
  document.querySelectorAll(".chord-button").forEach((button) => {
    const shape = button.querySelector(".chord-shape");
    if (!shape) return;
    const frets = String(button.dataset.frets ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    if (!frets.length) return;
    shape.textContent = "";
    frets.forEach((fret) => {
      const cell = document.createElement("span");
      cell.className = "chord-fret";
      if (fret === "x") cell.classList.add("is-muted");
      else if (fret === "0") cell.classList.add("is-open");
      cell.textContent = fret;
      shape.appendChild(cell);
    });
  });
}

function initializeGuitar() {
  const strings = getStringButtons();
  renderChordShapes();

  strings.forEach((button) => {
    button.addEventListener("click", (event) => {
      if (event.detail === 0) playString(button);
    });
    button.addEventListener("pointerenter", (event) => {
      if (!guitarDragActive) return;
      if (event.pointerType === "mouse" && (event.buttons & 1) === 0) {
        guitarDragActive = false;
        return;
      }
      playString(button);
    });
  });
  document.querySelector("#guitar-strings")?.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    guitarDragActive = true;
    const target = event.target.closest(".guitar-string");
    if (target && !target.disabled) playString(target);
  });
  document.querySelectorAll(".chord-button").forEach((button) => {
    button.addEventListener("click", () => selectChord(button));
  });
  document.querySelectorAll("[data-guitar-preset]").forEach((button) => {
    button.addEventListener("click", () => applyGuitarPreset(button.dataset.guitarPreset));
  });
  document.querySelectorAll("button[data-guitar-distortion]").forEach((button) => {
    button.addEventListener("click", () => setGuitarDistortion(!guitarDistortion));
  });
  syncDistortionUi();

  document.querySelector("[data-strum-all]")?.addEventListener("click", strumCurrentChord);

  window.addEventListener("studio:scene-action", (event) => {
    const detail = event.detail ?? {};
    const inOverview = activeInstrument === "overview" || document.body.dataset.loopOpen === "true";
    if (detail.action === "toggle-distortion") {
      if (!inOverview && activeInstrument !== "guitar") selectInstrument("guitar");
      if (guitarPreset !== "electric") {
        applyGuitarPreset("electric");
        setGuitarDistortion(true);
      } else {
        setGuitarDistortion(!guitarDistortion);
      }
    } else if (detail.action === "strum-guitar") {
      if (!inOverview && activeInstrument !== "guitar") selectInstrument("guitar");
      strumCurrentChord();
    } else if (detail.action === "hit-drum" && detail.pad) {
      if (inOverview) {
        window.studioAudio?.playDrum(detail.pad, 0.92);
      } else {
        if (activeInstrument !== "drums") selectInstrument("drums");
        const pad = document.querySelector(`.drum-pad[data-drum="${detail.pad}"]`);
        if (pad) triggerDrum(pad);
      }
    } else if (detail.action === "play-piano") {
      const midi = Number(detail.midi) || getPianoMidi(0);
      if (inOverview) {
        window.studioAudio?.playPiano(midi, 0.34, 0.85);
      } else {
        if (activeInstrument !== "piano") selectInstrument("piano");
        pressPianoMidi(midi, "");
        window.setTimeout(() => releasePianoMidi(midi, ""), 260);
      }
    }
  });

  window.addEventListener("pointerup", () => {
    guitarDragActive = false;
  });
  window.addEventListener("pointercancel", () => {
    guitarDragActive = false;
  });
  window.addEventListener("blur", () => {
    guitarDragActive = false;
  });

  rebuildGuitarBindings();
  const initialChord = getPresetChordButtons().find((button) => button.dataset.chord === "G") ?? getPresetChordButtons()[0];
  if (initialChord) selectChord(initialChord);

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (activeInstrument !== "guitar") return;
    if (isTypingTarget(event.target)) return;
    if (event.key === ";" || event.code === "Semicolon") {
      event.preventDefault();
      playAllStrings();
      return;
    }
    const binding = guitarBindings.get(event.key.toLowerCase());
    if (!binding) return;
    event.preventDefault();
    if (binding.kind === "string") playString(binding.button);
    else selectChord(binding.button);
  });

}

function initializeSettings() {
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });
  document.querySelectorAll("[data-fx-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      applyFx(document.documentElement.dataset.fx === "off");
    });
  });
}

function validContent(content) {
  return content &&
    typeof content === "object" &&
    content.profile &&
    typeof content.profile.role?.en === "string" &&
    typeof content.profile.bio?.en === "string" &&
    Array.isArray(content.favoriteGames ?? content.games) &&
    Array.isArray(content.music);
}

async function loadContent() {
  const status = document.querySelector("#content-status");
  try {
    const response = await fetch("./assets/data/content.json");
    if (!response.ok) throw new Error(`Content request returned ${response.status}`);
    const content = await response.json();
    if (!validContent(content)) throw new TypeError("Content data has an invalid structure");

    state.profile = content.profile;
    renderProfile();
    window.dispatchEvent(new CustomEvent("site:content", { detail: { content } }));
  } catch {
    if (status) {
      status.hidden = false;
      status.textContent = text("data.error");
    }
    return;
  }
}

initializeFx();
initializeSfx();
initializeBgPlayer();
initializePageTransition();
initializePixelField();
initializeLanguage();
initializeTextFx();
initializeInstruments();
initializeGuitar();
initializeSettings();
scheduleSamplePreload();
loadContent();
