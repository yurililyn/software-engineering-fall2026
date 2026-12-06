const canvas = document.querySelector("[data-landscape-canvas]");

function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function effectsEnabled() {
  return document.documentElement.dataset.fx !== "off" && !reducedMotion();
}

const PALETTES = {
  sunset: {
    sky: ["#16192b", "#222340", "#392e4f", "#5e3b59", "#8c4d5e", "#ba6c5c", "#d89a6a", "#e8c58b"],
    orb: "#faf0cc",
    orbGlow: "rgba(232, 192, 125, 0.13)",
    cloudLight: "#f0d3ad",
    cloudMain: "#dfa985",
    cloudShade: "#7c4b62",
    snowLit: "#f2d6b6",
    alpine: "#4e395c",
    farMountain: "#3c2e4f",
    haze: "rgba(224, 166, 128, 0.14)",
    midMountain: "#28213b",
    nearMountain: "#1a172b",
    tree: "#10111f",
    water: ["#3b2c4a", "#563b57", "#764d5e", "#523552", "#342442", "#1e1930"],
    waterReflect: "rgba(24, 18, 36, 0.22)",
    shimmer: "#efd4a0",
    windowGlow: "#f2ca7e",
    firefly: "#e5cb82",
    stars: 0.45,
  },
  night: {
    sky: ["#090d18", "#0e1526", "#141e36", "#1a2847", "#213359", "#283f6b", "#304b7a", "#385685"],
    orb: "#edf3fa",
    orbGlow: "rgba(158, 194, 216, 0.11)",
    cloudLight: "#557199",
    cloudMain: "#3c5478",
    cloudShade: "#1f2e47",
    snowLit: "#8aa7c7",
    alpine: "#26395c",
    farMountain: "#1e2e4d",
    haze: "rgba(130, 165, 205, 0.12)",
    midMountain: "#152138",
    nearMountain: "#0f1729",
    tree: "#090e1a",
    water: ["#14223b", "#1a2d4d", "#21395e", "#192a47", "#121f36", "#0b1324"],
    waterReflect: "rgba(8, 13, 25, 0.24)",
    shimmer: "#a7c8de",
    windowGlow: "#ebd08d",
    firefly: "#dcc782",
    stars: 0.95,
  },
  dawn: {
    sky: ["#1a2238", "#273352", "#394869", "#556180", "#7c7791", "#ad878c", "#d4a68e", "#ebd0a7"],
    orb: "#faf2da",
    orbGlow: "rgba(235, 210, 167, 0.13)",
    cloudLight: "#f7e6ce",
    cloudMain: "#e6cbb2",
    cloudShade: "#8a758a",
    snowLit: "#f5e3cc",
    alpine: "#555a7a",
    farMountain: "#444c6b",
    haze: "rgba(235, 206, 178, 0.16)",
    midMountain: "#2e3752",
    nearMountain: "#1e2438",
    tree: "#131826",
    water: ["#3b4563", "#565e7d", "#7b748a", "#535b78", "#353e59", "#21283d"],
    waterReflect: "rgba(24, 30, 48, 0.20)",
    shimmer: "#f0deb9",
    windowGlow: "#f5d796",
    firefly: "#a4c6db",
    stars: 0.32,
  },
};

function initializeLightbox() {
  const lightbox = document.querySelector("[data-photo-lightbox]");
  if (!lightbox) return;
  const img = lightbox.querySelector("[data-lightbox-img]");
  const title = lightbox.querySelector("[data-lightbox-title]");
  const prevButton = lightbox.querySelector("[data-lightbox-prev]");
  const nextButton = lightbox.querySelector("[data-lightbox-next]");
  const closeButtons = [...lightbox.querySelectorAll("[data-lightbox-close]")];
  const items = [...document.querySelectorAll("[data-photo-item]")];
  let activeIndex = 0;

  const showAt = (index) => {
    if (!items.length) return;
    activeIndex = (index + items.length) % items.length;
    const item = items[activeIndex];
    if (img) {
      img.src = item.dataset.photoSrc ?? "";
      img.alt = item.dataset.photoCaption ?? "";
    }
    if (title) title.textContent = item.dataset.photoCaption ?? "";
    if (prevButton) prevButton.disabled = items.length < 2;
    if (nextButton) nextButton.disabled = items.length < 2;
  };

  const close = () => {
    lightbox.hidden = true;
  };

  items.forEach((button, index) => {
    button.addEventListener("click", () => {
      lightbox.hidden = false;
      showAt(index);
    });
  });

  prevButton?.addEventListener("click", () => showAt(activeIndex - 1));
  nextButton?.addEventListener("click", () => showAt(activeIndex + 1));
  closeButtons.forEach((button) => button.addEventListener("click", close));
  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") close();
    else if (event.key === "ArrowLeft") showAt(activeIndex - 1);
    else if (event.key === "ArrowRight") showAt(activeIndex + 1);
  });

  const stripToggle = document.querySelector("[data-photo-strip-toggle]");
  const strip = document.querySelector("[data-photography-strip]");
  const syncToggleLabel = () => {
    if (!stripToggle || !strip) return;
    const isHidden = strip.hidden;
    stripToggle.setAttribute("aria-pressed", String(isHidden));
    stripToggle.dataset.i18n = isHidden ? "photography.showStrip" : "photography.hideStrip";
    stripToggle.textContent = window.siteText?.(stripToggle.dataset.i18n) ?? (isHidden ? "Show photos" : "Hide photos");
  };
  stripToggle?.addEventListener("click", () => {
    if (!strip) return;
    strip.hidden = !strip.hidden;
    syncToggleLabel();
  });
  window.addEventListener("site:language", syncToggleLabel);
}

initializeLightbox();

if (canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (ctx) {
    // Higher 480x270 pixel art canvas for finer distant panoramic scenery
    const W = 480;
    const H = 270;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    let mood = "sunset";
    try {
      const saved = localStorage.getItem("personal-site-landscape-mood");
      if (saved && PALETTES[saved]) mood = saved;
    } catch {
      // Default sunset mood applies when storage is unavailable.
    }

    const moodButtons = [...document.querySelectorAll("[data-mood]")];
    const applyMood = (nextMood) => {
      if (!PALETTES[nextMood]) return;
      mood = nextMood;
      moodButtons.forEach((button) => {
        const active = button.dataset.mood === mood;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      try {
        localStorage.setItem("personal-site-landscape-mood", mood);
      } catch {
        // Keep choice for current session.
      }
      render(performance.now());
    };

    moodButtons.forEach((button) => {
      button.addEventListener("click", () => applyMood(button.dataset.mood));
    });

    const stars = Array.from({ length: 92 }, (_, index) => ({
      x: (index * 67 + 19) % W,
      y: 5 + ((index * 37 + 11) % 98),
      phase: index * 1.17,
      cross: index % 11 === 0,
    }));

    const clouds = [
      { x: 22, y: 34, w: 54, h: 9, speed: 2.2, distant: false },
      { x: 148, y: 24, w: 68, h: 11, speed: 1.5, distant: false },
      { x: 292, y: 42, w: 58, h: 9, speed: 1.9, distant: false },
      { x: 405, y: 28, w: 46, h: 8, speed: 2.5, distant: false },
      { x: 78, y: 74, w: 44, h: 5, speed: 0.9, distant: true },
      { x: 235, y: 66, w: 52, h: 5, speed: 0.8, distant: true },
      { x: 365, y: 78, w: 40, h: 4, speed: 1.0, distant: true },
    ];

    const fireflies = Array.from({ length: 18 }, (_, index) => ({
      x: (index * 29 + 14) % W,
      y: 170 + ((index * 23) % 72),
      phase: index * 0.92,
    }));

    const birds = [
      { x: 64, y: 68, speed: 9.5, phase: 0 },
      { x: 75, y: 72, speed: 9.5, phase: 1.3 },
      { x: 85, y: 66, speed: 9.5, phase: 2.6 },
      { x: 290, y: 84, speed: 7.4, phase: 0.8 },
      { x: 299, y: 87, speed: 7.4, phase: 2.1 },
    ];

    // Precompute detailed distant alpine silhouette heights for sunlit snow facets & water reflection
    const alpineHeights = new Array(W);
    for (let x = 0; x < W; x += 1) {
      const peakA = Math.abs(Math.sin(x * 0.013 + 0.6)) * 46;
      const peakB = Math.abs(Math.cos(x * 0.029 + 1.9)) * 22;
      const crag = Math.sin(x * 0.085) * 4 + Math.cos(x * 0.14) * 2;
      const valleyDip = 1 - 0.36 * Math.exp(-(((x - 246) / 96) ** 2));
      alpineHeights[x] = Math.round(166 - Math.max(8, (peakA + peakB + crag) * valleyDip));
    }

    const drawMountainLayer = (baseY, amp, freqA, freqB, offset, color, horizonY, valleyX = 246) => {
      ctx.fillStyle = color;
      for (let x = 0; x < W; x += 2) {
        const valleyDip = 1 - 0.32 * Math.exp(-(((x - valleyX) / 115) ** 2));
        const ridge = (Math.sin(x * freqA + offset) * amp + Math.cos(x * freqB + offset * 1.6) * (amp * .46)) * valleyDip;
        const y = Math.round(baseY - Math.abs(ridge));
        ctx.fillRect(x, y, 2, horizonY - y + 4);
      }
    };

    const drawDistantPine = (x, baseY, height, sway, color) => {
      ctx.fillStyle = color;
      for (let row = 0; row < height; row += 1) {
        const ratio = row / height;
        const tier = (row % 4 === 0 && row > 3) ? -1 : 0;
        const half = Math.max(0, Math.round(ratio * (height * .32)) + tier);
        const shift = row < height * .42 ? sway : 0;
        ctx.fillRect(x - half + shift, baseY - height + row, half * 2 + 1, 1);
      }
    };

    const drawCloud = (cx, cy, w, h, light, main, shade, distant) => {
      const rx = Math.round(cx);
      const ry = Math.round(cy);
      if (distant) {
        ctx.fillStyle = main;
        ctx.fillRect(rx, ry + 1, w, Math.max(2, h - 2));
        ctx.fillStyle = light;
        ctx.fillRect(rx + 6, ry, Math.round(w * .62), 1);
        return;
      }
      ctx.fillStyle = shade;
      ctx.fillRect(rx + 3, ry + h - 3, w - 6, 3);
      ctx.fillStyle = main;
      ctx.fillRect(rx, ry + 3, w, h - 5);
      ctx.fillRect(rx + 7, ry + 1, Math.round(w * .52), h - 3);
      ctx.fillRect(rx + Math.round(w * .44), ry + 2, Math.round(w * .42), h - 4);
      ctx.fillStyle = light;
      ctx.fillRect(rx + 9, ry, Math.round(w * .44), 2);
      ctx.fillRect(rx + Math.round(w * .48), ry + 1, Math.round(w * .32), 2);
    };

    const render = (time) => {
      const p = PALETTES[mood] ?? PALETTES.sunset;
      const tSec = effectsEnabled() ? time * 0.001 : 12;
      const horizonY = 178;

      // 8-band pixel sky gradient with subtle dithering rows
      const bandHeight = Math.ceil(horizonY / p.sky.length);
      for (let index = 0; index < p.sky.length; index += 1) {
        const y = index * bandHeight;
        ctx.fillStyle = p.sky[index];
        ctx.fillRect(0, y, W, bandHeight + 1);
        if (index < p.sky.length - 1) {
          ctx.fillStyle = p.sky[index + 1];
          for (let dx = (index % 2) * 2; dx < W; dx += 4) {
            ctx.fillRect(dx, y + bandHeight - 2, 2, 1);
            if (dx % 8 === 0) ctx.fillRect(dx + 1, y + bandHeight - 4, 1, 1);
          }
        }
      }

      // Twinkling distant stars + occasional streaking shooting star
      for (const star of stars) {
        const twinkle = 0.4 + 0.6 * Math.sin(tSec * 2.1 + star.phase);
        ctx.globalAlpha = twinkle * p.stars;
        ctx.fillStyle = "#f2efe6";
        ctx.fillRect(star.x, star.y, 1, 1);
        if (star.cross && twinkle > 0.72) {
          ctx.globalAlpha = twinkle * p.stars * 0.55;
          ctx.fillRect(star.x - 1, star.y, 3, 1);
          ctx.fillRect(star.x, star.y - 1, 1, 3);
        }
      }
      const meteorCycle = tSec % 8.2;
      if (meteorCycle < 1.15) {
        const prog = meteorCycle / 1.15;
        const mx = Math.round(78 + prog * 190);
        const my = Math.round(18 + prog * 44);
        for (let tail = 0; tail < 7; tail += 1) {
          ctx.globalAlpha = Math.max(0, (1 - prog) * (0.76 - tail * 0.1));
          ctx.fillStyle = tail === 0 ? "#faf2da" : p.shimmer;
          ctx.fillRect(mx - tail * 3, my - tail, tail === 0 ? 2 : 1, 1);
        }
      }
      ctx.globalAlpha = 1;

      // Smaller, further-away Sun / Moon with circular pixel atmospheric halo
      const orbX = mood === "night" ? 356 : 246;
      const orbY = mood === "night" ? 48 : 114;
      const orbR = mood === "night" ? 9 : 13;
      const fillPixelCircle = (cx, cy, radius) => {
        for (let dy = -radius; dy <= radius; dy += 1) {
          const span = Math.floor(Math.sqrt(radius * radius - dy * dy));
          if (span > 0) ctx.fillRect(cx - span, cy + dy, span * 2, 1);
        }
      };
      ctx.fillStyle = p.orbGlow;
      fillPixelCircle(orbX, orbY, orbR + 15);
      fillPixelCircle(orbX, orbY, orbR + 8);
      fillPixelCircle(orbX, orbY, orbR + 3);
      ctx.fillStyle = p.orb;
      fillPixelCircle(orbX, orbY, orbR);
      if (mood === "night") {
        // Subtle crater pixels on distant moon
        ctx.fillStyle = "rgba(70, 95, 130, 0.28)";
        ctx.fillRect(orbX - 3, orbY - 2, 3, 2);
        ctx.fillRect(orbX + 2, orbY + 2, 2, 2);
      }

      // Layered drifting pixel clouds (near & high distant cirrus)
      for (const cloud of clouds) {
        const cx = ((cloud.x + tSec * cloud.speed) % (W + cloud.w + 26)) - cloud.w - 13;
        drawCloud(cx, cloud.y, cloud.w, cloud.h, p.cloudLight, p.cloudMain, p.cloudShade, cloud.distant);
      }

      // Tiny distant gliding birds across the alpine valley
      ctx.fillStyle = p.farMountain;
      for (const bird of birds) {
        const bx = Math.round(((bird.x + tSec * bird.speed) % (W + 40)) - 20);
        const flap = Math.sin(tSec * 6.5 + bird.phase) > 0 ? -1 : 1;
        ctx.fillRect(bx, bird.y, 1, 1);
        ctx.fillRect(bx - 1, bird.y + flap, 1, 1);
        ctx.fillRect(bx + 1, bird.y + flap, 1, 1);
      }

      // Layer 1: Ultra-distant snow-capped Alpine peaks with sunlit ridge faces
      for (let x = 0; x < W; x += 2) {
        const y = alpineHeights[x];
        ctx.fillStyle = p.alpine;
        ctx.fillRect(x, y, 2, horizonY - y + 4);
        // Sunlit snow / alpenglow highlight on high peaks facing the sun/moon
        if (y < 138) {
          const nextY = alpineHeights[Math.min(W - 1, x + 2)];
          const facingOrb = (x < orbX && nextY > y) || (x >= orbX && nextY < y);
          if (facingOrb) {
            ctx.fillStyle = p.snowLit;
            ctx.fillRect(x, y, 2, Math.min(11, 138 - y));
          }
        }
      }

      // Soft valley mist band separating distant alpine range from closer hills
      ctx.fillStyle = p.haze;
      ctx.fillRect(0, 152, W, 24);

      // Layer 2 & 3: Distant misty range + rolling mid-ground ridges
      drawMountainLayer(171, 24, 0.019, 0.044, 2.2, p.farMountain, horizonY, 242);
      ctx.fillStyle = p.haze;
      ctx.fillRect(0, 165, W, 14);
      drawMountainLayer(176, 15, 0.028, 0.062, 4.1, p.midMountain, horizonY, 248);
      drawMountainLayer(180, 9, 0.042, 0.088, 1.3, p.nearMountain, horizonY, 244);

      // Far lakeside peninsula with tiny distant lighthouse & village lights!
      ctx.fillStyle = p.nearMountain;
      ctx.fillRect(326, horizonY - 2, 64, 4);
      ctx.fillRect(334, horizonY - 4, 44, 2);
      // Tiny lighthouse tower
      ctx.fillStyle = p.tree;
      ctx.fillRect(342, horizonY - 12, 3, 10);
      ctx.fillStyle = p.cloudLight;
      ctx.fillRect(343, horizonY - 10, 1, 7);
      // Pulsing warm lantern pixel + delicate horizontal beam
      const beacon = 0.55 + 0.45 * Math.sin(tSec * 2.6);
      ctx.globalAlpha = beacon;
      ctx.fillStyle = p.windowGlow;
      ctx.fillRect(342, horizonY - 13, 3, 2);
      ctx.globalAlpha = beacon * 0.25;
      ctx.fillRect(345, horizonY - 13, 14, 1);
      ctx.fillRect(328, horizonY - 13, 14, 1);
      ctx.globalAlpha = 1;
      // Minuscule distant cottages with tiny warm flickering windows
      for (const [cx, cw, ch] of [[355, 6, 4], [364, 5, 3], [372, 7, 4]]) {
        ctx.fillStyle = p.tree;
        ctx.fillRect(cx, horizonY - ch - 2, cw, ch);
        ctx.fillStyle = p.windowGlow;
        ctx.globalAlpha = 0.72 + 0.28 * Math.sin(tSec * 1.9 + cx);
        ctx.fillRect(cx + 2, horizonY - ch, 1, 1);
        if (cw >= 6) ctx.fillRect(cx + 4, horizonY - ch, 1, 1);
        ctx.globalAlpha = 1;
      }

      // Expansive reflective alpine lake
      const waterH = H - horizonY;
      const waterBand = Math.ceil(waterH / p.water.length);
      for (let index = 0; index < p.water.length; index += 1) {
        ctx.fillStyle = p.water[index];
        ctx.fillRect(0, horizonY + index * waterBand, W, waterBand + 1);
      }

      // Smooth glassy mirrored mountain reflection in the calm lake (no pinstripes)
      ctx.fillStyle = p.waterReflect;
      for (let x = 0; x < W; x += 2) {
        const reflH = Math.max(4, Math.round((horizonY - alpineHeights[x]) * 0.42));
        const clampedH = Math.min(waterH - 6, reflH);
        const ripple = Math.round(Math.sin(tSec * 1.4 + x * 0.08) * 1);
        ctx.fillRect(x, horizonY, 2, clampedH);
        if (clampedH > 8) {
          ctx.fillRect(x + ripple, horizonY + clampedH, 2, 2);
        }
      }

      // Animated sun/moon shimmer reflection narrowing smoothly across the distant water
      for (let row = 0; row < waterH; row += 2) {
        const spread = Math.max(3, Math.round(24 - row * 0.2));
        const shift = Math.round(Math.sin(tSec * 2.5 + row * 0.36) * 3.5);
        ctx.globalAlpha = Math.max(0.14, 0.78 - row / waterH);
        ctx.fillStyle = p.shimmer;
        ctx.fillRect(orbX - Math.floor(spread / 2) + shift, horizonY + row + 1, spread, 1);
      }

      // Shimmering vertical reflections of the tiny distant lighthouse & village windows
      ctx.fillStyle = p.windowGlow;
      for (const lx of [343, 357, 366, 374]) {
        for (let r = 2; r < 18; r += 3) {
          ctx.globalAlpha = Math.max(0.08, 0.42 - r * 0.02);
          const jitter = Math.round(Math.sin(tSec * 3.2 + r + lx) * 1);
          ctx.fillRect(lx + jitter, horizonY + r, 1, 1);
        }
      }

      // Fine drifting horizontal water ripples
      ctx.fillStyle = p.shimmer;
      for (let r = 0; r < 15; r += 1) {
        const rx = Math.round(((r * 47 + tSec * (4 + (r % 3) * 1.8)) % (W - 18)) + 9);
        const ry = horizonY + 8 + ((r * 11) % Math.max(12, waterH - 16));
        ctx.globalAlpha = 0.12 + ((Math.sin(tSec * 2.2 + r * 1.3) + 1) * 0.1);
        ctx.fillRect(rx, ry, 4 + (r % 4) * 2, 1);
      }
      ctx.globalAlpha = 1;

      // Delicate distant shoreline pines framing far left & far right edges
      const sway = Math.round(Math.sin(tSec * 1.25));
      for (let x = 4; x < 112; x += 7) {
        const distScale = 1 - (x / 128) * 0.45;
        const h = Math.max(7, Math.round((10 + ((x * 7) % 12)) * distScale));
        drawDistantPine(x, horizonY + 5 + (x % 3), h, (x % 2 === 0 ? sway : 0), p.tree);
      }
      for (let x = 378; x < W; x += 7) {
        const distScale = 0.55 + ((x - 378) / 108) * 0.48;
        const h = Math.max(7, Math.round((10 + ((x * 5) % 12)) * distScale));
        drawDistantPine(x, horizonY + 5 + (x % 3), h, (x % 2 === 0 ? sway : 0), p.tree);
      }
      ctx.fillStyle = p.tree;
      ctx.fillRect(0, horizonY + 3, 116, 4);
      ctx.fillRect(374, horizonY + 3, W - 374, 4);

      // Gentle glowing pixel fireflies drifting softly along the distant shores
      for (const fly of fireflies) {
        const fx = Math.round((fly.x + Math.sin(tSec * 0.65 + fly.phase) * 16 + W) % W);
        const fy = Math.round(fly.y + Math.cos(tSec * 1.05 + fly.phase) * 6);
        const glow = 0.22 + 0.78 * ((Math.sin(tSec * 3.0 + fly.phase) + 1) * 0.5);
        ctx.globalAlpha = glow;
        ctx.fillStyle = p.firefly;
        ctx.fillRect(fx, fy, 1, 1);
        if (glow > 0.72) {
          ctx.globalAlpha = glow * 0.35;
          ctx.fillRect(fx - 1, fy, 3, 1);
          ctx.fillRect(fx, fy - 1, 1, 3);
        }
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = 0;

    const loop = (time) => {
      raf = window.requestAnimationFrame(loop);
      if (time - last < 45) return;
      last = time;
      render(time);
    };

    const start = () => {
      if (!effectsEnabled()) {
        render(performance.now());
        return;
      }
      if (raf) return;
      raf = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!raf) return;
      window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const onFx = () => {
      stop();
      render(performance.now());
      start();
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener("site:fx", onFx);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", stop, { once: true });

    applyMood(mood);
    start();
  }
}
