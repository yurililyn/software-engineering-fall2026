const INTERACTIVE = "a, button, input, select, textarea, [data-favorite-card], [data-cassette], [data-pet], [data-photo-item], .station-list a, .overview-pick";

const PAGE_PALETTES = {
  home: ["#f5f5f8", "#c8c8d4", "#9292a2", "#626270", "#ffffff"],
  simulators: ["#e2b04a", "#4ec4a8", "#5494e8", "#e05a4f", "#f0eadc"],
  favoriteGames: ["#f5f5f8", "#c8c8d4", "#9292a2", "#626270", "#ffffff"],
  music: ["#e2b04a", "#4ec4a8", "#5494e8", "#e05a4f", "#9b7be6"],
  pets: ["#cf7ab8", "#e07a9f", "#5c88e0", "#8a6fe0", "#ece8f5"],
  photography: ["#e5c17a", "#66a8e0", "#ece8f5", "#d67aa8"],
  notFound: ["#e05265", "#5c88e0", "#cf7ab8", "#8a6fe0", "#ece8f5"],
};

const MOTIFS = {
  star: ["..1..", ".111.", "11211", ".111.", "..1.."],
  note: ["..111", "..1..", "..1..", "111..", "111.."],
  paw: [".1.1.", "1...1", ".111.", "11111", ".111."],
  heart: [".1.1.", "11211", "11111", ".111.", "..1.."],
  diamond: ["..1..", ".1.1.", "1.2.1", ".1.1.", "..1.."],
  spark: ["..1..", "..1..", "11211", "..1..", "..1.."],
  code: [".1.1.", "1...1", ".1.1.", "1...1", ".1.1."],
  sword: ["...1.", "..1..", ".1...", "121..", "1...."],
};

const PAGE_MOTIFS = {
  home: ["spark", "code", "diamond"],
  simulators: ["note", "spark", "star"],
  favoriteGames: ["star", "diamond", "sword"],
  music: ["note", "spark"],
  pets: ["paw", "heart", "star"],
  photography: ["spark"],
  notFound: ["diamond", "code"],
};

function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function effectsEnabled() {
  return document.documentElement.dataset.fx !== "off" && !reducedMotion();
}

function finePointer() {
  return window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
}

function initializeCursor(onMove, onClick, onOver) {
  if (!finePointer() || !effectsEnabled()) return () => {};

  const cursor = document.createElement("div");
  cursor.className = "pixel-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = "<i></i><b></b><span></span>";
  document.body.append(cursor);

  let x = -100;
  let y = -100;
  let targetX = -100;
  let targetY = -100;
  let raf = 0;
  let visible = false;

  const update = () => {
    x += (targetX - x) * .28;
    y += (targetY - y) * .28;
    cursor.style.setProperty("--cursor-x", `${x}px`);
    cursor.style.setProperty("--cursor-y", `${y}px`);
    raf = window.requestAnimationFrame(update);
  };

  const enable = () => {
    if (!finePointer() || !effectsEnabled()) {
      cursor.classList.remove("is-visible", "is-active");
      return;
    }
    if (!raf) raf = window.requestAnimationFrame(update);
  };

  const onPointerMove = (event) => {
    if (event.pointerType === "touch") return;
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      visible = true;
      x = targetX;
      y = targetY;
      cursor.classList.add("is-visible");
    }
    onMove(event);
  };

  const onPointerOver = (event) => {
    const active = Boolean(event.target.closest?.(INTERACTIVE));
    cursor.classList.toggle("is-active", active);
    onOver?.(event, active);
  };

  const onPointerDown = (event) => {
    cursor.classList.add("is-pressed");
    window.setTimeout(() => cursor.classList.remove("is-pressed"), 160);
    onClick(event);
  };

  const onLeave = () => {
    visible = false;
    cursor.classList.remove("is-visible", "is-active", "is-pressed");
  };

  const onFx = () => {
    if (effectsEnabled()) enable();
    else {
      window.cancelAnimationFrame(raf);
      raf = 0;
      onLeave();
    }
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerover", onPointerOver, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  window.addEventListener("site:fx", onFx);
  enable();

  return () => {
    window.cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerover", onPointerOver);
    window.removeEventListener("pointerdown", onPointerDown);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("site:fx", onFx);
    cursor.remove();
  };
}

function drawMotif(context, pattern, ox, oy, primary, accent) {
  const rx = Math.round(ox);
  const ry = Math.round(oy);
  for (let row = 0; row < pattern.length; row += 1) {
    const line = pattern[row];
    for (let col = 0; col < line.length; col += 1) {
      const cell = line[col];
      if (cell === ".") continue;
      context.fillStyle = cell === "2" ? accent : primary;
      context.fillRect(rx + col, ry + row, 1, 1);
    }
  }
}

export function initializePixelField() {
  const canvas = document.querySelector(".pixel-field canvas");
  if (!canvas) return () => {};

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) {
    canvas.closest(".pixel-field")?.remove();
    return () => {};
  }

  const pageId = document.body.dataset.page ?? "home";
  const isPhotography = pageId === "photography";
  const COLORS = PAGE_PALETTES[pageId] ?? PAGE_PALETTES.home;
  const motifPool = PAGE_MOTIFS[pageId] ?? PAGE_MOTIFS.home;

  const scale = 4;
  const stars = [];
  const floaters = [];
  const comets = [];
  const trail = [];
  const rings = [];
  const bursts = [];
  const ambientPulses = [];
  const gridBeams = [];
  const glitchSlices = [];

  let width = 0;
  let height = 0;
  let raf = 0;
  let lastFrame = 0;
  let nextCometAt = 2400;
  let nextSpecialAt = 900;
  let musicPlaying = false;
  let musicEnergy = .62;
  let musicBpm = 116;
  let musicSmoothLevel = .22;
  let running = false;

  const resize = () => {
    width = Math.max(1, Math.ceil(window.innerWidth / scale));
    height = Math.max(1, Math.ceil(window.innerHeight / scale));
    canvas.width = width;
    canvas.height = height;

    const starCount = isPhotography ? 16 : Math.min(110, Math.max(46, Math.round((width * height) / 900)));
    stars.length = 0;
    for (let index = 0; index < starCount; index += 1) {
      const isEmber = pageId === "favoriteGames";
      const isFirefly = pageId === "pets";
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
        vx: isFirefly ? (Math.random() - .5) * .16 : (Math.random() - .5) * .05,
        vy: isEmber ? -(.1 + Math.random() * .24) : isFirefly ? (Math.random() - .5) * .12 : (.05 + Math.random() * .18),
        color: COLORS[index % COLORS.length],
        size: Math.random() > .84 ? 2 : 1,
        cross: !isEmber && Math.random() > .85,
      });
    }

    const floaterCount = isPhotography ? 0 : Math.min(14, Math.max(7, Math.round(width / 32)));
    floaters.length = 0;
    for (let index = 0; index < floaterCount; index += 1) {
      const kind = motifPool[index % motifPool.length];
      floaters.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: -(.045 + Math.random() * .09),
        drift: .25 + Math.random() * .48,
        phase: Math.random() * Math.PI * 2,
        pattern: MOTIFS[kind] ?? MOTIFS.spark,
        color: COLORS[index % COLORS.length],
        accent: COLORS[(index + 2) % COLORS.length],
      });
    }

    context.imageSmoothingEnabled = false;
  };

  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
    };
  };

  const addTrail = (event) => {
    if (!effectsEnabled()) return;
    const { x, y } = toCanvas(event);
    trail.push({
      x,
      y,
      vx: (Math.random() - .5) * .42,
      vy: (Math.random() - .5) * .42,
      life: 1,
      color: COLORS[trail.length % COLORS.length],
      size: Math.random() > .76 ? 2 : 1,
    });
    if (trail.length > 48) trail.splice(0, trail.length - 48);
  };

  const addRipple = (event) => {
    if (!effectsEnabled()) return;
    const { x, y } = toCanvas(event);
    rings.push({ x, y, life: 1, color: COLORS[rings.length % COLORS.length] });
    if (rings.length > 6) rings.shift();
    // 8-direction crisp pixel sparkle burst on every click
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * 2 * i) / 8;
      const spd = 0.55 + (i % 2) * 0.42;
      bursts.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        color: COLORS[(bursts.length + i) % COLORS.length],
        size: i % 2 === 0 ? 2 : 1,
      });
    }
    if (bursts.length > 48) bursts.splice(0, bursts.length - 48);
  };

  const spawnComet = () => {
    const fromRight = Math.random() > .5;
    comets.push({
      x: fromRight ? width + 6 : -6,
      y: Math.random() * height * (isPhotography ? .35 : .55),
      vx: (fromRight ? -1 : 1) * (1.35 + Math.random() * 1.05),
      vy: .48 + Math.random() * .42,
      color: COLORS[Math.floor(Math.random() * Math.min(3, COLORS.length))],
      life: 1,
    });
    if (comets.length > 3) comets.shift();
  };

  const drawPageSpecific = (time) => {
    if (pageId === "home") {
      // Cyber studio grid light beams sliding quietly along the background grid
      if (time > nextSpecialAt) {
        nextSpecialAt = time + 1100 + Math.random() * 1200;
        const horizontal = Math.random() > .45;
        gridBeams.push({
          horizontal,
          pos: horizontal ? Math.floor(Math.random() * height / 8) * 8 : Math.floor(Math.random() * width / 8) * 8,
          coord: -18,
          speed: 1.5 + Math.random() * 1.1,
          color: COLORS[gridBeams.length % 3],
          len: 10 + Math.floor(Math.random() * 10),
        });
        if (gridBeams.length > 6) gridBeams.shift();
      }
      for (let i = gridBeams.length - 1; i >= 0; i -= 1) {
        const b = gridBeams[i];
        b.coord += b.speed;
        const limit = b.horizontal ? width + 20 : height + 20;
        if (b.coord > limit) {
          gridBeams.splice(i, 1);
          continue;
        }
        context.fillStyle = b.color;
        context.globalAlpha = .16;
        if (b.horizontal) context.fillRect(Math.round(b.coord), b.pos, b.len, 1);
        else context.fillRect(b.pos, Math.round(b.coord), 1, b.len);
      }
    } else if (pageId === "simulators") {
      // Expanding faint acoustic pulse rings drifting across the stage backdrop
      if (time > nextSpecialAt) {
        nextSpecialAt = time + 1350 + Math.random() * 1100;
        ambientPulses.push({
          x: Math.random() * width,
          y: Math.random() * height,
          life: 1,
          maxR: 12 + Math.random() * 14,
          color: COLORS[ambientPulses.length % COLORS.length],
        });
        if (ambientPulses.length > 5) ambientPulses.shift();
      }
      for (let i = ambientPulses.length - 1; i >= 0; i -= 1) {
        const p = ambientPulses[i];
        p.life -= .012;
        if (p.life <= 0) {
          ambientPulses.splice(i, 1);
          continue;
        }
        const r = (1 - p.life) * p.maxR;
        context.fillStyle = p.color;
        context.globalAlpha = p.life * .22;
        for (let step = 0; step < 16; step += 1) {
          const a = (Math.PI * 2 * step) / 16;
          context.fillRect(Math.round(p.x + Math.cos(a) * r), Math.round(p.y + Math.sin(a) * r), 1, 1);
        }
      }
    } else if (pageId === "music") {
      // Background waves composed of vertically scaling pixel rectangles driven by live music intensity
      const tSec = time * 0.001;
      const live = window.musicIntensityState;
      const isLive = Boolean(live?.playing ?? musicPlaying);
      const energy = live?.energy ?? musicEnergy;
      const bpm = live?.bpm ?? musicBpm;
      const beatHz = bpm / 60;
      const beatKick = isLive ? Math.pow((Math.sin(tSec * beatHz * Math.PI * 2) + 1) * .5, 2.2) : 0;
      const targetLevel = isLive
        ? Math.min(1.2, (live?.intensity ?? energy) * (.72 + beatKick * .48))
        : .24;
      musicSmoothLevel += (targetLevel - musicSmoothLevel) * .16;
      const waveSpeed = isLive ? (1.25 + beatHz * 1.15) : .82;

      const layers = [
        { centerY: height * .22, step: 6, barW: 3, maxH: 15, phase: 1.4, alpha: isLive ? .24 : .11, paletteOffset: 2 },
        { centerY: height * .72, step: 5, barW: 3, maxH: 25, phase: 0, alpha: isLive ? .32 : .16, paletteOffset: 0 },
      ];
      for (const layer of layers) {
        let colIdx = 0;
        for (let x = 1; x < width; x += layer.step) {
          const norm = x / Math.max(1, width);
          const edgeFade = .35 + .65 * Math.sin(norm * Math.PI);
          const wave = (
            Math.sin(colIdx * .24 + tSec * waveSpeed + layer.phase) * .52
            + Math.cos(colIdx * .47 - tSec * waveSpeed * .72 + layer.phase) * .33
            + Math.sin(colIdx * .12 + tSec * waveSpeed * .42) * .15
            + 1
          ) * .5;
          const barHalf = Math.max(
            2,
            Math.round((1.5 + wave * layer.maxH * (.28 + musicSmoothLevel * .95) + beatKick * 4.5 * energy) * edgeFade),
          );
          const topY = Math.round(layer.centerY - barHalf);
          const rectH = barHalf * 2;
          const color = COLORS[(colIdx + layer.paletteOffset) % 4];
          context.globalAlpha = layer.alpha * (.75 + wave * .4);
          context.fillStyle = color;
          context.fillRect(x, topY, layer.barW, rectH);
          // Crisp pixel peak caps at top & bottom of each scaling rectangle
          context.globalAlpha = Math.min(.6, layer.alpha * 1.65);
          context.fillStyle = barHalf > layer.maxH * .68 ? COLORS[3] : COLORS[4];
          context.fillRect(x, topY - 1, layer.barW, 1);
          context.fillRect(x, topY + rectH, layer.barW, 1);
          colIdx += 1;
        }
      }
      // Beat-synced rising pixel notes & corner beat sparks across the whole Music page while playing!
      if (isLive) {
        if (time > nextSpecialAt) {
          nextSpecialAt = time + Math.max(240, Math.round(620 - energy * 340));
          const leftSide = Math.random() > .5;
          ambientPulses.push({
            x: leftSide ? (3 + Math.random() * 14) : (width - 17 + Math.random() * 12),
            y: height + 2,
            vy: -(.22 + energy * .28),
            sway: Math.random() * Math.PI * 2,
            life: 1,
            color: COLORS[ambientPulses.length % 4],
            accent: COLORS[4],
          });
          if (ambientPulses.length > 14) ambientPulses.shift();
        }
        for (let i = ambientPulses.length - 1; i >= 0; i -= 1) {
          const n = ambientPulses[i];
          n.y += n.vy;
          n.life -= .007;
          if (n.life <= 0 || n.y < -8) {
            ambientPulses.splice(i, 1);
            continue;
          }
          context.globalAlpha = Math.min(.75, n.life * .75);
          drawMotif(context, MOTIFS.note, n.x + Math.sin(tSec * 2.8 + n.sway) * 2.2, n.y, n.color, n.accent);
        }
      }
    } else if (pageId === "favoriteGames") {
      // Subtle warm horizon dungeon glow + rising pixel embers (handled in stars loop)
      const tSec = time * 0.001;
      context.fillStyle = "#c9834b";
      for (let x = 0; x < width; x += 6) {
        const flicker = (Math.sin(tSec * 2.2 + x * .3) + 1) * .5;
        context.globalAlpha = .04 + flicker * .06;
        context.fillRect(x, height - 3 - Math.round(flicker * 4), 2, 2);
      }
    } else if (pageId === "pets") {
      // Soft glowing parchment-gold & sage meadow firefly arcs along lower half
      const tSec = time * 0.001;
      for (let i = 0; i < 8; i += 1) {
        const fx = ((i * 47 + tSec * (6 + i % 3)) % (width + 12)) - 6;
        const fy = height * .62 + Math.sin(tSec * 1.6 + i * 1.4) * 14 + (i % 3) * 7;
        const glow = .18 + ((Math.sin(tSec * 3.4 + i) + 1) * .5) * .3;
        context.globalAlpha = glow;
        context.fillStyle = i % 2 === 0 ? "#d6ae68" : "#6fa89c";
        context.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      }
    } else if (pageId === "notFound") {
      // Occasional horizontal retro glitch scan slices
      if (time > nextSpecialAt) {
        nextSpecialAt = time + 650 + Math.random() * 900;
        glitchSlices.push({
          x: Math.random() * width * .7,
          y: Math.random() * height,
          w: 14 + Math.random() * 28,
          life: 1,
          color: COLORS[glitchSlices.length % COLORS.length],
        });
        if (glitchSlices.length > 6) glitchSlices.shift();
      }
      for (let i = glitchSlices.length - 1; i >= 0; i -= 1) {
        const g = glitchSlices[i];
        g.life -= .055;
        if (g.life <= 0) {
          glitchSlices.splice(i, 1);
          continue;
        }
        context.globalAlpha = g.life * .22;
        context.fillStyle = g.color;
        context.fillRect(Math.round(g.x), Math.round(g.y), Math.round(g.w), 1);
      }
    }
  };

  const draw = (time) => {
    if (!running) return;
    raf = window.requestAnimationFrame(draw);
    if (time - lastFrame < 32) return;
    lastFrame = time;
    context.clearRect(0, 0, width, height);

    if (time > nextCometAt) {
      spawnComet();
      nextCometAt = time + (isPhotography ? 4200 : 3000) + Math.random() * 3400;
    }

    drawPageSpecific(time);

    for (const star of stars) {
      star.x += star.vx;
      star.y += star.vy;
      if (star.y > height + 3) {
        star.y = -3;
        star.x = Math.random() * width;
      } else if (star.y < -3) {
        star.y = height + 3;
        star.x = Math.random() * width;
      }
      if (star.x < -3) star.x = width + 3;
      if (star.x > width + 3) star.x = -3;
      const pulse = (Math.sin(time / 680 + star.phase) + 1) * .5;
      const alpha = (isPhotography ? .08 : .15) + pulse * (isPhotography ? .16 : .28);
      const sx = Math.round(star.x);
      const sy = Math.round(star.y);
      context.globalAlpha = alpha;
      context.fillStyle = star.color;
      context.fillRect(sx, sy, star.size, star.size);
      if (star.cross && pulse > .55) {
        context.globalAlpha = alpha * .55;
        context.fillRect(sx - 1, sy, 1, 1);
        context.fillRect(sx + star.size, sy, 1, 1);
        context.fillRect(sx, sy - 1, 1, 1);
        context.fillRect(sx, sy + star.size, 1, 1);
      }
    }

    for (const floater of floaters) {
      floater.y += floater.vy;
      if (floater.y < -8) {
        floater.y = height + 6;
        floater.x = Math.random() * width;
      }
      const sway = Math.sin(time / 1400 + floater.phase) * floater.drift * 4;
      const alpha = .13 + ((Math.sin(time / 1100 + floater.phase) + 1) * .07);
      context.globalAlpha = alpha;
      drawMotif(context, floater.pattern, floater.x + sway, floater.y, floater.color, floater.accent);
    }

    for (let index = comets.length - 1; index >= 0; index -= 1) {
      const comet = comets[index];
      comet.x += comet.vx;
      comet.y += comet.vy;
      comet.life -= .018;
      if (comet.life <= 0 || comet.x < -14 || comet.x > width + 14 || comet.y > height + 14) {
        comets.splice(index, 1);
        continue;
      }
      for (let tail = 0; tail < 5; tail += 1) {
        context.globalAlpha = comet.life * (.62 - tail * .11);
        context.fillStyle = tail === 0 ? "#ffffff" : comet.color;
        context.fillRect(
          Math.round(comet.x - comet.vx * tail * .9),
          Math.round(comet.y - comet.vy * tail * .9),
          tail === 0 ? 2 : 1,
          tail === 0 ? 2 : 1,
        );
      }
    }

    for (let index = trail.length - 1; index >= 0; index -= 1) {
      const point = trail[index];
      point.x += point.vx;
      point.y += point.vy;
      point.life -= .042;
      if (point.life <= 0) {
        trail.splice(index, 1);
        continue;
      }
      context.globalAlpha = point.life * .75;
      context.fillStyle = point.color;
      context.fillRect(Math.round(point.x), Math.round(point.y), point.size, point.size);
    }

    for (let index = rings.length - 1; index >= 0; index -= 1) {
      const ringItem = rings[index];
      const radius = (1 - ringItem.life) * 7;
      ringItem.life -= .055;
      if (ringItem.life <= 0) {
        rings.splice(index, 1);
        continue;
      }
      context.globalAlpha = ringItem.life * .55;
      context.fillStyle = ringItem.color;
      const steps = 12;
      for (let step = 0; step < steps; step += 1) {
        const angle = (Math.PI * 2 * step) / steps;
        const x = Math.round(ringItem.x + Math.cos(angle) * radius);
        const y = Math.round(ringItem.y + Math.sin(angle) * radius);
        if (step % 2 === 0) context.fillRect(x, y, 1, 1);
      }
    }

    for (let index = bursts.length - 1; index >= 0; index -= 1) {
      const b = bursts[index];
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= .94;
      b.vy *= .94;
      b.life -= .048;
      if (b.life <= 0) {
        bursts.splice(index, 1);
        continue;
      }
      context.globalAlpha = b.life * .72;
      context.fillStyle = b.color;
      context.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
    }

    context.globalAlpha = 1;
  };

  const start = () => {
    if (running || !effectsEnabled()) return;
    running = true;
    lastFrame = 0;
    raf = window.requestAnimationFrame(draw);
  };

  const stop = () => {
    running = false;
    window.cancelAnimationFrame(raf);
    context.clearRect(0, 0, width, height);
  };

  const onVisibility = () => {
    if (document.hidden) stop();
    else start();
  };

  const onFx = () => {
    if (effectsEnabled()) start();
    else stop();
  };

  const onPlayback = (event) => {
    musicPlaying = Boolean(event.detail?.playing);
    if (Number.isFinite(event.detail?.energy)) musicEnergy = event.detail.energy;
    if (Number.isFinite(event.detail?.bpm)) musicBpm = event.detail.bpm;
  };

  const onInstrument = () => {
    if (pageId !== "simulators" || !effectsEnabled()) return;
    ambientPulses.push({
      x: width * (.25 + Math.random() * .5),
      y: height * (.25 + Math.random() * .5),
      life: 1,
      maxR: 16,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
    if (ambientPulses.length > 7) ambientPulses.shift();
  };

  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", addTrail, { passive: true });
  window.addEventListener("pointerdown", addRipple, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("site:fx", onFx);
  window.addEventListener("studio:playback", onPlayback);
  window.addEventListener("studio:instrument", onInstrument);
  const stopCursor = initializeCursor(addTrail, addRipple);
  start();

  return () => {
    stop();
    stopCursor();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", addTrail);
    window.removeEventListener("pointerdown", addRipple);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("site:fx", onFx);
    window.removeEventListener("studio:playback", onPlayback);
    window.removeEventListener("studio:instrument", onInstrument);
  };
}
