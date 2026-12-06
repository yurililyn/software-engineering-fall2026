const stage = document.querySelector("[data-scene]");
const canvas = stage?.querySelector(".scene-canvas");

if (stage && canvas) {
  let started = false;

  const markUnavailable = () => {
    stage.classList.remove("is-ready");
    stage.classList.add("is-unavailable");
  };

  const start = async () => {
    if (started) return;
    started = true;
    try {
      const { createScene } = await import("./scenes.js");
      const controller = createScene(stage.dataset.scene, canvas);
      window.__studioScene = controller;
      window.addEventListener("pagehide", () => controller.destroy(), { once: true });
    } catch {
      markUnavailable();
    }
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 1400 });
  } else {
    window.setTimeout(start, 240);
  }
}
