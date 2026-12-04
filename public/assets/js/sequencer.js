const root = document.querySelector("[data-sequencer]");

if (root) {
  const STORAGE_KEY = "personal-site-sequencer-v1";
  const STEPS = 16;
  const tracks = [
    { id: "kick", key: "seq.kick" },
    { id: "snare", key: "seq.snare" },
    { id: "closed-hat", key: "seq.closedHat" },
    { id: "open-hat", key: "seq.openHat" },
    { id: "low-tom", key: "seq.lowTom" },
    { id: "high-tom", key: "seq.highTom" },
    { id: "crash", key: "seq.crash" },
    { id: "ride", key: "seq.ride" },
  ];

  const grid = root.querySelector("[data-seq-grid]");
  const playButton = root.querySelector("[data-seq-play]");
  const playLabel = root.querySelector("[data-seq-play-label]");
  const playIcon = root.querySelector("[data-seq-play-icon]");
  const clearButton = root.querySelector("[data-seq-clear]");
  const tempoInput = root.querySelector("[data-seq-tempo]");
  const tempoOutput = root.querySelector("[data-seq-tempo-output]");
  const volumeInput = root.querySelector("[data-seq-volume]");
  const volumeOutput = root.querySelector("[data-seq-volume-output]");
  const status = root.querySelector("[data-seq-status]");

  const defaultPattern = () => ({
    kick: [0, 8],
    snare: [4, 12],
    "closed-hat": [0, 2, 4, 6, 8, 10, 12, 14],
    "open-hat": [],
    "low-tom": [],
    "high-tom": [],
    crash: [0],
    ride: [],
  });

  const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || min));
  const t = (key, replacements = {}) => {
    let value = window.siteText?.(key) ?? key;
    for (const [name, replacement] of Object.entries(replacements)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
    return value;
  };

  function normalizePattern(value) {
    const pattern = {};
    for (const track of tracks) {
      const source = value && Array.isArray(value[track.id]) ? value[track.id] : [];
      pattern[track.id] = [...new Set(source.filter((step) => Number.isInteger(step) && step >= 0 && step < STEPS))].sort((a, b) => a - b);
    }
    return pattern;
  }

  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
  } catch {
    saved = null;
  }

  const state = {
    pattern: normalizePattern(saved?.pattern ?? defaultPattern()),
    bpm: clamp(saved?.bpm ?? 104, 60, 180),
    volume: clamp(saved?.volume ?? 72, 0, 100),
    playing: false,
  };

  let context;
  let master;
  let noiseBuffer;
  let schedulerTimer;
  let nextStepTime = 0;
  let currentStep = 0;
  let uiTimers = [];
  let stepButtons = [];

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        pattern: state.pattern,
        bpm: state.bpm,
        volume: state.volume,
      }));
    } catch {
      // The pattern still works for this visit when storage is unavailable.
    }
  }

  function setStatus(key, replacements) {
    if (status) status.textContent = t(key, replacements);
  }

  function setPlayingUI() {
    if (playLabel) playLabel.textContent = t(state.playing ? "sequencer.stop" : "sequencer.play");
    if (playIcon) playIcon.textContent = state.playing ? "■" : "▶";
    playButton?.setAttribute("aria-pressed", String(state.playing));
  }

  function updateStepButton(button) {
    const step = Number(button.dataset.step);
    const on = state.pattern[button.dataset.track]?.includes(step) ?? false;
    button.classList.toggle("is-on", on);
    button.setAttribute("aria-pressed", String(on));
  }

  function updateLabels() {
    grid?.querySelectorAll("[data-track-label]").forEach((label) => {
      const track = tracks.find((item) => item.id === label.dataset.trackLabel);
      if (track) label.textContent = t(track.key);
    });
    stepButtons.forEach((button) => {
      const track = tracks.find((item) => item.id === button.dataset.track);
      const step = Number(button.dataset.step) + 1;
      if (track) button.setAttribute("aria-label", `${t(track.key)} · ${t("sequencer.step", { step })}`);
    });
    setPlayingUI();
    if (state.playing) setStatus("sequencer.playing", { bpm: state.bpm });
  }

  function buildGrid() {
    if (!grid) return;
    grid.replaceChildren();
    grid.setAttribute("role", "group");

    const head = document.createElement("div");
    head.className = "seq-row seq-row-head";
    const blank = document.createElement("span");
    blank.className = "seq-track-label";
    blank.setAttribute("aria-hidden", "true");
    head.append(blank);
    for (let step = 0; step < STEPS; step += 1) {
      const number = document.createElement("span");
      number.className = "seq-step-number";
      number.textContent = String(step + 1);
      head.append(number);
    }
    grid.append(head);

    for (const track of tracks) {
      const row = document.createElement("div");
      row.className = "seq-row";
      const label = document.createElement("span");
      label.className = "seq-track-label";
      label.dataset.trackLabel = track.id;
      label.textContent = t(track.key);
      row.append(label);

      for (let step = 0; step < STEPS; step += 1) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `step-button${step % 4 === 0 ? " is-beat" : ""}`;
        button.dataset.track = track.id;
        button.dataset.step = String(step);
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `${t(track.key)} · ${t("sequencer.step", { step: step + 1 })}`);
        row.append(button);
      }
      grid.append(row);
    }

    stepButtons = [...grid.querySelectorAll(".step-button")];
    stepButtons.forEach(updateStepButton);
  }

  function ensureAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!context) {
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = state.volume / 100;
      master.connect(context.destination);
      noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const channel = noiseBuffer.getChannelData(0);
      for (let index = 0; index < channel.length; index += 1) channel[index] = Math.random() * 2 - 1;
    }
    return context;
  }

  function tone(time, startFrequency, endFrequency, duration, gain, type = "sine") {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startFrequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), time + duration);
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(Math.max(0.0001, gain), time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(envelope).connect(master);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
  }

  function noise(time, duration, gain, filterType, frequency, q = 0.7) {
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(Math.max(0.0001, gain), time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    source.connect(filter).connect(envelope).connect(master);
    source.start(time);
    source.stop(time + duration + 0.02);
  }

  function playVoice(track, time) {
    switch (track) {
      case "kick":
        tone(time, 150, 48, 0.32, 0.9);
        break;
      case "snare":
        noise(time, 0.18, 0.42, "bandpass", 1800, 0.8);
        tone(time, 190, 120, 0.09, 0.22, "triangle");
        break;
      case "closed-hat":
        noise(time, 0.045, 0.16, "highpass", 7000);
        break;
      case "open-hat":
        noise(time, 0.28, 0.14, "highpass", 6000);
        break;
      case "low-tom":
        tone(time, 120, 70, 0.3, 0.65);
        break;
      case "high-tom":
        tone(time, 220, 140, 0.22, 0.55);
        break;
      case "crash":
        noise(time, 0.8, 0.18, "highpass", 4500);
        break;
      case "ride":
        noise(time, 0.5, 0.12, "bandpass", 8000, 0.7);
        tone(time, 1600, 1400, 0.2, 0.04, "triangle");
        break;
      default:
        break;
    }
  }

  function clearCurrentStep() {
    stepButtons.forEach((button) => button.classList.remove("is-current"));
  }

  function showStep(step) {
    stepButtons.forEach((button) => {
      button.classList.toggle("is-current", Number(button.dataset.step) === step);
    });
  }

  function scheduleStep(step, time) {
    for (const track of tracks) {
      if (state.pattern[track.id]?.includes(step)) playVoice(track.id, time);
    }
    const delay = Math.max(0, (time - context.currentTime) * 1000);
    uiTimers.push(window.setTimeout(() => showStep(step), delay));
  }

  function scheduler() {
    while (nextStepTime < context.currentTime + 0.12) {
      scheduleStep(currentStep, nextStepTime);
      nextStepTime += 60 / state.bpm / 4;
      currentStep = (currentStep + 1) % STEPS;
    }
  }

  async function start() {
    const audio = ensureAudio();
    if (!audio) {
      setStatus("sequencer.audioError");
      return;
    }
    await audio.resume();
    state.playing = true;
    currentStep = 0;
    nextStepTime = audio.currentTime + 0.06;
    scheduler();
    schedulerTimer = window.setInterval(scheduler, 25);
    setPlayingUI();
    setStatus("sequencer.playing", { bpm: state.bpm });
  }

  function stop() {
    if (!state.playing) return;
    state.playing = false;
    window.clearInterval(schedulerTimer);
    schedulerTimer = null;
    uiTimers.forEach((timer) => window.clearTimeout(timer));
    uiTimers = [];
    clearCurrentStep();
    setPlayingUI();
    setStatus("sequencer.stopped");
  }

  function toggleStep(button) {
    const step = Number(button.dataset.step);
    const track = button.dataset.track;
    const steps = state.pattern[track] ?? [];
    const index = steps.indexOf(step);
    if (index >= 0) steps.splice(index, 1);
    else steps.push(step);
    steps.sort((a, b) => a - b);
    state.pattern[track] = steps;
    updateStepButton(button);
    save();
  }

  grid?.addEventListener("click", (event) => {
    const button = event.target.closest(".step-button");
    if (button && grid.contains(button)) toggleStep(button);
  });

  grid?.addEventListener("keydown", (event) => {
    const button = event.target.closest(".step-button");
    if (!button) return;
    const row = Number(button.dataset.step);
    const rowIndex = tracks.findIndex((track) => track.id === button.dataset.track);
    let nextRow = rowIndex;
    let nextStep = row;
    if (event.key === "ArrowRight") nextStep = (row + 1) % STEPS;
    else if (event.key === "ArrowLeft") nextStep = (row - 1 + STEPS) % STEPS;
    else if (event.key === "ArrowDown") nextRow = (rowIndex + 1) % tracks.length;
    else if (event.key === "ArrowUp") nextRow = (rowIndex - 1 + tracks.length) % tracks.length;
    else if (event.key === "Home") nextStep = 0;
    else if (event.key === "End") nextStep = STEPS - 1;
    else return;
    event.preventDefault();
    const target = grid.querySelector(`.step-button[data-track="${tracks[nextRow].id}"][data-step="${nextStep}"]`);
    target?.focus();
  });

  playButton?.addEventListener("click", () => {
    if (state.playing) stop();
    else start();
  });

  clearButton?.addEventListener("click", () => {
    for (const track of tracks) state.pattern[track.id] = [];
    stepButtons.forEach(updateStepButton);
    save();
    setStatus("sequencer.cleared");
  });

  tempoInput?.addEventListener("input", () => {
    state.bpm = clamp(tempoInput.value, 60, 180);
    tempoInput.value = String(state.bpm);
    if (tempoOutput) tempoOutput.textContent = String(state.bpm);
    save();
    if (state.playing) setStatus("sequencer.playing", { bpm: state.bpm });
  });

  volumeInput?.addEventListener("input", () => {
    state.volume = clamp(volumeInput.value, 0, 100);
    volumeInput.value = String(state.volume);
    if (volumeOutput) volumeOutput.textContent = String(state.volume);
    if (master && context) master.gain.setTargetAtTime(state.volume / 100, context.currentTime, 0.01);
    save();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });

  window.addEventListener("site:language", updateLabels);

  if (tempoInput) tempoInput.value = String(state.bpm);
  if (tempoOutput) tempoOutput.textContent = String(state.bpm);
  if (volumeInput) volumeInput.value = String(state.volume);
  if (volumeOutput) volumeOutput.textContent = String(state.volume);
  buildGrid();
  setPlayingUI();
  setStatus("sequencer.ready");
}
