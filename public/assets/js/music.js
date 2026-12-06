import { createCarousel } from "./carousel.js";

const page = document.querySelector(".page-music");
const shelf = document.querySelector("[data-cassette-carousel]");
const trackElement = document.querySelector("[data-cassette-track]");
const loadButton = document.querySelector("[data-spotify-load]");
const frame = document.querySelector("[data-spotify-frame]");
const closeDockButton = document.querySelector("[data-spotify-close]");
const controllerElement = document.querySelector("[data-spotify-controller]");
const nowTitle = document.querySelector("[data-now-title]");
const nowArtist = document.querySelector("[data-now-artist]");
const nowStatus = document.querySelector("[data-now-status]");
const nowVisual = document.querySelector("[data-now-visual]");
const progressBar = document.querySelector("[data-music-progress]");
const musicMeta = document.querySelector("[data-music-meta]");
const waveCanvas = document.querySelector("[data-music-wave]");
const queueList = document.querySelector("[data-track-queue]");
const playButton = document.querySelector("[data-playback-toggle]");
const previousButton = document.querySelector("[data-playback-prev]");
const nextButton = document.querySelector("[data-playback-next]");

const t = (key) => window.siteText?.(key) ?? key;

if (page && shelf && trackElement) {
  const cassettes = [...trackElement.querySelectorAll("[data-cassette]")];
  const queueItems = [...(queueList?.querySelectorAll("[data-queue-index]") ?? [])];
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const carousel = createCarousel({
    root: shelf,
    track: trackElement,
    previous: null,
    next: null,
    itemSelector: "[data-cassette]",
  });

  const embedUrl = loadButton?.dataset.spotifySrc ?? "";
  const playlistUri = (() => {
    const match = embedUrl.match(/\/(playlist|album|track)\/([A-Za-z0-9]+)/);
    return match ? `spotify:${match[1]}:${match[2]}` : "";
  })();

  let apiPromise;
  let controller;
  let controllerReady = false;
  let activeIndex = -1;
  let playing = false;
  let loading = false;
  let currentEnergy = 0.62;
  let currentBpm = 116;
  let trackProgress = 0;

  const publishMusicState = () => {
    const cassette = activeIndex >= 0 ? cassettes[activeIndex] : null;
    const energy = Number(cassette?.dataset.trackEnergy) || currentEnergy;
    const bpm = Number(cassette?.dataset.trackBpm) || currentBpm;
    currentEnergy = energy;
    currentBpm = bpm;
    // Dynamic phrase envelope swells through middle choruses when Spotify reports position
    const phraseBoost = playing ? (0.86 + Math.sin(trackProgress * Math.PI) * 0.24) : 0.22;
    const intensity = Math.max(0.12, Math.min(1.0, playing ? energy * phraseBoost : 0.16));
    page.style.setProperty("--music-beat-dur", `${(60 / bpm).toFixed(3)}s`);
    page.style.setProperty("--music-energy", energy.toFixed(2));
    if (progressBar) {
      progressBar.style.width = `${Math.round(trackProgress * 100)}%`;
    }
    if (musicMeta) {
      musicMeta.textContent = playing ? `${bpm} BPM · ${Math.round(energy * 100)}%` : "STEREO / PIXEL";
    }
    window.musicIntensityState = {
      playing,
      energy,
      bpm,
      progress: trackProgress,
      intensity,
    };
    window.dispatchEvent(new CustomEvent("studio:playback", {
      detail: {
        playing,
        uri: cassette?.dataset.trackUri ?? "",
        energy,
        bpm,
        intensity,
      },
    }));
  };

  const updateCassetteLabels = () => {
    for (const cassette of cassettes) {
      cassette.setAttribute("aria-label", t("music.playTrack")
        .replace("{title}", cassette.dataset.trackTitle ?? "")
        .replace("{artist}", cassette.dataset.trackArtist ?? ""));
    }
  };

  const setStatus = (message) => {
    if (nowStatus) nowStatus.textContent = message;
  };

  const setControls = (enabled) => {
    for (const button of [playButton, previousButton, nextButton]) {
      if (button) button.disabled = !enabled;
    }
  };

  const setPlaying = (value) => {
    playing = Boolean(value);
    if (playButton) {
      const label = playButton.querySelector("[data-i18n]");
      if (label) {
        label.dataset.i18n = playing ? "music.pause" : "music.play";
        label.textContent = t(playing ? "music.pause" : "music.play");
      }
      playButton.setAttribute("aria-pressed", String(playing));
    }
    cassettes.forEach((cassette) => cassette.classList.toggle("is-playing", playing && Number(cassette.dataset.trackIndex) === activeIndex));
    page.classList.toggle("is-playing", playing);
    nowVisual?.classList.toggle("is-playing", playing);
    publishMusicState();
  };

  // Real-time 2D pixel vertical-bar wave visualizer driven by track energy & BPM
  if (waveCanvas) {
    const ctx = waveCanvas.getContext("2d", { alpha: true });
    if (ctx) {
      const W = 160;
      const H = 36;
      waveCanvas.width = W;
      waveCanvas.height = H;
      ctx.imageSmoothingEnabled = false;
      let waveHover = 0;
      let waveRaf = 0;

      const fxAllowed = () => document.documentElement.dataset.fx !== "off" && !reducedMotion;

      const drawWave = (time) => {
        if (fxAllowed()) waveRaf = window.requestAnimationFrame(drawWave);
        else waveRaf = 0;
        const tSec = time * 0.001;
        waveHover = Math.max(0, waveHover - 0.04);
        ctx.clearRect(0, 0, W, H);

        // Subtle center baseline
        ctx.fillStyle = "rgba(236, 231, 220, 0.12)";
        ctx.fillRect(0, Math.floor(H / 2), W, 1);

        const live = window.musicIntensityState;
        const isLive = Boolean(playing || live?.playing);
        const activeEnergy = live?.energy ?? currentEnergy;
        const activeBpm = live?.bpm ?? currentBpm;
        const beatHz = activeBpm / 60;
        const beatPulse = isLive ? Math.pow((Math.sin(tSec * beatHz * Math.PI * 2) + 1) * 0.5, 2) : 0;
        const dynamicLevel = isLive
          ? (0.34 + activeEnergy * 0.54 + beatPulse * activeEnergy * 0.28)
          : (0.14 + waveHover * 0.28);
        const speed = isLive ? (2.1 + (activeBpm / 60) * 1.45) : 1.25;
        const midY = H / 2;

        // Vertically scaling pixel rectangle columns forming a flowing wave
        const cols = 32;
        const colStep = W / cols;
        for (let i = 0; i < cols; i += 1) {
          const x = Math.round(i * colStep) + 1;
          const norm = i / (cols - 1);
          const env = 0.25 + 0.75 * Math.sin(norm * Math.PI);
          const harmonic = (Math.sin(i * 0.42 + tSec * speed) * 0.58 + Math.cos(i * 0.85 - tSec * speed * 1.35) * 0.42 + 1) * 0.5;
          const barHalf = Math.max(1, Math.round((1.5 + harmonic * 15 * dynamicLevel) * env));
          const color = isLive
            ? (barHalf > 11 ? "#e05a4f" : i % 3 === 0 ? "#e2b04a" : i % 3 === 1 ? "#4ec4a8" : "#5494e8")
            : (i % 2 === 0 ? "#505a70" : "#7a705a");
          ctx.fillStyle = color;
          ctx.fillRect(x, Math.round(midY - barHalf), 3, barHalf * 2);
          if (isLive && barHalf > 7) {
            ctx.fillStyle = "#f5efe2";
            ctx.fillRect(x, Math.round(midY - barHalf) - 1, 3, 1);
          }
        }
      };

      cassettes.forEach((cassette) => {
        cassette.addEventListener("pointerenter", () => {
          waveHover = Number(cassette.dataset.trackEnergy) || 0.7;
        }, { passive: true });
      });
      const syncWave = () => {
        if (fxAllowed() && !waveRaf) waveRaf = window.requestAnimationFrame(drawWave);
        else if (!fxAllowed()) {
          window.cancelAnimationFrame(waveRaf);
          waveRaf = 0;
          drawWave(1200);
        }
      };
      window.addEventListener("site:fx", syncWave);
      syncWave();
    }
  }

  const setActive = (index) => {
    activeIndex = index;
    const cassette = cassettes[index];
    cassettes.forEach((item) => {
      item.classList.toggle("is-active", item === cassette);
      item.setAttribute("aria-current", item === cassette ? "true" : "false");
    });
    queueItems.forEach((item) => {
      item.classList.toggle("is-active", Number(item.dataset.queueIndex) === index);
    });
    if (cassette) {
      if (nowTitle) {
        nowTitle.removeAttribute("data-i18n");
        nowTitle.textContent = cassette.dataset.trackTitle ?? "";
      }
      if (nowArtist) {
        nowArtist.removeAttribute("data-i18n");
        nowArtist.textContent = cassette.dataset.trackArtist ?? "";
      }
      currentEnergy = Number(cassette.dataset.trackEnergy) || 0.65;
      currentBpm = Number(cassette.dataset.trackBpm) || 116;
      trackProgress = 0;
      publishMusicState();
      carousel?.scrollToItem(cassette);
    }
  };

  const loadApi = () => {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = loadButton?.dataset.iframeApiUrl ?? "https://open.spotify.com/embed/iframe-api/v1";
      script.async = true;
      script.onerror = () => reject(new Error("Spotify iFrame API failed to load"));
      window.onSpotifyIframeApiReady = (api) => resolve(api);
      document.head.append(script);
    });
    return apiPromise;
  };

  const createController = (api, uri) => new Promise((resolve, reject) => {
    if (!controllerElement) {
      reject(new Error("Missing Spotify controller element"));
      return;
    }
    let settled = false;
    const finish = (instance) => {
      if (settled) return;
      settled = true;
      controllerReady = true;
      resolve(instance);
    };
    api.createController(controllerElement, {
      uri,
      width: "100%",
      height: "152",
      theme: "dark",
    }, (instance) => {
      const readyTimeout = window.setTimeout(() => finish(instance), 2600);
      instance.addListener("ready", () => {
        window.clearTimeout(readyTimeout);
        finish(instance);
      });
      instance.addListener("playback_update", (event) => {
        const data = event?.data ?? {};
        if (Number.isFinite(data.position) && Number.isFinite(data.duration) && data.duration > 0) {
          trackProgress = Math.max(0, Math.min(1, data.position / data.duration));
        }
        setPlaying(!data.isPaused);
        if (data.isPaused) setStatus(t("music.paused"));
        else setStatus(t("music.playing"));
      });
    });
  });

  const showFallback = (trackUri = "") => {
    if (!frame || !controllerElement) return;
    frame.hidden = false;
    controllerElement.replaceChildren();
    const iframe = document.createElement("iframe");
    const trackMatch = String(trackUri).match(/^spotify:track:([A-Za-z0-9]{22})$/);
    iframe.src = trackMatch
      ? `https://open.spotify.com/embed/track/${trackMatch[1]}?utm_source=generator&theme=0`
      : embedUrl;
    iframe.title = t("music.playerTitle");
    iframe.dataset.spotifyEmbed = "";
    iframe.loading = "lazy";
    iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    iframe.height = "152";
    controllerElement.append(iframe);
    setStatus(t("music.fallback"));
    setControls(false);
  };

  const ensureController = async (uri) => {
    if (!frame) throw new Error("Missing Spotify dock");
    frame.hidden = false;
    if (!controller) {
      const api = await loadApi();
      controller = await createController(api, uri);
      setControls(true);
    } else if (uri) {
      controller.loadUri(uri);
    }
    return controller;
  };

  const playIndex = async (index) => {
    const cassette = cassettes[index];
    if (!cassette || loading) return;
    const uri = cassette.dataset.trackUri ?? "";
    setActive(index);
    // When controller is already ready, invoke loadUri + play synchronously to keep browser autoplay gesture!
    if (controller && controllerReady) {
      frame.hidden = false;
      try {
        controller.loadUri(uri);
        controller.play();
        setPlaying(true);
        setStatus(t("music.playing"));
        return;
      } catch {
        // Fall through to full re-init / embed fallback below.
      }
    }
    loading = true;
    setStatus(t("music.loading"));
    try {
      await ensureController(uri);
      controller.play();
      setPlaying(true);
      setStatus(t("music.playing"));
    } catch {
      setStatus(t("music.playerError"));
      showFallback(uri);
    } finally {
      loading = false;
    }
  };

  queueItems.forEach((item) => {
    const idx = Number(item.dataset.queueIndex);
    if (!Number.isInteger(idx)) return;
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.addEventListener("click", () => playIndex(idx));
    item.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      playIndex(idx);
    });
  });

  closeDockButton?.addEventListener("click", () => {
    if (frame) frame.hidden = true;
  });

  cassettes.forEach((cassette, index) => {
    cassette.addEventListener("click", (event) => {
      event.preventDefault();
      playIndex(index);
    });

    if (!finePointer || reducedMotion) return;
    let frame = 0;
    cassette.addEventListener("pointermove", (event) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const rect = cassette.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        cassette.style.setProperty("--ry", `${x * 16}deg`);
        cassette.style.setProperty("--rx", `${-y * 11}deg`);
      });
    }, { passive: true });
    cassette.addEventListener("pointerleave", () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      cassette.style.removeProperty("--ry");
      cassette.style.removeProperty("--rx");
    });
  });

  loadButton?.addEventListener("click", async () => {
    if (loading) return;
    loading = true;
    setStatus(t("music.loading"));
    try {
      await ensureController(playlistUri);
      setStatus(t("music.playerReady"));
      setControls(true);
    } catch {
      setStatus(t("music.playerError"));
      showFallback();
    } finally {
      loading = false;
    }
  });

  playButton?.addEventListener("click", async () => {
    if (!controller) {
      if (cassettes[0]) await playIndex(0);
      return;
    }
    try {
      if (typeof controller.togglePlay === "function") controller.togglePlay();
      else if (playing) await controller.pause();
      else await controller.play();
    } catch {
      setStatus(t("music.playerError"));
    }
  });

  previousButton?.addEventListener("click", () => {
    if (!cassettes.length) return;
    const nextIndex = activeIndex > 0 ? activeIndex - 1 : cassettes.length - 1;
    playIndex(nextIndex);
  });

  nextButton?.addEventListener("click", () => {
    if (!cassettes.length) return;
    const nextIndex = activeIndex >= 0 && activeIndex < cassettes.length - 1 ? activeIndex + 1 : 0;
    playIndex(nextIndex);
  });

  window.addEventListener("site:language", () => {
    updateCassetteLabels();
    if (!controller) return;
    setStatus(t(playing ? "music.playing" : "music.paused"));
    setPlaying(playing);
  });

  updateCassetteLabels();
  setControls(false);
}
