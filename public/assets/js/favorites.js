const list = document.querySelector("[data-favorites-list]");
if (list) {
  const videos = [...list.querySelectorAll(".favorite-video")];
  const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const visible = new Set();
  let observer;

  const allowed = () => document.documentElement.dataset.fx !== "off" && !motionQuery?.matches;

  const sync = () => {
    videos.forEach((video) => {
      const shouldPlay = allowed() && visible.has(video) && !document.hidden;
      if (shouldPlay) video.play().catch(() => {});
      else video.pause();
    });
  };

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      sync();
    }, { rootMargin: "160px 0px", threshold: 0.05 });
    videos.forEach((video) => observer.observe(video));
  } else {
    videos.forEach((video) => visible.add(video));
  }

  document.addEventListener("visibilitychange", sync);
  motionQuery?.addEventListener?.("change", sync);
  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-fx"],
  });
  sync();
}
