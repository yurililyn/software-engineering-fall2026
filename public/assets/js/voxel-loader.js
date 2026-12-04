const stages = [...document.querySelectorAll("[data-voxel]")];
let started = false;

function start() {
  if (started || stages.length === 0) return;
  started = true;
  stages.forEach((stage) => stage.classList.add("is-loading"));
  import("./voxel.js")
    .then((module) => module.initializeVoxelScenes(stages))
    .catch(() => {
      stages.forEach((stage) => {
        stage.classList.add("voxel-unavailable");
        stage.classList.remove("is-loading");
      });
    });
}

if (stages.length > 0) {
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    }, { rootMargin: "240px 0px", threshold: 0.01 });
    stages.forEach((stage) => observer.observe(stage));
  } else {
    start();
  }
}
