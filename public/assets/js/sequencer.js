const root = document.querySelector("[data-sequencer]");

if (root) {
  const STORAGE_KEY = "personal-site-loop-studio-v3";
  const LEGACY_STORAGE_KEY = "personal-site-loop-studio-v2";
  const STEPS = 16;

  const LANE_TRACKS = {
    drums: [
      { id: "drum:kick", pad: "kick", key: "seq.kick" },
      { id: "drum:snare", pad: "snare", key: "seq.snare" },
      { id: "drum:closed-hat", pad: "closed-hat", key: "seq.closedHat" },
      { id: "drum:open-hat", pad: "open-hat", key: "seq.openHat" },
      { id: "drum:low-tom", pad: "low-tom", key: "seq.lowTom" },
      { id: "drum:high-tom", pad: "high-tom", key: "seq.highTom" },
      { id: "drum:crash", pad: "crash-1", key: "seq.crash" },
      { id: "drum:ride", pad: "ride", key: "seq.ride" },
    ],
    piano: [
      { id: "piano:Em", label: "Em", midis: [52, 55, 59, 64] },
      { id: "piano:G", label: "G", midis: [55, 59, 62, 67] },
      { id: "piano:D", label: "D", midis: [62, 66, 69, 74] },
      { id: "piano:C", label: "C", midis: [60, 64, 67, 72] },
      { id: "piano:Am", label: "Am", midis: [57, 60, 64, 69] },
      { id: "piano:F", label: "F", midis: [53, 57, 60, 65] },
      { id: "piano:Dm", label: "Dm", midis: [62, 65, 69, 74] },
      { id: "piano:E", label: "E", midis: [52, 56, 59, 64] },
      { id: "piano:A", label: "A", midis: [57, 61, 64, 69] },
      { id: "piano:B", label: "B", midis: [59, 63, 66, 71] },
      { id: "piano:Bm", label: "Bm", midis: [59, 62, 66, 71] },
      { id: "piano:Cm", label: "Cm", midis: [60, 63, 67, 72] },
      { id: "piano:Fm", label: "Fm", midis: [53, 56, 60, 65] },
      { id: "piano:Gm", label: "Gm", midis: [55, 58, 62, 67] },
      { id: "piano:F#", label: "F#", midis: [54, 58, 61, 66] },
      { id: "piano:F#m", label: "F#m", midis: [54, 57, 61, 66] },
      { id: "piano:G#", label: "G#", midis: [56, 60, 63, 68] },
      { id: "piano:G#m", label: "G#m", midis: [56, 59, 63, 68] },
      { id: "piano:A#", label: "A#", midis: [58, 62, 65, 70] },
      { id: "piano:A#m", label: "A#m", midis: [58, 61, 65, 70] },
      { id: "piano:C#", label: "C#", midis: [61, 65, 68, 73] },
      { id: "piano:C#m", label: "C#m", midis: [61, 64, 68, 73] },
      { id: "piano:D#", label: "D#", midis: [63, 67, 70, 75] },
      { id: "piano:D#m", label: "D#m", midis: [63, 66, 70, 75] },
    ],
    guitar: [
      { id: "guitar:Em", label: "Em", frets: [0, 2, 2, 0, 0, 0] },
      { id: "guitar:G", label: "G", frets: [3, 2, 0, 0, 0, 3] },
      { id: "guitar:D", label: "D", frets: [null, null, 0, 2, 3, 2] },
      { id: "guitar:C", label: "C", frets: [null, 3, 2, 0, 1, 0] },
      { id: "guitar:Am", label: "Am", frets: [null, 0, 2, 2, 1, 0] },
      { id: "guitar:E5", label: "E5", frets: [0, 2, 2, null, null, null] },
    ],
  };

  const allTracks = [...LANE_TRACKS.drums, ...LANE_TRACKS.piano, ...LANE_TRACKS.guitar];

  const grid = root.querySelector("[data-seq-grid]");
  const playButton = root.querySelector("[data-seq-play]");
  const playLabel = root.querySelector("[data-seq-play-label]");
  const playIcon = root.querySelector("[data-seq-play-icon]");
  const clearButton = root.querySelector("[data-seq-clear]");
  const clearAllButton = root.querySelector("[data-seq-clear-all]");
  const tempoInput = root.querySelector("[data-seq-tempo]");
  const tempoOutput = root.querySelector("[data-seq-tempo-output]");
  const volumeInput = root.querySelector("[data-seq-volume]");
  const volumeOutput = root.querySelector("[data-seq-volume-output]");
  const status = root.querySelector("[data-seq-status]");
  const laneButtons = [...root.querySelectorAll("[data-seq-lane]")];
  const guitarModeBar = root.querySelector("[data-seq-guitar-mode]");
  const guitarToneButtons = [...root.querySelectorAll("[data-seq-guitar-tone]")];
  const openButton = document.querySelector("[data-sequencer-open]");
  const closeButton = root.querySelector("[data-sequencer-close]");
  let lastFocus = null;

  const defaultPattern = () => ({
    "drum:kick": [0, 8],
    "drum:snare": [4, 12],
    "drum:closed-hat": [0, 2, 4, 6, 8, 10, 12, 14],
    "drum:open-hat": [],
    "drum:low-tom": [],
    "drum:high-tom": [],
    "drum:crash": [0],
    "drum:ride": [],
    "piano:Em": [0],
    "piano:G": [4],
    "piano:D": [8],
    "piano:C": [12],
    "guitar:Em": [0],
    "guitar:G": [4],
    "guitar:D": [8],
    "guitar:C": [12],
    "guitar:Am": [],
    "guitar:E5": [],
  });

  const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || min));
  const t = (key, replacements = {}) => {
    let value = window.siteText?.(key) ?? key;
    for (const [name, replacement] of Object.entries(replacements)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
    return value;
  };

  function trackDisplayName(track) {
    return track.key ? t(track.key) : track.label;
  }

  function normalizePattern(value) {
    const pattern = {};
    for (const track of allTracks) {
      const source = value && Array.isArray(value[track.id]) ? value[track.id] : [];
      pattern[track.id] = [...new Set(source.filter((step) => Number.isInteger(step) && step >= 0 && step < STEPS))].sort((a, b) => a - b);
    }
    return pattern;
  }

  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved) {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) ?? "null");
      if (legacy?.pattern) {
        saved = {
          ...legacy,
          pattern: { ...defaultPattern(), ...legacy.pattern },
        };
      }
    }
  } catch {
    saved = null;
  }

  const state = {
    lane: "drums",
    guitarTone: ["acoustic", "electric", "distortion"].includes(saved?.guitarTone) ? saved.guitarTone : "acoustic",
    pattern: normalizePattern(saved?.pattern ?? defaultPattern()),
    bpm: clamp(saved?.bpm ?? 104, 60, 180),
    volume: clamp(saved?.volume ?? 72, 0, 100),
    playing: false,
  };

  let schedulerTimer;
  let nextStepTime = 0;
  let currentStep = 0;
  let uiTimers = [];
  let stepButtons = [];

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        pattern: state.pattern,
        guitarTone: state.guitarTone,
        bpm: state.bpm,
        volume: state.volume,
      }));
    } catch {
      // Pattern still applies for the current visit.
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

  function updateLaneBadges() {
    for (const lane of Object.keys(LANE_TRACKS)) {
      const count = LANE_TRACKS[lane].reduce((sum, track) => sum + (state.pattern[track.id]?.length ?? 0), 0);
      const badge = root.querySelector(`[data-lane-count="${lane}"]`);
      if (badge) badge.textContent = String(count);
    }
  }

  function updateStepButton(button) {
    const step = Number(button.dataset.step);
    const on = state.pattern[button.dataset.track]?.includes(step) ?? false;
    button.classList.toggle("is-on", on);
    button.setAttribute("aria-pressed", String(on));
  }

  function updateLabels() {
    const tracks = LANE_TRACKS[state.lane] ?? LANE_TRACKS.drums;
    grid?.querySelectorAll("[data-track-label]").forEach((label) => {
      const track = tracks.find((item) => item.id === label.dataset.trackLabel);
      if (track) label.textContent = trackDisplayName(track);
    });
    stepButtons.forEach((button) => {
      const track = tracks.find((item) => item.id === button.dataset.track);
      const step = Number(button.dataset.step) + 1;
      if (track) button.setAttribute("aria-label", `${trackDisplayName(track)} · ${t("sequencer.step", { step })}`);
    });
    setPlayingUI();
    if (state.playing) setStatus("sequencer.playing", { bpm: state.bpm });
  }

  function buildGrid() {
    if (!grid) return;
    const tracks = LANE_TRACKS[state.lane] ?? LANE_TRACKS.drums;
    grid.replaceChildren();
    grid.setAttribute("role", "group");
    grid.dataset.lane = state.lane;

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
      label.textContent = trackDisplayName(track);
      row.append(label);

      for (let step = 0; step < STEPS; step += 1) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `step-button${step % 4 === 0 ? " is-beat" : ""}`;
        button.dataset.track = track.id;
        button.dataset.step = String(step);
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `${trackDisplayName(track)} · ${t("sequencer.step", { step: step + 1 })}`);
        row.append(button);
      }
      grid.append(row);
    }

    stepButtons = [...grid.querySelectorAll(".step-button")];
    stepButtons.forEach(updateStepButton);
    updateLaneBadges();
  }

  function selectLane(lane) {
    if (!LANE_TRACKS[lane]) return;
    state.lane = lane;
    laneButtons.forEach((btn) => {
      const active = btn.dataset.seqLane === lane;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    if (guitarModeBar) guitarModeBar.hidden = lane !== "guitar";
    buildGrid();
  }

  function syncGuitarToneUi() {
    guitarToneButtons.forEach((btn) => {
      const active = btn.dataset.seqGuitarTone === state.guitarTone;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function clearCurrentStep() {
    stepButtons.forEach((button) => button.classList.remove("is-current"));
  }

  function showStep(step) {
    stepButtons.forEach((button) => {
      button.classList.toggle("is-current", Number(button.dataset.step) === step);
    });
  }

  function scheduleStep(ctx, step, time) {
    const vol = Math.max(0.02, state.volume / 100);
    const stepDuration = 60 / state.bpm / 4;
    const engine = window.studioAudio;

    if (engine) {
      for (const track of LANE_TRACKS.drums) {
        if (state.pattern[track.id]?.includes(step)) {
          engine.playDrum(track.pad, vol * 0.9, time);
        }
      }
      for (const track of LANE_TRACKS.piano) {
        if (state.pattern[track.id]?.includes(step)) {
          engine.playPianoChord(track.midis, Math.max(0.36, stepDuration * 3.4), vol * 0.62, time);
        }
      }
      const preset = state.guitarTone === "acoustic" ? "acoustic" : "electric";
      const distorted = state.guitarTone === "distortion";
      for (const track of LANE_TRACKS.guitar) {
        if (state.pattern[track.id]?.includes(step)) {
          engine.playGuitarChord(track.frets, preset, distorted, vol * 0.16, time);
        }
      }
    }

    const delay = Math.max(0, (time - ctx.currentTime) * 1000);
    uiTimers.push(window.setTimeout(() => showStep(step), delay));
  }

  async function start() {
    const ctx = await window.studioAudio?.ensureContext();
    if (!ctx) {
      setStatus("sequencer.audioError");
      return;
    }
    state.playing = true;
    currentStep = 0;
    nextStepTime = ctx.currentTime + 0.06;

    const tick = () => {
      while (nextStepTime < ctx.currentTime + 0.12) {
        scheduleStep(ctx, currentStep, nextStepTime);
        nextStepTime += 60 / state.bpm / 4;
        currentStep = (currentStep + 1) % STEPS;
      }
    };

    tick();
    schedulerTimer = window.setInterval(tick, 25);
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

  function openDrawer() {
    if (!root.hidden) {
      closeDrawer();
      return;
    }
    lastFocus = document.activeElement;
    root.hidden = false;
    document.body.dataset.loopOpen = "true";
    document.documentElement.classList.add("has-drawer");
    openButton?.classList.add("is-active");
    openButton?.setAttribute("aria-expanded", "true");
    // Frame the full 3D stage on the left while Loop Studio opens beside it
    window.dispatchEvent(new CustomEvent("studio:instrument", {
      detail: { instrument: "overview", action: "select" },
    }));
    closeButton?.focus();
  }

  function closeDrawer() {
    if (root.hidden) return;
    stop();
    root.hidden = true;
    delete document.body.dataset.loopOpen;
    document.documentElement.classList.remove("has-drawer");
    openButton?.classList.remove("is-active");
    openButton?.setAttribute("aria-expanded", "false");
    window.dispatchEvent(new CustomEvent("studio:instrument", {
      detail: { instrument: document.body.dataset.activeInstrument || "overview", action: "select" },
    }));
    if (lastFocus instanceof HTMLElement) lastFocus.focus();
    else openButton?.focus();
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
    updateLaneBadges();
    save();
  }

  grid?.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest(".step-button") : null;
    if (button) toggleStep(button);
  });

  grid?.addEventListener("keydown", (event) => {
    const button = event.target instanceof Element ? event.target.closest(".step-button") : null;
    if (!button) return;
    const tracks = LANE_TRACKS[state.lane] ?? LANE_TRACKS.drums;
    const trackIndex = tracks.findIndex((item) => item.id === button.dataset.track);
    const step = Number(button.dataset.step);
    let nextTrack = trackIndex;
    let nextStep = step;
    if (event.key === "ArrowRight") nextStep = (step + 1) % STEPS;
    else if (event.key === "ArrowLeft") nextStep = (step - 1 + STEPS) % STEPS;
    else if (event.key === "ArrowDown") nextTrack = (trackIndex + 1) % tracks.length;
    else if (event.key === "ArrowUp") nextTrack = (trackIndex - 1 + tracks.length) % tracks.length;
    else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      toggleStep(button);
      return;
    } else return;

    event.preventDefault();
    const target = grid.querySelector(`.step-button[data-track="${tracks[nextTrack].id}"][data-step="${nextStep}"]`);
    target?.focus();
  });

  laneButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectLane(btn.dataset.seqLane));
  });

  guitarToneButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.guitarTone = btn.dataset.seqGuitarTone;
      syncGuitarToneUi();
      save();
    });
  });

  playButton?.addEventListener("click", () => {
    if (state.playing) stop();
    else start();
  });

  clearButton?.addEventListener("click", () => {
    const tracks = LANE_TRACKS[state.lane] ?? LANE_TRACKS.drums;
    for (const track of tracks) state.pattern[track.id] = [];
    stepButtons.forEach(updateStepButton);
    updateLaneBadges();
    save();
    setStatus("sequencer.cleared");
  });

  clearAllButton?.addEventListener("click", () => {
    for (const track of allTracks) state.pattern[track.id] = [];
    stepButtons.forEach(updateStepButton);
    updateLaneBadges();
    save();
    setStatus("sequencer.cleared");
  });

  tempoInput?.addEventListener("input", () => {
    state.bpm = clamp(tempoInput.value, 60, 180);
    if (tempoOutput) tempoOutput.textContent = String(state.bpm);
    if (state.playing) setStatus("sequencer.playing", { bpm: state.bpm });
    save();
  });

  volumeInput?.addEventListener("input", () => {
    state.volume = clamp(volumeInput.value, 0, 100);
    if (volumeOutput) volumeOutput.textContent = String(state.volume);
    save();
  });

  openButton?.addEventListener("click", openDrawer);
  closeButton?.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !root.hidden) closeDrawer();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("site:language", updateLabels);

  if (tempoInput) tempoInput.value = String(state.bpm);
  if (tempoOutput) tempoOutput.textContent = String(state.bpm);
  if (volumeInput) volumeInput.value = String(state.volume);
  if (volumeOutput) volumeOutput.textContent = String(state.volume);

  syncGuitarToneUi();
  selectLane("drums");
  setPlayingUI();
}
