const PAUSED_KEY = "personal-site-bgm-paused";
const MUTED_KEY = "personal-site-bgm-muted";
const VOLUME_KEY = "personal-site-bgm-volume";

function readStorage(storage, key, fallback) {
  try {
    const val = storage.getItem(key);
    return val === null ? fallback : val;
  } catch {
    return fallback;
  }
}

function writeStorage(storage, key, value) {
  try {
    storage.setItem(key, String(value));
  } catch {
    // Preference still applies for the current visit.
  }
}

export function initializeBgPlayer() {
  const widget = document.querySelector("[data-bgm-widget]");
  if (!widget) return;

  const audio = widget.querySelector("[data-bgm-audio]");
  const toggleBtn = widget.querySelector("[data-bgm-toggle]");
  const volumeInput = widget.querySelector("[data-bgm-volume]");
  const muteBtn = widget.querySelector("[data-bgm-mute]");
  if (!audio) return;

  const trackKey = widget.dataset.bgmTrack ?? "default";
  const trackGain = trackKey === "pets" ? 0.5 : 1;
  const timeKey = `personal-site-bgm-time:${trackKey}`;

  let userPaused = readStorage(localStorage, PAUSED_KEY, "0") === "1";
  let muted = readStorage(localStorage, MUTED_KEY, "0") === "1";
  let volume = Math.min(100, Math.max(0, Number(readStorage(localStorage, VOLUME_KEY, "35")) || 35));
  let waitingForGesture = false;

  const applyVolume = () => {
    audio.volume = (volume / 100) * trackGain;
    audio.muted = muted || volume === 0;
    if (volumeInput) volumeInput.value = String(volume);
    if (muteBtn) {
      muteBtn.setAttribute("aria-pressed", String(audio.muted));
      muteBtn.textContent = audio.muted ? "×" : "♪";
    }
  };

  const syncUi = () => {
    const isPlaying = !audio.paused && !audio.ended;
    widget.classList.toggle("is-playing", isPlaying);
    widget.classList.toggle("is-muted", audio.muted);
    if (toggleBtn) toggleBtn.setAttribute("aria-pressed", String(isPlaying));
  };

  const persistTime = () => {
    if (Number.isFinite(audio.currentTime) && audio.currentTime > 0) {
      writeStorage(sessionStorage, timeKey, audio.currentTime.toFixed(2));
    }
  };

  const restoreTime = () => {
    const saved = Number(readStorage(sessionStorage, timeKey, "0"));
    if (Number.isFinite(saved) && saved > 0.2) {
      try {
        if (Number.isFinite(audio.duration) && saved < audio.duration - 1) {
          audio.currentTime = saved;
        }
      } catch {
        // Seek will apply after metadata is ready.
      }
    }
  };

  const tryPlay = () => {
    if (userPaused) return;
    const promise = audio.play();
    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          waitingForGesture = false;
          syncUi();
        })
        .catch(() => {
          // Autoplay blocked by browser policy; unlock smoothly on first gesture.
          waitingForGesture = true;
          syncUi();
        });
    }
  };

  const unlockOnGesture = (event) => {
    if (!waitingForGesture || userPaused) return;
    if (event.target instanceof Element && event.target.closest("[data-bgm-toggle]")) return;
    waitingForGesture = false;
    tryPlay();
  };

  audio.addEventListener("loadedmetadata", restoreTime);
  audio.addEventListener("play", syncUi);
  audio.addEventListener("pause", syncUi);

  toggleBtn?.addEventListener("click", () => {
    if (audio.paused) {
      userPaused = false;
      waitingForGesture = false;
      writeStorage(localStorage, PAUSED_KEY, "0");
      audio.play().then(syncUi).catch(syncUi);
    } else {
      userPaused = true;
      waitingForGesture = false;
      writeStorage(localStorage, PAUSED_KEY, "1");
      persistTime();
      audio.pause();
      syncUi();
    }
  });

  volumeInput?.addEventListener("input", () => {
    volume = Math.min(100, Math.max(0, Number(volumeInput.value) || 0));
    if (volume > 0 && muted) {
      muted = false;
      writeStorage(localStorage, MUTED_KEY, "0");
    }
    writeStorage(localStorage, VOLUME_KEY, volume);
    applyVolume();
    syncUi();
  });

  muteBtn?.addEventListener("click", () => {
    muted = !muted;
    writeStorage(localStorage, MUTED_KEY, muted ? "1" : "0");
    applyVolume();
    syncUi();
  });

  window.addEventListener("pointerdown", unlockOnGesture, { passive: true });
  window.addEventListener("keydown", unlockOnGesture, { passive: true });
  window.addEventListener("pagehide", persistTime);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) persistTime();
  });

  applyVolume();
  restoreTime();
  syncUi();
  if (!userPaused) tryPlay();
}
