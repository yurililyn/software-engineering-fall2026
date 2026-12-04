import * as THREE from "../vendor/three.module.js";

const COLORS = {
  lime: 0xd3fb64,
  pink: 0xff6fae,
  cyan: 0x69e8ff,
  cream: 0xfff6df,
  purple: 0x6d55a8,
  dark: 0x21183a,
  deep: 0x0d0b18,
  orange: 0xffd166,
  red: 0xff5f56,
};

function themeBlocks(theme) {
  const blocks = [];
  const add = (x, y, z, w, h, d, color) => blocks.push({ x, y, z, w, h, d, color });
  const base = (width, depth, color = COLORS.purple) => {
    add(0, -0.6, 0, width, 0.8, depth, COLORS.deep);
    add(0, -0.1, 0, width - 0.4, 0.2, depth - 0.4, color);
  };

  if (theme === "simulators") {
    base(9, 7);
    add(0, 0.3, 0, 8.4, 0.3, 6.4, COLORS.dark);
    add(-1.5, 0.7, 1.7, 4.8, 0.3, 1.5, COLORS.cream);
    for (let index = 0; index < 8; index += 1) {
      add(-3.5 + index * 0.62, 0.95, 1.7, 0.5, 0.24, 1.3, index % 2 ? COLORS.dark : COLORS.cream);
    }
    add(2.9, 1.1, 0.6, 1.7, 2.2, 1.6, COLORS.pink);
    add(2.9, 1.2, 1.45, 1.2, 1.2, 0.12, COLORS.dark);
    add(-3.2, 1.1, -1.3, 2.2, 2.2, 2.2, COLORS.orange);
    add(-3.2, 1.25, -0.15, 1.4, 1.1, 0.12, COLORS.cream);
    add(0.2, 1.2, -1.7, 1.5, 1.5, 1.5, COLORS.cyan);
    add(0.2, 2.1, -1.7, 1.9, 0.2, 1.9, COLORS.cream);
    add(0.2, 2.45, -1.7, 0.4, 0.5, 0.4, COLORS.orange);
    add(0.2, 2.9, -1.7, 1.4, 0.3, 1.4, COLORS.lime);
    return blocks;
  }

  if (theme === "games") {
    base(8, 7);
    add(0, 1.6, 0, 3.2, 4.2, 2.2, COLORS.dark);
    add(0, 2.2, 1.15, 2.2, 1.5, 0.12, COLORS.cyan);
    add(0, 3.6, 1.15, 2.4, 0.7, 0.12, COLORS.pink);
    add(0, 0.7, 1.15, 2.4, 0.5, 0.3, COLORS.purple);
    add(-0.7, 0.95, 1.35, 0.18, 0.4, 0.18, COLORS.cream);
    add(-0.7, 1.2, 1.35, 0.36, 0.18, 0.36, COLORS.red);
    add(0.4, 0.95, 1.35, 0.2, 0.18, 0.2, COLORS.lime);
    add(0.8, 0.95, 1.35, 0.2, 0.18, 0.2, COLORS.orange);
    add(0, 4.15, 0, 3.6, 0.35, 2.6, COLORS.purple);
    add(-3, 0.55, -2.2, 1.4, 0.5, 1.4, COLORS.orange);
    add(3, 0.55, -2.2, 1.4, 0.5, 1.4, COLORS.orange);
    return blocks;
  }

  if (theme === "favorites") {
    base(8, 6);
    add(0, 0.4, 0, 7.2, 0.25, 4.8, COLORS.purple);
    for (let shelf = 0; shelf < 3; shelf += 1) {
      const y = 0.6 + shelf * 1.3;
      add(0, y, 0, 7, 0.18, 1.8, COLORS.dark);
      for (let index = 0; index < 5; index += 1) {
        const color = [COLORS.lime, COLORS.pink, COLORS.cyan, COLORS.orange, COLORS.cream][index];
        add(-2.5 + index * 1.25, y + 0.5, 0.1, 0.75, 0.8, 0.18, color);
        add(-2.5 + index * 1.25, y + 0.5, 0.24, 0.45, 0.2, 0.06, COLORS.dark);
      }
    }
    return blocks;
  }

  if (theme === "music") {
    base(8, 6);
    add(0, 1.2, 0, 5.4, 2.5, 2.2, COLORS.dark);
    add(0, 1.25, 1.15, 2.3, 1.25, 0.16, COLORS.cream);
    add(0, 1.25, 1.25, 1.6, 0.8, 0.06, COLORS.purple);
    add(0, 1.25, 1.3, 0.3, 0.3, 0.04, COLORS.dark);
    add(0, 1.25, 1.3, 0.3, 0.3, 0.04, COLORS.dark);
    add(-1.8, 1.25, 1.16, 1.3, 1.3, 0.16, COLORS.pink);
    add(1.8, 1.25, 1.16, 1.3, 1.3, 0.16, COLORS.pink);
    add(-1.8, 1.25, 1.26, 0.8, 0.8, 0.08, COLORS.deep);
    add(1.8, 1.25, 1.26, 0.8, 0.8, 0.08, COLORS.deep);
    add(0, 2.55, 0, 3.2, 0.25, 1.4, COLORS.orange);
    add(-1.1, 2.75, 0.6, 0.45, 0.2, 0.4, COLORS.lime);
    add(0, 2.75, 0.6, 0.45, 0.2, 0.4, COLORS.cyan);
    add(1.1, 2.75, 0.6, 0.45, 0.2, 0.4, COLORS.pink);
    return blocks;
  }

  if (theme === "notFound") {
    base(7, 7, COLORS.dark);
    add(0, 1.9, 0, 3.4, 4.2, 0.5, COLORS.purple);
    add(0, 1.9, 0.3, 2.3, 3.1, 0.2, COLORS.deep);
    add(0, 1.9, 0.45, 1.7, 2.5, 0.08, COLORS.cyan);
    add(-2.8, 0.6, 1.4, 0.9, 0.9, 0.9, COLORS.pink);
    add(2.7, 0.8, -1.2, 1.1, 0.7, 1.1, COLORS.orange);
    add(2.2, 0.4, 2.1, 0.6, 0.5, 0.6, COLORS.lime);
    add(-2.2, 2.8, -2.1, 0.7, 0.7, 0.7, COLORS.cream);
    return blocks;
  }

  base(8, 8, COLORS.purple);
  add(-2.1, 1.2, 0, 2.2, 2.4, 1.4, COLORS.dark);
  add(-2.1, 1.45, 0.75, 1.5, 1.1, 0.1, COLORS.cyan);
  add(-2.1, 2.5, 0, 2.5, 0.25, 1.7, COLORS.pink);
  add(2.1, 0.9, 1.3, 0.5, 2.2, 0.5, COLORS.orange);
  add(2.1, 2.55, 1.3, 1.8, 1.2, 1.8, COLORS.lime);
  add(0.4, 3.5, -1.6, 2.5, 0.45, 1.5, COLORS.pink);
  add(0.4, 4.0, -1.6, 1.1, 0.7, 1.1, COLORS.cyan);
  add(0.4, 4.55, -1.6, 0.5, 0.4, 0.5, COLORS.cream);
  add(-0.3, 0.5, 2.5, 0.5, 0.5, 0.5, COLORS.orange);
  add(0.6, 0.4, 2.7, 0.35, 0.35, 0.35, COLORS.cyan);
  return blocks;
}

function createScene(stage) {
  const canvas = stage.querySelector("canvas");
  if (!canvas) return null;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.1, 100);
  camera.position.set(9, 8, 10);
  camera.lookAt(0, 1.2, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(6, 10, 8);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xff6fae, 0.7);
  fill.position.set(-8, 3, -6);
  scene.add(fill);

  const blocks = themeBlocks(stage.dataset.voxel || "home");
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geometry, material, blocks.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  blocks.forEach((block, index) => {
    dummy.position.set(block.x, block.y, block.z);
    dummy.scale.set(block.w, block.h, block.d);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    mesh.setColorAt(index, color.setHex(block.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  let width = 0;
  let height = 0;
  let frame = 0;
  let running = false;
  let visible = true;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery?.matches ?? false;
  const motionAllowed = () => !reducedMotion && document.documentElement.dataset.fx !== "off";

  const resize = () => {
    width = Math.max(1, stage.clientWidth);
    height = Math.max(1, stage.clientHeight);
    const aspect = width / height;
    const view = 5.8;
    camera.left = -view * aspect;
    camera.right = view * aspect;
    camera.top = view;
    camera.bottom = -view;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.round(width * 0.62), Math.round(height * 0.62), false);
  };

  const render = (time = 0) => {
    if (motionAllowed()) {
      smoothX += (pointerX - smoothX) * 0.07;
      smoothY += (pointerY - smoothY) * 0.07;
      group.rotation.y = -0.35 + smoothX * 0.45 + Math.sin(time * 0.00045) * 0.05;
      group.rotation.x = smoothY * 0.18;
      group.position.y = Math.sin(time * 0.0011) * 0.06;
    } else {
      group.rotation.set(0, -0.35, 0);
      group.position.y = 0;
    }
    renderer.render(scene, camera);
  };

  const loop = (time) => {
    if (!running) return;
    render(time);
    frame = window.requestAnimationFrame(loop);
  };

  const start = () => {
    if (!visible) return;
    if (!motionAllowed()) {
      running = false;
      window.cancelAnimationFrame(frame);
      render(performance.now());
      return;
    }
    if (running) return;
    running = true;
    frame = window.requestAnimationFrame(loop);
  };

  const stop = () => {
    running = false;
    window.cancelAnimationFrame(frame);
    render(performance.now());
  };

  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  }, { passive: true });
  stage.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
  });

  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) start();
    else stop();
  }, { rootMargin: "180px 0px", threshold: 0.02 });
  observer.observe(stage);

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (!running) render(performance.now());
  });
  resizeObserver.observe(stage);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  motionQuery?.addEventListener?.("change", (event) => {
    reducedMotion = event.matches;
    start();
    if (!running) render(performance.now());
  });

  new MutationObserver(start).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-fx"],
  });

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    stop();
    stage.classList.add("voxel-unavailable");
  });

  resize();
  render(0);
  stage.classList.add("is-ready");
  stage.classList.remove("is-loading");
  if (visible) start();

  return {
    destroy() {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}

export function initializeVoxelScenes(stages) {
  for (const stage of stages) {
    if (stage.dataset.voxelReady === "true") continue;
    try {
      const scene = createScene(stage);
      if (!scene) throw new Error("No canvas");
      stage.dataset.voxelReady = "true";
    } catch {
      stage.classList.add("voxel-unavailable");
      stage.classList.remove("is-loading");
    }
  }
}
