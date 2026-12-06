function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export function createCarousel({ root, track, previous, next, itemSelector = ":scope > *" }) {
  if (!root || !track) return null;

  const items = () => [...track.querySelectorAll(itemSelector)];
  let frame = 0;

  const stepSize = () => {
    const first = items()[0];
    if (!first) return root.clientWidth * .8;
    const styles = getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
    return first.getBoundingClientRect().width + gap;
  };

  const updateButtons = () => {
    const max = Math.max(0, root.scrollWidth - root.clientWidth);
    if (previous) previous.disabled = root.scrollLeft <= 2;
    if (next) next.disabled = root.scrollLeft >= max - 2;
  };

  const scrollBy = (direction) => {
    root.scrollBy({
      left: stepSize() * direction,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  };

  const scrollToItem = (item, align = "center") => {
    if (!item) return;
    const left = item.offsetLeft - (root.clientWidth - item.offsetWidth) / 2;
    root.scrollTo({
      left: Math.max(0, align === "start" ? item.offsetLeft : left),
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  };

  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      updateButtons();
    });
  };

  const onKeydown = (event) => {
    if (event.target !== root && !root.contains(event.target)) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.target.closest("input, textarea, select")) return;
    event.preventDefault();
    scrollBy(event.key === "ArrowRight" ? 1 : -1);
  };

  previous?.addEventListener("click", () => scrollBy(-1));
  next?.addEventListener("click", () => scrollBy(1));
  root.addEventListener("scroll", onScroll, { passive: true });
  root.addEventListener("keydown", onKeydown);
  window.addEventListener("resize", updateButtons, { passive: true });

  const observer = "ResizeObserver" in window
    ? new ResizeObserver(updateButtons)
    : null;
  observer?.observe(root);

  updateButtons();

  return {
    items,
    scrollToItem,
    refresh: updateButtons,
    destroy() {
      previous?.removeEventListener("click", scrollBy);
      next?.removeEventListener("click", scrollBy);
      root.removeEventListener("scroll", onScroll);
      root.removeEventListener("keydown", onKeydown);
      window.removeEventListener("resize", updateButtons);
      observer?.disconnect();
    },
  };
}
