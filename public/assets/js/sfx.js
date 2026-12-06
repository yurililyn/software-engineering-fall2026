const STORAGE_KEY = "personal-site-sfx";
const INSTRUMENT_SKIP = ".piano-key, .piano-chord-btn, .guitar-string, .drum-pad, .chord-button, [data-strum-all], [data-pet]";

let ctx = null;
let enabled = true;
let lastHoverAt = 0;

function getContext() {
  if (!enabled) return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx.state === "running" ? ctx : null;
}

function tone({ freq = 640, endFreq = null, type = "triangle", duration = 0.06, gain = 0.06, delay = 0 } = {}) {
  const audio = getContext();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), start + duration);
  }
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.008, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.015);
}

function noiseBurst({ duration = 0.05, gain = 0.06, cutoff = 2200, type = "bandpass", delay = 0 } = {}) {
  const audio = getContext();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const length = Math.max(64, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / length);
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = cutoff;
  const amp = audio.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(amp).connect(audio.destination);
  source.start(start);
  source.stop(start + duration + 0.01);
}

export function playSfx(name = "click") {
  if (!enabled) return;
  switch (name) {
    case "hover": {
      const now = performance.now();
      if (now - lastHoverAt < 65) return;
      lastHoverAt = now;
      tone({ freq: 980, endFreq: 1120, type: "sine", duration: 0.025, gain: 0.018 });
      break;
    }
    case "nav":
      tone({ freq: 520, endFreq: 780, type: "square", duration: 0.05, gain: 0.032 });
      tone({ freq: 780, endFreq: 1040, type: "triangle", duration: 0.055, gain: 0.03, delay: 0.035 });
      break;
    case "chime":
      tone({ freq: 587, type: "triangle", duration: 0.06, gain: 0.045 });
      tone({ freq: 880, type: "triangle", duration: 0.08, gain: 0.045, delay: 0.045 });
      break;
    case "key":
      noiseBurst({ duration: 0.026, gain: 0.08, cutoff: 3400, type: "highpass" });
      tone({ freq: 380 + Math.random() * 140, endFreq: 190, type: "triangle", duration: 0.032, gain: 0.05 });
      break;
    case "mouse":
      noiseBurst({ duration: 0.018, gain: 0.075, cutoff: 4200, type: "highpass" });
      tone({ freq: 1200, endFreq: 720, type: "square", duration: 0.022, gain: 0.03 });
      break;
    case "switch":
      noiseBurst({ duration: 0.022, gain: 0.09, cutoff: 2600 });
      tone({ freq: 440, endFreq: 680, type: "square", duration: 0.04, gain: 0.038 });
      break;
    case "stomp":
      noiseBurst({ duration: 0.045, gain: 0.13, cutoff: 1400 });
      tone({ freq: 165, endFreq: 68, type: "sawtooth", duration: 0.085, gain: 0.085 });
      break;
    case "chair":
      tone({ freq: 180, endFreq: 260, type: "triangle", duration: 0.09, gain: 0.045 });
      tone({ freq: 260, endFreq: 195, type: "sine", duration: 0.09, gain: 0.04, delay: 0.06 });
      break;
    case "drawer":
      noiseBurst({ duration: 0.14, gain: 0.06, cutoff: 820, type: "bandpass" });
      tone({ freq: 145, endFreq: 215, type: "triangle", duration: 0.12, gain: 0.05 });
      tone({ freq: 240, endFreq: 175, type: "sine", duration: 0.05, gain: 0.035, delay: 0.1 });
      break;
    case "toss":
      tone({ freq: 290, endFreq: 680, type: "triangle", duration: 0.12, gain: 0.055 });
      break;
    case "bounce":
      tone({ freq: 190, endFreq: 95, type: "triangle", duration: 0.065, gain: 0.06 });
      noiseBurst({ duration: 0.025, gain: 0.045, cutoff: 900 });
      break;
    case "scratch":
      tone({ freq: 620, endFreq: 210, type: "sawtooth", duration: 0.07, gain: 0.045 });
      tone({ freq: 240, endFreq: 760, type: "sawtooth", duration: 0.08, gain: 0.045, delay: 0.065 });
      break;
    case "blip":
      tone({ freq: 740, endFreq: 1180, type: "square", duration: 0.06, gain: 0.04 });
      break;
    case "bass":
      tone({ freq: 120, endFreq: 48, type: "sine", duration: 0.16, gain: 0.1 });
      break;
    case "fan":
      noiseBurst({ duration: 0.14, gain: 0.055, cutoff: 1100, type: "bandpass" });
      tone({ freq: 220, endFreq: 440, type: "triangle", duration: 0.14, gain: 0.035 });
      break;
    case "click":
    default:
      tone({ freq: 660, endFreq: 520, type: "triangle", duration: 0.042, gain: 0.045 });
      break;
  }
}

export function isSfxEnabled() {
  return enabled;
}

export function applySfx(next, persist = true) {
  enabled = Boolean(next);
  if (enabled) delete document.documentElement.dataset.sfx;
  else document.documentElement.dataset.sfx = "off";
  document.querySelectorAll("[data-sfx-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(enabled));
  });
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
    } catch {
      // Preference remains active for this session.
    }
  }
  window.dispatchEvent(new CustomEvent("site:sfx", { detail: { enabled } }));
}

export function initializeSfx() {
  let saved = "on";
  try {
    saved = localStorage.getItem(STORAGE_KEY) ?? "on";
  } catch {
    saved = "on";
  }
  applySfx(saved !== "off", false);
  window.siteSfx = playSfx;

  document.querySelectorAll("[data-sfx-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      applySfx(!enabled);
      if (enabled) playSfx("chime");
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (!enabled) return;
    const target = event.target instanceof Element ? event.target.closest("a, button, summary") : null;
    if (!target || target.matches("[data-sfx-toggle]")) return;
    if (target.closest(INSTRUMENT_SKIP)) return;
    if (target.closest(".primary-nav, .station-list")) playSfx("nav");
    else if (target.matches("[data-language]")) playSfx("chime");
    else if (target.matches("[data-guitar-distortion]")) playSfx("stomp");
    else playSfx("click");
  }, { passive: true });

  document.addEventListener("pointerover", (event) => {
    if (!enabled || event.pointerType === "touch") return;
    const target = event.target instanceof Element
      ? event.target.closest(".primary-nav a, .station-list a, .game-case, .cassette, .photo-slot.has-photo, .mini-button")
      : null;
    if (!target) return;
    if (event.relatedTarget instanceof Element && target.contains(event.relatedTarget)) return;
    playSfx("hover");
  }, { passive: true });
}
