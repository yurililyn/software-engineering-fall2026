const grid = document.querySelector("[data-favorites-grid]");
const detail = document.querySelector("[data-favorite-detail]");

if (grid && detail) {
  const cards = [...grid.querySelectorAll("[data-favorite-card]")];
  const title = detail.querySelector("[data-favorite-title]");
  const genre = detail.querySelector("[data-favorite-genre]");
  const indexLabel = detail.querySelector("[data-favorite-index]");
  const previous = document.querySelector("[data-carousel-prev]");
  const next = document.querySelector("[data-carousel-next]");

  let activeIndex = 0;

  const canPlayVideo = () => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    return !reduced && document.documentElement.dataset.fx !== "off";
  };

  const stopPreview = (card) => {
    card.classList.remove("is-previewing");
    const video = card.querySelector("video");
    if (!video) return;
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata is loaded.
    }
  };

  const startPreview = (card) => {
    const video = card.querySelector("video");
    if (!video || !canPlayVideo()) return;
    card.classList.add("is-previewing");
    video.play().catch(() => {
      card.classList.remove("is-previewing");
    });
  };

  const select = (card) => {
    if (!card) return;
    activeIndex = Math.max(0, cards.indexOf(card));
    cards.forEach((item) => {
      const isActive = item === card;
      item.setAttribute("aria-pressed", String(isActive));
      if (!isActive) stopPreview(item);
    });
    startPreview(card);

    if (title) title.textContent = card.dataset.gameTitle ?? "";
    if (genre) {
      const source = card.querySelector(".game-case-genre");
      const key = source?.dataset.i18n;
      genre.textContent = key && window.siteText ? window.siteText(key) : card.dataset.gameGenre ?? "";
      if (key) genre.dataset.i18n = key;
      else delete genre.dataset.i18n;
    }
    if (indexLabel) indexLabel.textContent = card.dataset.gameIndex ?? "";
    if (previous) previous.disabled = activeIndex <= 0;
    if (next) next.disabled = activeIndex >= cards.length - 1;
  };

  cards.forEach((card) => {
    card.addEventListener("click", () => select(card));
    card.addEventListener("focus", () => select(card));
    card.addEventListener("pointerenter", () => select(card));
  });

  previous?.addEventListener("click", () => {
    if (activeIndex > 0) select(cards[activeIndex - 1]);
  });

  next?.addEventListener("click", () => {
    if (activeIndex < cards.length - 1) select(cards[activeIndex + 1]);
  });

  grid.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const target = cards[Math.max(0, Math.min(cards.length - 1, activeIndex + delta))];
    if (target) {
      select(target);
      target.focus();
    }
  });

  window.addEventListener("site:fx", () => {
    if (!canPlayVideo()) cards.forEach(stopPreview);
    else if (cards[activeIndex]) startPreview(cards[activeIndex]);
  });

  window.addEventListener("site:language", () => {
    grid.querySelectorAll(".game-clip-badge").forEach((badge) => {
      badge.textContent = window.siteText?.("favorites.hoverClip") ?? "Hover clip";
    });
  });

  select(cards[0]);
}
