const page = document.querySelector(".page-pets");
const playground = document.querySelector("[data-pet-playground]");

const t = (key) => window.siteText?.(key) ?? key;

function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function effectsEnabled() {
  return document.documentElement.dataset.fx !== "off" && !reducedMotion();
}

let petAudioContext = null;
let soundEnabled = true;

function getPetAudioContext() {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!petAudioContext) {
    try {
      petAudioContext = new Ctor();
    } catch {
      return null;
    }
  }
  return petAudioContext;
}

async function playPetVoice(species) {
  if (!soundEnabled) return;
  const ctx = getPetAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }
  const now = ctx.currentTime + 0.01;
  if (species === "bw-cat" || species === "grey-cat") {
    const isSmall = species === "grey-cat";
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const startFreq = isSmall ? 720 : 510;
    const peakFreq = isSmall ? 1120 : 810;
    const endFreq = isSmall ? 640 : 450;
    const dur = isSmall ? 0.28 : 0.36;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(peakFreq, now + dur * 0.34);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(isSmall ? 1450 : 1050, now);
    filter.Q.value = 1.8;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.08, now + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  } else {
    const barks = Math.random() > .45 ? [0, 0.17] : [0];
    barks.forEach((offset, idx) => {
      const start = now + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const base = idx === 0 ? 270 : 310;
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(base * 1.48, start + 0.035);
      osc.frequency.exponentialRampToValueAtTime(140, start + 0.13);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(980, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.13, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
  }
}

async function playPetMoveSound(kind, species = "bw-cat", speedFactor = 1) {
  if (!soundEnabled) return;
  const ctx = getPetAudioContext();
  if (!ctx) return;
  if (kind !== "step" && ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }
  if (ctx.state !== "running") return;
  const now = ctx.currentTime + 0.005;
  const pitch = species === "grey-cat" ? 1.32 : species === "dog" ? 0.8 : 1;

  if (kind === "pickup") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(640 * pitch, now + 0.09);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.085, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } else if (kind === "drag") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const base = (280 + Math.min(260, speedFactor * 26)) * pitch;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.065);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  } else if (kind === "drop") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(115 * pitch, now + 0.1);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } else if (kind === "step") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime((175 + Math.random() * 45) * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(95 * pitch, now + 0.032);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.022, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  } else if (kind === "munch") {
    [0, 0.065, 0.13].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime((520 + i * 140) * pitch, now + offset);
      osc.frequency.exponentialRampToValueAtTime((740 + i * 160) * pitch, now + offset + 0.05);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.075, now + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.06);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.07);
    });
  } else if (kind === "boing") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/* 1. Fluffy White-Black Cat (matching photos 1–5: white chest/muzzle/paws, dark charcoal-brown tabby back & crown, pink nose) */
function drawBwCat(ctx, pose, frame, time) {
  ctx.clearRect(0, 0, 24, 24);
  const dark = "#282422";
  const tabby = "#4e453b";
  const white = "#f5f5f7";
  const softWhite = "#e2e2e8";
  const nose = "#f0a2b2";
  const eye = "#111115";
  const iris = "#9aa864";
  const outline = "#0b0b0e";

  const blink = pose === "sleep" || Math.floor(time / 2400) % 7 === 0;
  const bob = pose === "walk" ? (frame % 2) : pose === "petted" ? (Math.floor(time / 120) % 2 ? -1 : 0) : 0;

  // Fluffy tail
  const tailWag = Math.floor(time / 260) % 2;
  if (pose === "sit" || pose === "sleep") {
    px(ctx, 4, 17, 4, 2, dark);
    px(ctx, 3, 15, 2, 3, tabby);
    px(ctx, 3, 14, 2, 1, white);
  } else {
    px(ctx, 3, 10 + bob + tailWag, 2, 6, dark);
    px(ctx, 4, 9 + bob + tailWag, 2, 3, tabby);
    px(ctx, 4, 8 + bob + tailWag, 2, 1, white);
    px(ctx, 5, 13 + bob, 2, 2, dark);
  }

  // Fluffy body: dark back + bright fluffy white chest & belly
  if (pose === "sit" || pose === "sleep") {
    px(ctx, 7, 11, 9, 9, outline);
    px(ctx, 8, 12, 7, 7, dark);
    px(ctx, 9, 12, 3, 3, tabby);
    px(ctx, 11, 13, 4, 6, white);
    px(ctx, 8, 19, 3, 2, white);
    px(ctx, 13, 19, 3, 2, white);
  } else {
    px(ctx, 6, 12 + bob, 11, 6, outline);
    px(ctx, 7, 13 + bob, 9, 4, dark);
    px(ctx, 8, 13 + bob, 4, 2, tabby);
    px(ctx, 11, 14 + bob, 5, 3, white);
    px(ctx, 8, 16 + bob, 8, 1, softWhite);

    if (pose === "dragged") {
      const sway = Math.floor(time / 140) % 2;
      px(ctx, 7 + sway, 18, 2, 4, white);
      px(ctx, 14 - sway, 18, 2, 4, white);
    } else if (pose === "walk") {
      const stepA = frame % 2 === 0 ? 0 : 1;
      const stepB = 1 - stepA;
      px(ctx, 7, 18 + stepA, 2, 3 - stepA, softWhite);
      px(ctx, 9, 18 + stepB, 2, 3 - stepB, white);
      px(ctx, 13, 18 + stepB, 2, 3 - stepB, softWhite);
      px(ctx, 15, 18 + stepA, 2, 3 - stepA, white);
    } else {
      px(ctx, 7, 18 + bob, 2, 3, white);
      px(ctx, 14, 18 + bob, 2, 3, white);
    }
  }

  // Head: dark crown & ears + iconic white blaze down nose & fluffy white cheeks
  const hx = pose === "sit" || pose === "sleep" ? 11 : 13;
  const hy = pose === "sleep" ? 7 : pose === "sit" ? 5 : 6 + bob;
  px(ctx, hx, hy, 8, 7, outline);
  px(ctx, hx + 1, hy + 1, 6, 5, dark);
  px(ctx, hx + 2, hy + 1, 1, 2, tabby);
  px(ctx, hx + 5, hy + 1, 1, 2, tabby);
  // White forehead triangle + muzzle + fluffy chin
  px(ctx, hx + 3, hy + 2, 2, 4, white);
  px(ctx, hx + 1, hy + 4, 6, 2, white);
  // Cute little chin mark from photo #4
  px(ctx, hx + 3, hy + 5, 1, 1, tabby);
  // Pointy dark ears
  px(ctx, hx + 1, hy - 2, 2, 2, dark);
  px(ctx, hx + 2, hy - 1, 1, 1, nose);
  px(ctx, hx + 5, hy - 2, 2, 2, dark);
  px(ctx, hx + 5, hy - 1, 1, 1, nose);

  if (pose === "petted") {
    px(ctx, hx + 2, hy + 3, 2, 1, eye);
    px(ctx, hx + 5, hy + 3, 2, 1, eye);
    px(ctx, hx + 2, hy + 4, 1, 1, nose);
    px(ctx, hx + 6, hy + 4, 1, 1, nose);
  } else if (pose === "dragged") {
    px(ctx, hx + 2, hy + 2, 2, 2, white);
    px(ctx, hx + 3, hy + 2, 1, 2, eye);
    px(ctx, hx + 5, hy + 2, 2, 2, white);
    px(ctx, hx + 6, hy + 2, 1, 2, eye);
  } else if (blink) {
    px(ctx, hx + 2, hy + 3, 2, 1, eye);
    px(ctx, hx + 5, hy + 3, 2, 1, eye);
  } else {
    px(ctx, hx + 2, hy + 2, 1, 2, eye);
    px(ctx, hx + 5, hy + 2, 1, 2, eye);
    px(ctx, hx + 2, hy + 2, 1, 1, iris);
    px(ctx, hx + 5, hy + 2, 1, 1, iris);
  }
  px(ctx, hx + 4, hy + 4, 1, 1, nose);
}

/* 2. Scruffy Golden Terrier Dog (matching photos 6–10: warm tan scruffy fur, darker floppy ears, black nose, cute pink blep) */
function drawDog(ctx, pose, frame, time) {
  ctx.clearRect(0, 0, 24, 24);
  const fur = "#cfa068";
  const furLight = "#e3bc86";
  const furDark = "#8f6239";
  const earDark = "#6e4828";
  const tongue = "#f58fa6";
  const eye = "#111115";
  const outline = "#14100d";

  const blink = pose === "sleep" || Math.floor(time / 2700) % 8 === 0;
  const bob = pose === "walk" ? (frame % 2) : pose === "petted" ? (Math.floor(time / 110) % 2 ? -1 : 0) : 0;

  // Wagging scruffy tail
  const wagSpeed = pose === "petted" || pose === "dragged" ? 95 : 220;
  const wag = Math.floor(time / wagSpeed) % 2;
  px(ctx, 3 + wag, 10 + bob, 2, 4, fur);
  px(ctx, 4, 12 + bob, 2, 2, furLight);

  // Scruffy body
  if (pose === "sit" || pose === "sleep") {
    px(ctx, 6, 12, 10, 8, outline);
    px(ctx, 7, 13, 8, 6, fur);
    px(ctx, 8, 13, 3, 2, furDark);
    px(ctx, 10, 15, 4, 4, furLight);
    px(ctx, 8, 19, 3, 2, furLight);
    px(ctx, 13, 19, 3, 2, furLight);
  } else {
    px(ctx, 5, 11 + bob, 12, 7, outline);
    px(ctx, 6, 12 + bob, 10, 5, fur);
    px(ctx, 7, 12 + bob, 4, 2, furDark);
    px(ctx, 8, 15 + bob, 7, 2, furLight);

    if (pose === "dragged") {
      const kick = Math.floor(time / 130) % 2;
      px(ctx, 6 + kick, 18, 2, 4, fur);
      px(ctx, 6 + kick, 21, 2, 1, furLight);
      px(ctx, 14 - kick, 18, 2, 4, fur);
      px(ctx, 14 - kick, 21, 2, 1, furLight);
    } else if (pose === "walk") {
      const stepA = frame % 2 === 0 ? 0 : 1;
      const stepB = 1 - stepA;
      px(ctx, 6, 18 + stepA, 2, 3 - stepA, furDark);
      px(ctx, 8, 18 + stepB, 2, 3 - stepB, furLight);
      px(ctx, 13, 18 + stepB, 2, 3 - stepB, furDark);
      px(ctx, 15, 18 + stepA, 2, 3 - stepA, furLight);
    } else {
      px(ctx, 6, 18 + bob, 2, 3, fur);
      px(ctx, 6, 20 + bob, 2, 1, furLight);
      px(ctx, 14, 18 + bob, 2, 3, fur);
      px(ctx, 14, 20 + bob, 2, 1, furLight);
    }
  }

  // Head + scruffy terrier eyebrows + dark floppy ears
  const hx = pose === "sit" || pose === "sleep" ? 11 : 13;
  const hy = pose === "sleep" ? 7 : pose === "sit" ? 5 : 5 + bob;
  px(ctx, hx, hy, 8, 7, outline);
  px(ctx, hx + 1, hy + 1, 6, 5, fur);
  px(ctx, hx + 2, hy + 1, 4, 2, furLight);
  // Snout sticking right
  px(ctx, hx + 6, hy + 3, 4, 4, outline);
  px(ctx, hx + 6, hy + 4, 3, 2, furLight);
  px(ctx, hx + 8, hy + 3, 2, 2, eye);
  // Floppy dark-tipped terrier ears
  px(ctx, hx - 1, hy + 1, 2, 4, earDark);
  px(ctx, hx + 1, hy + 1, 1, 3, furDark);
  px(ctx, hx + 5, hy - 1, 2, 2, earDark);

  if (pose === "petted") {
    px(ctx, hx + 3, hy + 2, 2, 1, eye);
    px(ctx, hx + 7, hy + 6, 2, 2, tongue);
  } else if (pose === "dragged") {
    px(ctx, hx + 3, hy + 2, 2, 2, "#fff");
    px(ctx, hx + 4, hy + 2, 1, 2, eye);
    px(ctx, hx + 7, hy + 6, 1, 2, tongue);
  } else if (blink) {
    px(ctx, hx + 3, hy + 3, 2, 1, eye);
  } else {
    px(ctx, hx + 3, hy + 2, 2, 2, eye);
    px(ctx, hx + 3, hy + 2, 1, 1, "#fff");
    // Signature cute pink blep tongue (photo #9!)
    if (Math.floor(time / 380) % 2 === 0) {
      px(ctx, hx + 7, hy + 6, 2, 1, tongue);
    }
  }
}

/* 3. Small Grey Silver-Tabby Kitten (matching photos 11–15: silver-grey fur, dark tabby stripes, big cute ears) */
function drawGreyCat(ctx, pose, frame, time) {
  ctx.clearRect(0, 0, 24, 24);
  const grey = "#90949c";
  const lightGrey = "#c8ccd4";
  const stripe = "#484b52";
  const nose = "#d6929e";
  const eye = "#111115";
  const outline = "#0d0d10";

  const blink = pose === "sleep" || Math.floor(time / 2100) % 6 === 0;
  const bob = pose === "walk" ? (frame % 2) : pose === "petted" ? (Math.floor(time / 100) % 2 ? -1 : 0) : 0;

  // Perky striped kitten tail
  const tailWag = Math.floor(time / 200) % 2;
  if (pose === "sit" || pose === "sleep") {
    px(ctx, 5, 17, 3, 2, stripe);
    px(ctx, 4, 15, 2, 3, grey);
  } else {
    px(ctx, 4, 11 + bob + tailWag, 2, 5, grey);
    px(ctx, 4, 12 + bob + tailWag, 2, 1, stripe);
    px(ctx, 5, 10 + bob + tailWag, 2, 2, stripe);
  }

  // Petite striped body
  if (pose === "sit" || pose === "sleep") {
    px(ctx, 7, 13, 8, 7, outline);
    px(ctx, 8, 14, 6, 5, grey);
    px(ctx, 9, 14, 1, 3, stripe);
    px(ctx, 11, 14, 1, 2, stripe);
    px(ctx, 10, 16, 4, 3, lightGrey);
    px(ctx, 8, 19, 2, 2, lightGrey);
    px(ctx, 13, 19, 2, 2, lightGrey);
  } else {
    px(ctx, 6, 13 + bob, 10, 5, outline);
    px(ctx, 7, 14 + bob, 8, 3, grey);
    px(ctx, 8, 14 + bob, 1, 2, stripe);
    px(ctx, 10, 14 + bob, 1, 2, stripe);
    px(ctx, 12, 14 + bob, 1, 2, stripe);
    px(ctx, 9, 16 + bob, 5, 1, lightGrey);

    if (pose === "dragged") {
      const sway = Math.floor(time / 120) % 2;
      px(ctx, 7 + sway, 18, 2, 3, grey);
      px(ctx, 7 + sway, 20, 2, 1, lightGrey);
      px(ctx, 13 - sway, 18, 2, 3, grey);
      px(ctx, 13 - sway, 20, 2, 1, lightGrey);
    } else if (pose === "walk") {
      const stepA = frame % 2 === 0 ? 0 : 1;
      const stepB = 1 - stepA;
      px(ctx, 7, 18 + stepA, 2, 3 - stepA, stripe);
      px(ctx, 9, 18 + stepB, 2, 3 - stepB, lightGrey);
      px(ctx, 12, 18 + stepB, 2, 3 - stepB, stripe);
      px(ctx, 14, 18 + stepA, 2, 3 - stepA, lightGrey);
    } else {
      px(ctx, 7, 18 + bob, 2, 3, grey);
      px(ctx, 7, 20 + bob, 2, 1, lightGrey);
      px(ctx, 13, 18 + bob, 2, 3, grey);
      px(ctx, 13, 20 + bob, 2, 1, lightGrey);
    }
  }

  // Head with big kitten ears & M-shaped tabby forehead stripes
  const hx = pose === "sit" || pose === "sleep" ? 11 : 12;
  const hy = pose === "sleep" ? 9 : pose === "sit" ? 7 : 7 + bob;
  px(ctx, hx, hy, 8, 7, outline);
  px(ctx, hx + 1, hy + 1, 6, 5, grey);
  px(ctx, hx + 2, hy + 4, 4, 2, lightGrey);
  // Forehead tabby stripes
  px(ctx, hx + 2, hy + 1, 1, 2, stripe);
  px(ctx, hx + 4, hy + 1, 1, 2, stripe);
  px(ctx, hx + 6, hy + 1, 1, 1, stripe);
  // Big tall kitten ears!
  px(ctx, hx + 1, hy - 3, 2, 3, grey);
  px(ctx, hx + 2, hy - 2, 1, 2, nose);
  px(ctx, hx + 5, hy - 3, 2, 3, grey);
  px(ctx, hx + 5, hy - 2, 1, 2, nose);

  if (pose === "petted") {
    px(ctx, hx + 2, hy + 3, 2, 1, eye);
    px(ctx, hx + 5, hy + 3, 2, 1, eye);
  } else if (pose === "dragged") {
    px(ctx, hx + 2, hy + 2, 2, 2, "#fff");
    px(ctx, hx + 3, hy + 2, 1, 2, eye);
    px(ctx, hx + 5, hy + 2, 2, 2, "#fff");
    px(ctx, hx + 6, hy + 2, 1, 2, eye);
  } else if (blink) {
    px(ctx, hx + 2, hy + 3, 2, 1, eye);
    px(ctx, hx + 5, hy + 3, 2, 1, eye);
  } else {
    px(ctx, hx + 2, hy + 2, 2, 2, eye);
    px(ctx, hx + 2, hy + 2, 1, 1, "#fff");
    px(ctx, hx + 5, hy + 2, 2, 2, eye);
    px(ctx, hx + 5, hy + 2, 1, 1, "#fff");
  }
  px(ctx, hx + 4, hy + 4, 1, 1, nose);
}

function initializeTabsAndLightbox() {
  const tabs = [...document.querySelectorAll("[data-pets-tab]")];
  const panels = [...document.querySelectorAll("[data-pets-panel]")];
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.petsTab;
      tabs.forEach((button) => {
        const active = button.dataset.petsTab === target;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.petsPanel !== target;
      });
    });
  });

  const lightbox = document.querySelector("[data-photo-lightbox]");
  if (!lightbox) return;
  const img = lightbox.querySelector("[data-lightbox-img]");
  const title = lightbox.querySelector("[data-lightbox-title]");
  const prevButton = lightbox.querySelector("[data-lightbox-prev]");
  const nextButton = lightbox.querySelector("[data-lightbox-next]");
  const closeButtons = [...lightbox.querySelectorAll("[data-lightbox-close]")];

  let activeItems = [];
  let activeIndex = 0;

  const showAt = (index) => {
    if (!activeItems.length) return;
    activeIndex = (index + activeItems.length) % activeItems.length;
    const item = activeItems[activeIndex];
    if (img) {
      img.src = item.dataset.photoSrc ?? "";
      img.alt = item.dataset.photoCaption ?? "";
    }
    if (title) title.textContent = item.dataset.photoCaption ?? "";
    if (prevButton) prevButton.disabled = activeItems.length < 2;
    if (nextButton) nextButton.disabled = activeItems.length < 2;
  };

  const close = () => {
    lightbox.hidden = true;
  };

  document.querySelectorAll("[data-photo-item]").forEach((button) => {
    button.addEventListener("click", () => {
      const kind = button.dataset.photoKind;
      activeItems = [...document.querySelectorAll(`[data-photo-item][data-photo-kind="${kind}"]`)];
      lightbox.hidden = false;
      showAt(activeItems.indexOf(button));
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
}

if (page && playground) {
  initializeTabsAndLightbox();

  const countElement = document.querySelector("[data-pet-count]");
  const callButton = document.querySelector("[data-pets-call]");
  const treatButton = document.querySelector("[data-pets-treat]");
  const toyButton = document.querySelector("[data-pets-toy]");
  const soundButton = document.querySelector("[data-pets-sound]");
  const petBioEl = document.querySelector("[data-pet-bio]");
  const petMoodEl = document.querySelector("[data-pet-mood]");
  let totalPets = 0;
  let activePetSpecies = "bw-cat";
  const bioKeys = {
    "bw-cat": "pets.bioBwCat",
    dog: "pets.bioDog",
    "grey-cat": "pets.bioGreyCat",
  };
  const propsList = [];

  const updateProfilePill = () => {
    if (petBioEl) {
      const key = bioKeys[activePetSpecies] ?? bioKeys["bw-cat"];
      petBioEl.dataset.i18n = key;
      petBioEl.textContent = t(key);
    }
    if (petMoodEl && typeof pets !== "undefined") {
      const activePet = pets.find((p) => p.species === activePetSpecies);
      const moodKey = activePet?.pose === "sleep"
        ? "pets.moodSleep"
        : activePet?.pose === "petted"
          ? "pets.moodHappy"
          : activePet?.chasing
            ? "pets.moodChase"
            : "pets.moodWalk";
      petMoodEl.dataset.i18n = moodKey;
      petMoodEl.textContent = t(moodKey);
    }
  };

  document.querySelectorAll("[data-pets-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      activePetSpecies = tab.dataset.petsTab ?? "bw-cat";
      updateProfilePill();
    });
  });

  const updateSoundLabel = () => {
    if (!soundButton) return;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.textContent = t(soundEnabled ? "pets.soundOn" : "pets.soundOff");
  };

  soundButton?.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundLabel();
  });
  window.addEventListener("site:language", () => {
    updateSoundLabel();
    updateProfilePill();
  });

  const spawnFloatGlyph = (clientX, clientY, glyph = "♥", className = "pet-heart") => {
    const el = document.createElement("span");
    el.className = className;
    el.textContent = glyph;
    el.setAttribute("aria-hidden", "true");
    el.style.left = `${clientX}px`;
    el.style.top = `${clientY}px`;
    document.body.append(el);
    window.setTimeout(() => el.remove(), 1050);
  };

  const drawPropSprite = (kind, variant) => {
    const c = document.createElement("canvas");
    c.className = "pet-prop-canvas";
    c.width = 16;
    c.height = 16;
    c.setAttribute("aria-hidden", "true");
    const ctx = c.getContext("2d", { alpha: true });
    if (!ctx) return c;
    ctx.imageSmoothingEnabled = false;
    const o = "#120f18";
    if (kind === "treat" && variant === "fish") {
      // Cute 16x16 pixel fish snack
      px(ctx, 5, 4, 5, 1, o);
      px(ctx, 3, 5, 9, 1, o);
      px(ctx, 2, 6, 11, 5, o);
      px(ctx, 3, 11, 9, 1, o);
      px(ctx, 5, 12, 5, 1, o);
      px(ctx, 12, 5, 2, 2, o);
      px(ctx, 13, 7, 2, 3, o);
      px(ctx, 12, 10, 2, 2, o);
      // Fish body & dorsal highlight
      px(ctx, 4, 6, 8, 5, "#6b829e");
      px(ctx, 5, 5, 5, 1, "#8ca3bf");
      px(ctx, 3, 7, 1, 3, "#8ca3bf");
      px(ctx, 5, 6, 5, 2, "#a9bed6");
      px(ctx, 5, 10, 5, 1, "#c4cdd9");
      // Tail fin
      px(ctx, 12, 6, 1, 1, "#8ca3bf");
      px(ctx, 13, 6, 1, 5, "#6b829e");
      px(ctx, 12, 10, 1, 1, "#8ca3bf");
      // Eye + gill
      px(ctx, 5, 7, 1, 1, o);
      px(ctx, 8, 7, 1, 3, "#4c5f78");
    } else if (kind === "treat") {
      // Cute 16x16 pixel biscuit bone
      px(ctx, 2, 4, 3, 3, o);
      px(ctx, 2, 9, 3, 3, o);
      px(ctx, 11, 4, 3, 3, o);
      px(ctx, 11, 9, 3, 3, o);
      px(ctx, 3, 6, 10, 4, o);
      // Warm ivory bone body + highlight + shade
      px(ctx, 3, 5, 2, 2, "#cfc6b6");
      px(ctx, 3, 9, 2, 2, "#cfc6b6");
      px(ctx, 11, 5, 2, 2, "#cfc6b6");
      px(ctx, 11, 9, 2, 2, "#cfc6b6");
      px(ctx, 4, 7, 8, 2, "#d9d1c3");
      px(ctx, 3, 5, 2, 1, "#ebe5da");
      px(ctx, 11, 5, 2, 1, "#ebe5da");
      px(ctx, 5, 7, 6, 1, "#ebe5da");
      px(ctx, 4, 9, 8, 1, "#a69b8a");
    } else {
      // Cute 16x16 pixel shoegaze dusty-rose yarn ball with trailing thread
      px(ctx, 4, 2, 7, 1, o);
      px(ctx, 3, 3, 9, 1, o);
      px(ctx, 2, 4, 11, 7, o);
      px(ctx, 3, 11, 9, 1, o);
      px(ctx, 4, 12, 7, 1, o);
      // Main wool body
      px(ctx, 4, 3, 7, 9, "#9e687c");
      px(ctx, 3, 4, 9, 7, "#9e687c");
      // Lighter curved yarn highlights
      px(ctx, 5, 3, 4, 1, "#c79aa9");
      px(ctx, 4, 4, 2, 2, "#d4b0bc");
      px(ctx, 7, 4, 3, 1, "#c79aa9");
      px(ctx, 4, 7, 4, 1, "#c79aa9");
      px(ctx, 8, 8, 3, 1, "#c79aa9");
      // Deeper woven thread grooves
      px(ctx, 6, 5, 4, 1, "#6b3e50");
      px(ctx, 4, 8, 3, 1, "#6b3e50");
      px(ctx, 7, 6, 4, 1, "#6b3e50");
      px(ctx, 5, 10, 5, 1, "#6b3e50");
      px(ctx, 9, 9, 2, 2, "#6b3e50");
      // Curly trailing yarn tail at bottom-right
      px(ctx, 11, 11, 2, 1, o);
      px(ctx, 12, 12, 3, 1, o);
      px(ctx, 13, 13, 2, 2, o);
      px(ctx, 11, 12, 2, 1, "#c79aa9");
      px(ctx, 13, 13, 1, 1, "#c79aa9");
    }
    return c;
  };

  const spawnTreatOrToy = (kind) => {
    const areaNow = bounds(false);
    const el = document.createElement("button");
    el.type = "button";
    el.className = `pet-prop pet-prop-${kind}`;
    el.setAttribute("aria-label", t(kind === "treat" ? "pets.treat" : "pets.toy"));
    const variant = kind === "treat" ? (Math.random() > .45 ? "fish" : "bone") : "yarn";
    const sprite = drawPropSprite(kind, variant);
    el.append(sprite);
    const startX = areaNow.width * (.22 + Math.random() * .56);
    const prop = {
      kind,
      el,
      sprite,
      angle: 0,
      x: startX,
      y: Math.max(24, areaNow.floorY - 170),
      vx: (Math.random() - .5) * 190,
      vy: -140,
      born: performance.now(),
      ttl: kind === "treat" ? 12000 : 14000,
    };
    el.addEventListener("click", () => {
      prop.vy = -260;
      prop.vx = (Math.random() - .5) * 280;
      playPetMoveSound("boing");
    });
    playground.append(el);
    propsList.push(prop);
    if (propsList.length > 4) {
      const oldest = propsList.shift();
      oldest?.el.remove();
    }
    playPetMoveSound("boing");
  };

  treatButton?.addEventListener("click", () => spawnTreatOrToy("treat"));
  toyButton?.addEventListener("click", () => spawnTreatOrToy("toy"));

  const bounds = (isSmall = false) => {
    const rect = playground.getBoundingClientRect();
    const baseSize = window.innerWidth <= 860 ? 76 : 96;
    const size = isSmall ? Math.round(baseSize * .82) : baseSize;
    return {
      width: Math.max(size, rect.width),
      height: Math.max(size, rect.height),
      left: rect.left,
      top: rect.top,
      size,
      floorY: Math.max(8, rect.height - size - 8),
    };
  };

  const spawnHearts = (clientX, clientY) => {
    const count = effectsEnabled() ? 4 : 1;
    for (let index = 0; index < count; index += 1) {
      const heart = document.createElement("span");
      heart.className = "pet-heart";
      heart.textContent = "♥";
      heart.setAttribute("aria-hidden", "true");
      heart.style.left = `${clientX + (index - 1.5) * 16}px`;
      heart.style.top = `${clientY - 12 - index * 6}px`;
      document.body.append(heart);
      window.setTimeout(() => heart.remove(), 980);
    }
  };

  const makePet = (species, startRatio, speedBase, isSmall = false) => {
    const element = playground.querySelector(`[data-pet="${species}"]`);
    const canvas = element?.querySelector(".pet-canvas");
    const bubble = element?.querySelector("[data-pet-bubble]");
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!element || !canvas || !ctx) return null;
    ctx.imageSmoothingEnabled = false;

    const area = bounds(isSmall);
    const pet = {
      species,
      isSmall,
      speedBase,
      element,
      canvas,
      bubble,
      ctx,
      x: Math.max(12, Math.min(area.width - area.size - 12, area.width * startRatio)),
      y: area.floorY,
      vy: 0,
      vx: species === "dog" ? -speedBase : speedBase,
      facing: species === "dog" ? -1 : 1,
      pose: "walk",
      stateUntil: performance.now() + 2400 + Math.random() * 2400,
      pettedUntil: 0,
      bubbleTimer: 0,
      dragging: false,
      dragMoved: false,
      dragStartX: 0,
      dragStartY: 0,
      grabOffsetX: 0,
      grabOffsetY: 0,
      lastDragSfxAt: 0,
      lastStepSfxAt: 0,
      lastZzzAt: 0,
      chasing: false,
      frame: 0,
      frameTime: 0,
    };

    const phrases = species === "dog"
      ? ["pets.dogWoof", "pets.dogBark", "pets.dogArf"]
      : species === "grey-cat"
        ? ["pets.kittenMew", "pets.catPurr", "pets.catMrrp"]
        : ["pets.catMeow", "pets.catPurr", "pets.catMrrp"];

    const speak = (key) => {
      if (!pet.bubble) return;
      pet.bubble.textContent = t(key);
      pet.bubble.classList.add("is-visible");
      window.clearTimeout(pet.bubbleTimer);
      pet.bubbleTimer = window.setTimeout(() => {
        pet.bubble?.classList.remove("is-visible");
      }, 1450);
    };

    const petMe = (clientX, clientY) => {
      totalPets += 1;
      if (countElement) countElement.textContent = String(totalPets);
      pet.pose = "petted";
      pet.pettedUntil = performance.now() + 1350;
      const phrase = phrases[totalPets % phrases.length];
      speak(phrase);
      playPetVoice(species);
      const rect = element.getBoundingClientRect();
      spawnHearts(
        clientX ?? rect.left + rect.width / 2,
        clientY ?? rect.top + 10,
      );
    };

    element.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 && event.pointerType !== "touch") return;
      event.preventDefault();
      const areaNow = bounds(isSmall);
      pet.dragging = true;
      pet.dragMoved = false;
      pet.dragStartX = event.clientX;
      pet.dragStartY = event.clientY;
      pet.grabOffsetX = event.clientX - areaNow.left - pet.x;
      pet.grabOffsetY = event.clientY - areaNow.top - pet.y;
      pet.vy = 0;
      element.setPointerCapture?.(event.pointerId);
    });

    element.addEventListener("pointermove", (event) => {
      if (!pet.dragging) return;
      const dist = Math.hypot(event.clientX - pet.dragStartX, event.clientY - pet.dragStartY);
      if (dist >= 6) {
        if (!pet.dragMoved) {
          playPetMoveSound("pickup", species);
        }
        pet.dragMoved = true;
        pet.pose = "dragged";
        element.classList.add("is-dragging");
      }
      if (!pet.dragMoved) return;
      const areaNow = bounds(isSmall);
      const nextX = event.clientX - areaNow.left - pet.grabOffsetX;
      const nextY = event.clientY - areaNow.top - pet.grabOffsetY;
      const deltaMove = Math.hypot(nextX - pet.x, nextY - pet.y);
      if (Math.abs(nextX - pet.x) > 1.5) pet.facing = nextX > pet.x ? 1 : -1;
      pet.x = Math.max(4, Math.min(areaNow.width - areaNow.size - 4, nextX));
      pet.y = Math.max(4, Math.min(areaNow.floorY, nextY));
      const nowMs = performance.now();
      if (deltaMove > 4 && nowMs - pet.lastDragSfxAt > 240) {
        pet.lastDragSfxAt = nowMs;
        playPetMoveSound("drag", species, deltaMove);
      }
    });

    const endPointer = (event) => {
      if (!pet.dragging) return;
      const wasDrag = pet.dragMoved;
      pet.dragging = false;
      pet.dragMoved = false;
      element.classList.remove("is-dragging");
      element.releasePointerCapture?.(event.pointerId);
      if (!wasDrag) {
        petMe(event.clientX, event.clientY);
      } else {
        pet.pose = "walk";
        pet.stateUntil = performance.now() + 1800;
        playPetMoveSound("drop", species);
        playPetVoice(species);
        speak(phrases[Math.floor(Math.random() * phrases.length)]);
      }
    };

    element.addEventListener("pointerup", endPointer);
    element.addEventListener("pointercancel", endPointer);
    element.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      petMe();
    });

    pet.speak = speak;
    pet.petMe = petMe;
    return pet;
  };

  const pets = [
    makePet("bw-cat", 0.18, 44, false),
    makePet("dog", 0.45, 54, false),
    makePet("grey-cat", 0.68, 62, true),
  ].filter(Boolean);

  callButton?.addEventListener("click", () => {
    pets.forEach((pet, idx) => {
      const areaNow = bounds(pet.isSmall);
      const targetX = areaNow.width * (0.34 + idx * 0.14);
      pet.pose = "walk";
      pet.facing = targetX >= pet.x ? 1 : -1;
      pet.vx = pet.facing * (pet.speedBase + 26);
      pet.stateUntil = performance.now() + 2200;
      const phrase = pet.species === "dog"
        ? "pets.dogWoof"
        : pet.species === "grey-cat"
          ? "pets.kittenMew"
          : "pets.catMeow";
      pet.speak(phrase);
      playPetVoice(pet.species);
    });
  });

  let last = performance.now();
  let raf = 0;
  let lastMoodSync = 0;

  const tick = (now) => {
    raf = window.requestAnimationFrame(tick);
    const delta = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    const animate = effectsEnabled();

    // Update bouncing treats & yarn balls on the playground floor
    const baseArea = bounds(false);
    const propFloor = baseArea.height - 42;
    for (let i = propsList.length - 1; i >= 0; i -= 1) {
      const p = propsList[i];
      if (now - p.born > p.ttl) {
        p.el.remove();
        propsList.splice(i, 1);
        continue;
      }
      p.vy += 680 * delta;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      if (p.y >= propFloor) {
        p.y = propFloor;
        if (Math.abs(p.vy) > 60) {
          p.vy = -Math.abs(p.vy) * (p.kind === "toy" ? 0.62 : 0.36);
          p.vx *= 0.82;
        } else {
          p.vy = 0;
          p.vx *= Math.pow(0.25, delta);
        }
      }
      if (p.x < 14) {
        p.x = 14;
        p.vx = Math.abs(p.vx) * 0.8;
      } else if (p.x > baseArea.width - 42) {
        p.x = baseArea.width - 42;
        p.vx = -Math.abs(p.vx) * 0.8;
      }
      p.el.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`;
      if (p.kind === "toy" && p.sprite) {
        p.angle = (p.angle + p.vx * delta * 2.4) % 360;
        p.sprite.style.transform = `rotate(${Math.round(p.angle / 15) * 15}deg)`;
      }
    }

    for (const pet of pets) {
      const areaNow = bounds(pet.isSmall);
      pet.chasing = false;
      if (!pet.dragging) {
        const wasAirborne = pet.y < areaNow.floorY - 4;
        if (pet.y < areaNow.floorY) {
          pet.vy += 980 * delta;
          pet.y = Math.min(areaNow.floorY, pet.y + pet.vy * delta);
          if (pet.y >= areaNow.floorY) {
            pet.vy = 0;
            if (wasAirborne) playPetMoveSound("drop", pet.species);
          }
        } else {
          pet.y = areaNow.floorY;
        }

        if (pet.pose === "petted" && now > pet.pettedUntil) {
          pet.pose = "walk";
          pet.stateUntil = now + 2200 + Math.random() * 2200;
        } else if (animate && pet.pose !== "petted") {
          // If there is a treat or yarn ball on screen, chase it excitedly!
          const targetProp = propsList[0];
          if (targetProp) {
            const petCenter = pet.x + areaNow.size * 0.5;
            const dx = targetProp.x - petCenter;
            pet.chasing = true;
            pet.pose = "walk";
            pet.facing = dx >= 0 ? 1 : -1;
            pet.vx = pet.facing * (pet.speedBase + 48);
            pet.x += pet.vx * delta;
            if (Math.abs(dx) < 34 && Math.abs(targetProp.y - propFloor) < 28) {
              const rect = pet.element.getBoundingClientRect();
              if (targetProp.kind === "treat") {
                targetProp.el.remove();
                propsList.splice(0, 1);
                pet.pose = "petted";
                pet.pettedUntil = now + 1100;
                pet.speak("pets.yum");
                playPetMoveSound("munch", pet.species);
                spawnHearts(rect.left + rect.width / 2, rect.top + 8);
              } else {
                // Bat the yarn ball across the room!
                targetProp.vx = pet.facing * (190 + Math.random() * 140);
                targetProp.vy = -(160 + Math.random() * 110);
                playPetMoveSound("boing", pet.species);
                spawnFloatGlyph(rect.left + rect.width / 2, rect.top + 6, "★", "pet-heart");
              }
            }
          } else {
            if (now > pet.stateUntil) {
              const roll = Math.random();
              if (roll < 0.16) {
                pet.pose = "sleep";
                pet.vx = 0;
                pet.stateUntil = now + 3200 + Math.random() * 2600;
              } else if (roll < 0.34) {
                pet.pose = "sit";
                pet.vx = 0;
                pet.stateUntil = now + 2200 + Math.random() * 2200;
              } else {
                pet.pose = "walk";
                if (Math.random() < 0.45) pet.facing *= -1;
                pet.vx = pet.facing * (pet.speedBase + Math.random() * 20);
                pet.stateUntil = now + 2200 + Math.random() * 3200;
              }
            }
            if (pet.pose === "sleep" && now - pet.lastZzzAt > 1250) {
              pet.lastZzzAt = now;
              const rect = pet.element.getBoundingClientRect();
              spawnFloatGlyph(rect.left + rect.width * 0.65, rect.top + 8, "Zzz", "pet-zzz");
            }
            if (pet.pose === "walk") {
              pet.x += pet.vx * delta;
              if (pet.x <= 8) {
                pet.x = 8;
                pet.facing = 1;
                pet.vx = Math.abs(pet.vx);
              } else if (pet.x >= areaNow.width - areaNow.size - 8) {
                pet.x = areaNow.width - areaNow.size - 8;
                pet.facing = -1;
                pet.vx = -Math.abs(pet.vx);
              }
              if (now - pet.lastStepSfxAt > (pet.isSmall ? 380 : 480)) {
                pet.lastStepSfxAt = now;
                playPetMoveSound("step", pet.species);
              }
            }
          }
        }
      }

      pet.x = Math.max(4, Math.min(areaNow.width - areaNow.size - 4, pet.x));

      pet.frameTime += delta;
      if (pet.frameTime > (pet.isSmall ? 0.13 : 0.16)) {
        pet.frameTime = 0;
        pet.frame = (pet.frame + 1) % 4;
      }

      if (pet.species === "bw-cat") drawBwCat(pet.ctx, pet.pose, pet.frame, now);
      else if (pet.species === "grey-cat") drawGreyCat(pet.ctx, pet.pose, pet.frame, now);
      else drawDog(pet.ctx, pet.pose, pet.frame, now);

      pet.element.style.transform = `translate3d(${Math.round(pet.x)}px, ${Math.round(pet.y)}px, 0)`;
      pet.canvas.style.transform = `scaleX(${pet.facing})`;
    }

    if (now - lastMoodSync > 600) {
      lastMoodSync = now;
      updateProfilePill();
    }
  };
  updateProfilePill();

  window.addEventListener("resize", () => {
    pets.forEach((pet) => {
      const areaNow = bounds(pet.isSmall);
      pet.x = Math.max(4, Math.min(areaNow.width - areaNow.size - 4, pet.x));
      if (!pet.dragging) pet.y = areaNow.floorY;
    });
  }, { passive: true });

  raf = window.requestAnimationFrame(tick);
  window.addEventListener("pagehide", () => window.cancelAnimationFrame(raf), { once: true });
}
