const HEADING_SELECTORS = "h1, .overview-title, .drawer-head h2, .favorite-bar h2";
const WORD_SELECTORS = ".profile-role, .profile-bio, .home-statement, .photography-subtitle, .pets-tip, .favorite-note, .overview-copy";

function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function effectsEnabled() {
  return document.documentElement.dataset.fx !== "off" && !reducedMotion();
}

function splitChars(element) {
  if (!element || element.querySelector("a, button, input")) return;
  const childSpans = [...element.children].filter(
    (child) => child.tagName === "SPAN" && !child.classList.contains("tx-char") && !child.classList.contains("tx-word-group"),
  );
  if (childSpans.length > 0) {
    childSpans.forEach((child) => splitChars(child));
    element.classList.add("is-tx-heading");
    return;
  }
  const raw = element.textContent ?? "";
  if (!raw.trim()) return;
  if (element.dataset.txWrapped === raw) return;
  element.dataset.txWrapped = raw;
  const frag = document.createDocumentFragment();
  let charIndex = 0;
  for (const token of raw.split(/(\s+)/)) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      frag.append(document.createTextNode(token));
      continue;
    }
    const wordWrap = document.createElement("span");
    wordWrap.className = "tx-word-group";
    for (const ch of token) {
      const span = document.createElement("span");
      span.className = "tx-char";
      span.textContent = ch;
      span.style.setProperty("--tx-i", String(charIndex));
      wordWrap.append(span);
      charIndex += 1;
    }
    frag.append(wordWrap);
  }
  element.replaceChildren(frag);
  element.classList.add("is-tx-heading");
}

function splitWords(element) {
  if (!element || element.querySelector("a, button, input")) return;
  const raw = element.textContent ?? "";
  if (!raw.trim()) return;
  if (element.dataset.txWrapped === raw) return;
  element.dataset.txWrapped = raw;
  const frag = document.createDocumentFragment();
  const tokens = raw.split(/(\s+)/);
  tokens.forEach((token) => {
    if (!token) return;
    if (/^\s+$/.test(token)) {
      frag.append(document.createTextNode(token));
    } else {
      const span = document.createElement("span");
      span.className = "tx-word";
      span.textContent = token;
      frag.append(span);
    }
  });
  element.replaceChildren(frag);
  element.classList.add("is-tx-copy");
}

function spawnSparkle(x, y) {
  if (!effectsEnabled()) return;
  const glyphs = ["+", "×", "·", "★"];
  for (let i = 0; i < 3; i += 1) {
    const el = document.createElement("span");
    el.className = "tx-spark";
    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    el.style.left = `${x + (Math.random() - 0.5) * 18}px`;
    el.style.top = `${y + (Math.random() - 0.5) * 10}px`;
    el.style.setProperty("--tx-dx", `${(Math.random() - 0.5) * 34}px`);
    el.style.setProperty("--tx-dy", `${-18 - Math.random() * 20}px`);
    document.body.append(el);
    window.setTimeout(() => el.remove(), 520);
  }
}

export function initializeTextFx() {
  const enhanceAll = () => {
    document.querySelectorAll(HEADING_SELECTORS).forEach(splitChars);
    document.querySelectorAll(WORD_SELECTORS).forEach(splitWords);
  };

  let lastHoverAt = 0;
  document.addEventListener("pointerover", (event) => {
    if (!effectsEnabled()) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const charEl = target.closest(".tx-char");
    if (charEl) {
      charEl.classList.remove("is-hop");
      void charEl.offsetWidth;
      charEl.classList.add("is-hop");
      window.setTimeout(() => charEl.classList.remove("is-hop"), 340);
      const now = performance.now();
      if (now - lastHoverAt > 85) {
        lastHoverAt = now;
        window.siteSfx?.("hover");
      }
    }
  }, { passive: true });

  document.addEventListener("click", (event) => {
    if (!effectsEnabled()) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("a, button, input, select, textarea")) return;

    const heading = target.closest(".is-tx-heading");
    if (heading) {
      heading.classList.remove("is-wave");
      void heading.offsetWidth;
      heading.classList.add("is-wave");
      window.setTimeout(() => heading.classList.remove("is-wave"), 650);
      spawnSparkle(event.clientX, event.clientY);
      window.siteSfx?.("blip");
      return;
    }

    const word = target.closest(".tx-word");
    if (word) {
      word.classList.remove("is-pop");
      void word.offsetWidth;
      word.classList.add("is-pop");
      window.setTimeout(() => word.classList.remove("is-pop"), 380);
      spawnSparkle(event.clientX, event.clientY);
      window.siteSfx?.("key");
    }
  });

  // Re-enhance cleanly after language switches or content hydration
  window.addEventListener("site:language", () => window.requestAnimationFrame(enhanceAll));
  window.addEventListener("site:content", () => window.requestAnimationFrame(enhanceAll));
  enhanceAll();
}
