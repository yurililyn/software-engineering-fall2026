const GAME_DEFS = {
  dino: { code: "ARC / 01", width: 640, height: 320, title: "arcade.dino.title", help: "arcade.dino.help", keys: "arcade.dino.keys" },
  snake: { code: "ARC / 02", width: 480, height: 480, title: "arcade.snake.title", help: "arcade.snake.help", keys: "arcade.snake.keys" },
  racer: { code: "ARC / 03", width: 480, height: 600, title: "arcade.racer.title", help: "arcade.racer.help", keys: "arcade.racer.keys" },
};

const STORAGE_PREFIX = "personal-site-arcade-best-";
const COLORS = {
  bg: "#090b12",
  line: "#2b3348",
  accent: "#d3fb64",
  accent2: "#b9a7ff",
  danger: "#ff6b6b",
};

function roundedRect(context, x, y, width, height, radius = 8) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function readBest(game) {
  try {
    const value = Number.parseInt(localStorage.getItem(`${STORAGE_PREFIX}${game}`) ?? "", 10);
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function writeBest(game, value) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${game}`, String(value));
  } catch {
    // High scores are optional when storage is unavailable.
  }
}

function createDinoGame() {
  const width = GAME_DEFS.dino.width;
  const height = GAME_DEFS.dino.height;
  const ground = 246;
  const dino = { x: 86, y: 0, width: 38, height: 46, vy: 0, grounded: true };
  let obstacles = [];
  let clouds = [];
  let spawnTimer = 0;
  let speed = 230;
  let distance = 0;
  let over = false;

  function reset() {
    dino.y = ground - dino.height;
    dino.vy = 0;
    dino.grounded = true;
    obstacles = [];
    clouds = [
      { x: 120, y: 62, scale: 1 },
      { x: 390, y: 104, scale: 0.72 },
      { x: 550, y: 48, scale: 0.55 },
    ];
    spawnTimer = 1.2;
    speed = 230;
    distance = 0;
    over = false;
  }

  function jump() {
    if (!dino.grounded || over) return;
    dino.vy = -510;
    dino.grounded = false;
  }

  function update(dt) {
    if (over) return;
    distance += speed * dt;
    speed = 230 + Math.min(185, distance * 0.035);
    dino.vy += 1500 * dt;
    dino.y += dino.vy * dt;
    if (dino.y >= ground - dino.height) {
      dino.y = ground - dino.height;
      dino.vy = 0;
      dino.grounded = true;
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const tall = Math.random() > 0.58;
      obstacles.push({
        x: width + 30,
        width: tall ? 25 : 19,
        height: tall ? 56 : 38,
        kind: Math.random() > 0.72 ? "wide" : "cactus",
      });
      spawnTimer = 0.86 + Math.random() * 0.72;
    }

    obstacles.forEach((obstacle) => {
      obstacle.x -= speed * dt;
    });
    obstacles = obstacles.filter((obstacle) => obstacle.x + obstacle.width > -30);
    clouds.forEach((cloud) => {
      cloud.x -= speed * 0.14 * dt;
      if (cloud.x < -80) {
        cloud.x = width + 50 + Math.random() * 130;
        cloud.y = 40 + Math.random() * 80;
      }
    });

    const hitbox = {
      x: dino.x + 7,
      y: dino.y + 6,
      width: dino.width - 14,
      height: dino.height - 10,
    };
    over = obstacles.some((obstacle) => (
      hitbox.x < obstacle.x + obstacle.width - 3 &&
      hitbox.x + hitbox.width > obstacle.x + 3 &&
      hitbox.y < ground - obstacle.height &&
      hitbox.y + hitbox.height > ground - obstacle.height
    ));
  }

  function drawDino(context, y) {
    const x = dino.x;
    context.fillStyle = COLORS.accent;
    context.fillRect(x + 7, y + 8, 22, 26);
    context.fillRect(x + 23, y, 15, 18);
    context.fillRect(x, y + 20, 13, 8);
    context.fillRect(x + 12, y + 33, 7, 13);
    context.fillRect(x + 24, y + 33, 7, 13);
    context.fillRect(x + 33, y + 33, 5, 13);
    context.fillStyle = COLORS.bg;
    context.fillRect(x + 32, y + 5, 3, 3);
    context.fillRect(x + 10, y + 34, 3, 8);
  }

  function drawCactus(context, obstacle) {
    const y = ground - obstacle.height;
    context.fillStyle = COLORS.accent2;
    context.fillRect(obstacle.x + obstacle.width * 0.38, y, obstacle.width * 0.24, obstacle.height);
    if (obstacle.kind === "wide") {
      context.fillRect(obstacle.x, y + obstacle.height * 0.38, obstacle.width * 0.38, 7);
      context.fillRect(obstacle.x + obstacle.width * 0.62, y + obstacle.height * 0.22, obstacle.width * 0.38, 7);
    }
  }

  function draw(context) {
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#101426");
    sky.addColorStop(1, COLORS.bg);
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    context.fillStyle = "rgba(185,167,255,.24)";
    clouds.forEach((cloud) => {
      context.fillRect(cloud.x, cloud.y, 46 * cloud.scale, 3);
      context.fillRect(cloud.x + 12 * cloud.scale, cloud.y - 5, 24 * cloud.scale, 3);
    });

    context.strokeStyle = COLORS.line;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, ground + 8);
    context.lineTo(width, ground + 8);
    context.stroke();
    context.strokeStyle = "rgba(211,251,100,.28)";
    context.beginPath();
    context.moveTo(0, ground);
    context.lineTo(width, ground);
    context.stroke();

    const scroll = (distance * 0.8) % 70;
    context.strokeStyle = "rgba(143,152,173,.28)";
    context.beginPath();
    for (let x = -scroll; x < width; x += 70) {
      context.moveTo(x, ground + 17);
      context.lineTo(x + 28, ground + 17);
    }
    context.stroke();

    obstacles.forEach((obstacle) => drawCactus(context, obstacle));
    drawDino(context, dino.y);

    context.fillStyle = "rgba(244,246,251,.5)";
    context.font = "11px ui-monospace, monospace";
    context.fillText("RUN", 18, 26);
    context.fillStyle = COLORS.accent;
    context.fillRect(18, 33, Math.min(80, 18 + distance * 0.03), 2);
  }

  function keyDown(event) {
    if (event.key === " " || event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
      jump();
      return true;
    }
    return false;
  }

  function keyUp() {
    return false;
  }

  function control(action, pressed) {
    if (action === "jump" && pressed) jump();
  }

  return {
    reset,
    update,
    draw,
    keyDown,
    keyUp,
    control,
    clearInput() {},
    isOver: () => over,
    score: () => Math.floor(distance / 10),
  };
}

function createSnakeGame() {
  const width = GAME_DEFS.snake.width;
  const height = GAME_DEFS.snake.height;
  const cell = 24;
  const columns = width / cell;
  const rows = height / cell;
  let snake = [];
  let direction = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };
  let food = { x: 14, y: 10 };
  let timer = 0;
  let score = 0;
  let over = false;

  function placeFood() {
    const free = [];
    for (let x = 0; x < columns; x += 1) {
      for (let y = 0; y < rows; y += 1) {
        if (!snake.some((part) => part.x === x && part.y === y)) free.push({ x, y });
      }
    }
    if (free.length === 0) {
      over = true;
      return;
    }
    food = free[Math.floor(Math.random() * free.length)];
  }

  function reset() {
    snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    timer = 0;
    score = 0;
    over = false;
    placeFood();
  }

  function setDirection(x, y) {
    if (over || (x === -direction.x && y === -direction.y)) return;
    nextDirection = { x, y };
  }

  function step() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    if (head.x < 0 || head.x >= columns || head.y < 0 || head.y >= rows) {
      over = true;
      return;
    }
    if (snake.some((part, index) => index > 0 && part.x === head.x && part.y === head.y)) {
      over = true;
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      placeFood();
    } else {
      snake.pop();
    }
  }

  function update(dt) {
    if (over) return;
    timer += dt;
    const interval = Math.max(0.075, 0.14 - score * 0.003);
    while (timer >= interval) {
      timer -= interval;
      step();
      if (over) break;
    }
  }

  function draw(context) {
    context.fillStyle = COLORS.bg;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "rgba(43,51,72,.5)";
    context.lineWidth = 1;
    context.beginPath();
    for (let x = cell; x < width; x += cell) {
      context.moveTo(x, 0);
      context.lineTo(x, height);
    }
    for (let y = cell; y < height; y += cell) {
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.stroke();

    context.fillStyle = COLORS.danger;
    context.shadowColor = COLORS.danger;
    context.shadowBlur = 14;
    roundedRect(context, food.x * cell + 5, food.y * cell + 5, cell - 10, cell - 10, 6);
    context.fill();
    context.shadowBlur = 0;

    snake.forEach((part, index) => {
      context.fillStyle = index === 0 ? COLORS.accent : `rgba(211,251,100,${Math.max(0.28, 0.95 - index * 0.045)})`;
      roundedRect(context, part.x * cell + 2, part.y * cell + 2, cell - 4, cell - 4, 5);
      context.fill();
    });

    if (snake[0]) {
      const head = snake[0];
      context.fillStyle = COLORS.bg;
      const eyeX = head.x * cell + cell / 2 + direction.x * 4;
      const eyeY = head.y * cell + cell / 2 + direction.y * 4;
      context.fillRect(eyeX - 2, eyeY - 2, 4, 4);
    }

    context.fillStyle = "rgba(244,246,251,.48)";
    context.font = "11px ui-monospace, monospace";
    context.fillText(`GRID ${columns}×${rows}`, 16, 24);
  }

  function keyDown(event) {
    const key = event.key.toLowerCase();
    if (key === "arrowup" || key === "w") setDirection(0, -1);
    else if (key === "arrowdown" || key === "s") setDirection(0, 1);
    else if (key === "arrowleft" || key === "a") setDirection(-1, 0);
    else if (key === "arrowright" || key === "d") setDirection(1, 0);
    else return false;
    return true;
  }

  function keyUp() {
    return false;
  }

  function control(action) {
    if (action === "up") setDirection(0, -1);
    else if (action === "down") setDirection(0, 1);
    else if (action === "left") setDirection(-1, 0);
    else if (action === "right") setDirection(1, 0);
  }

  return {
    reset,
    update,
    draw,
    keyDown,
    keyUp,
    control,
    clearInput() {},
    isOver: () => over,
    score: () => score,
  };
}

function createRacerGame() {
  const width = GAME_DEFS.racer.width;
  const height = GAME_DEFS.racer.height;
  const road = { x: 88, width: 304 };
  const laneWidth = road.width / 3;
  const player = { x: width / 2 - 22, y: height - 102, width: 44, height: 74 };
  let enemies = [];
  let input = { left: false, right: false };
  let speed = 240;
  let distance = 0;
  let spawnTimer = 0.7;
  let over = false;
  let roadOffset = 0;

  function reset() {
    player.x = width / 2 - player.width / 2;
    enemies = [];
    input = { left: false, right: false };
    speed = 240;
    distance = 0;
    spawnTimer = 0.7;
    over = false;
    roadOffset = 0;
  }

  function spawnEnemy() {
    const lane = Math.floor(Math.random() * 3);
    enemies.push({
      x: road.x + lane * laneWidth + laneWidth / 2 - 21,
      y: -80,
      width: 42,
      height: 68,
      speed: 120 + Math.random() * 90,
      hue: lane,
    });
    spawnTimer = 0.62 + Math.random() * 0.58;
  }

  function update(dt) {
    if (over) return;
    const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    player.x += steer * 285 * dt;
    player.x = clamp(player.x, road.x + 10, road.x + road.width - player.width - 10);
    speed = 240 + Math.min(190, distance * 0.025);
    distance += speed * dt;
    roadOffset = (roadOffset + speed * dt) % 56;

    spawnTimer -= dt;
    if (spawnTimer <= 0) spawnEnemy();
    enemies.forEach((enemy) => {
      enemy.y += (speed + enemy.speed) * dt;
    });
    enemies = enemies.filter((enemy) => enemy.y < height + 100);

    const hit = enemies.some((enemy) => (
      player.x + 5 < enemy.x + enemy.width - 5 &&
      player.x + player.width - 5 > enemy.x + 5 &&
      player.y + 6 < enemy.y + enemy.height - 6 &&
      player.y + player.height - 6 > enemy.y + 6
    ));
    if (hit) over = true;
  }

  function drawCar(context, x, y, carWidth, carHeight, color, isPlayer = false) {
    context.fillStyle = "rgba(0,0,0,.35)";
    roundedRect(context, x + 5, y + 8, carWidth, carHeight, 11);
    context.fill();
    context.fillStyle = color;
    roundedRect(context, x, y, carWidth, carHeight, 11);
    context.fill();
    context.fillStyle = "rgba(9,11,18,.72)";
    roundedRect(context, x + 7, y + 14, carWidth - 14, carHeight * 0.28, 5);
    context.fill();
    roundedRect(context, x + 8, y + carHeight * 0.54, carWidth - 16, carHeight * 0.22, 4);
    context.fill();
    context.fillStyle = isPlayer ? COLORS.accent : COLORS.danger;
    context.fillRect(x + 6, y + carHeight - 8, 8, 3);
    context.fillRect(x + carWidth - 14, y + carHeight - 8, 8, 3);
  }

  function draw(context) {
    context.fillStyle = COLORS.bg;
    context.fillRect(0, 0, width, height);

    context.fillStyle = "#101728";
    context.fillRect(road.x, 0, road.width, height);
    context.strokeStyle = "rgba(211,251,100,.45)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(road.x, 0);
    context.lineTo(road.x, height);
    context.moveTo(road.x + road.width, 0);
    context.lineTo(road.x + road.width, height);
    context.stroke();

    context.strokeStyle = "rgba(244,246,251,.42)";
    context.lineWidth = 2;
    context.setLineDash([26, 30]);
    context.lineDashOffset = -roadOffset;
    for (let lane = 1; lane < 3; lane += 1) {
      const x = road.x + lane * laneWidth;
      context.beginPath();
      context.moveTo(x, -30);
      context.lineTo(x, height + 30);
      context.stroke();
    }
    context.setLineDash([]);

    enemies.forEach((enemy) => {
      drawCar(context, enemy.x, enemy.y, enemy.width, enemy.height, enemy.hue === 1 ? "#cf6d8d" : "#d58b52");
    });
    drawCar(context, player.x, player.y, player.width, player.height, COLORS.accent, true);

    context.fillStyle = "rgba(244,246,251,.5)";
    context.font = "11px ui-monospace, monospace";
    context.fillText("LANE", 16, 24);
    context.fillStyle = COLORS.accent;
    context.fillRect(16, 31, Math.min(80, 18 + distance * 0.02), 2);
  }

  function setKey(key, pressed) {
    if (key === "arrowleft" || key === "a") input.left = pressed;
    else if (key === "arrowright" || key === "d") input.right = pressed;
    else return false;
    return true;
  }

  function keyDown(event) {
    return setKey(event.key.toLowerCase(), true);
  }

  function keyUp(event) {
    return setKey(event.key.toLowerCase(), false);
  }

  function control(action, pressed) {
    if (action === "left") input.left = pressed;
    else if (action === "right") input.right = pressed;
  }

  return {
    reset,
    update,
    draw,
    keyDown,
    keyUp,
    control,
    clearInput: () => {
      input.left = false;
      input.right = false;
    },
    isOver: () => over,
    score: () => Math.floor(distance / 12),
  };
}

export function initializeArcade({ text }) {
  const stage = document.querySelector("#arcade-stage");
  const canvas = document.querySelector("#arcade-canvas");
  if (!stage || !canvas) return { refresh() {} };

  const context = canvas.getContext("2d");
  if (!context) return { refresh() {} };

  const cards = [...document.querySelectorAll("[data-arcade-game]")];
  const title = document.querySelector("#arcade-title");
  const code = document.querySelector("#arcade-code");
  const instructions = document.querySelector("#arcade-instructions");
  const keys = document.querySelector("#arcade-keys");
  const scoreOutput = document.querySelector("#arcade-score");
  const bestOutput = document.querySelector("#arcade-best");
  const status = document.querySelector("#arcade-status");
  const overlay = document.querySelector("#arcade-overlay");
  const overlayTitle = document.querySelector("#arcade-overlay-title");
  const overlayAction = document.querySelector("#arcade-overlay-action");
  const pauseButton = document.querySelector("#arcade-pause");
  const restartButton = document.querySelector("#arcade-restart");
  const touchGroups = [...document.querySelectorAll("[data-arcade-controls]")];
  const touchButtons = [...document.querySelectorAll("[data-arcade-control]")];
  const engines = { dino: createDinoGame(), snake: createSnakeGame(), racer: createRacerGame() };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let current = "dino";
  let game = engines[current];
  let running = false;
  let paused = false;
  let over = false;
  let frame = 0;
  let lastTime = 0;
  let best = readBest(current);
  let newBest = false;

  function setCanvasSize() {
    const def = GAME_DEFS[current];
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, Math.round(rect.width || def.width));
    const scale = (cssWidth / def.width) * dpr;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssWidth * (def.height / def.width) * dpr);
    canvas.style.aspectRatio = `${def.width} / ${def.height}`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.imageSmoothingEnabled = true;
  }

  function format(template, values) {
    return Object.entries(values).reduce((result, [key, value]) => result.replaceAll(`{${key}}`, String(value)), template);
  }

  function updateMeta() {
    const def = GAME_DEFS[current];
    const gameTitle = text(def.title);
    if (title) title.textContent = gameTitle;
    if (code) code.textContent = def.code;
    if (instructions) instructions.textContent = text(def.help);
    if (keys) keys.textContent = text(def.keys);
    if (stage) stage.dataset.game = current;
    if (canvas) canvas.setAttribute("aria-label", format(text("arcade.canvas"), { game: gameTitle }));
    cards.forEach((card) => {
      const active = card.dataset.arcadeGame === current;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-pressed", String(active));
    });
    touchGroups.forEach((group) => {
      group.hidden = group.dataset.arcadeControls !== current;
    });
    document.querySelectorAll("[data-arcade-control]").forEach((button) => {
      button.classList.remove("is-held");
    });
    updateScore();
  }

  function updateScore() {
    const score = game.score();
    if (scoreOutput) scoreOutput.textContent = String(score);
    if (bestOutput) bestOutput.textContent = best === null ? "—" : String(best);
  }

  function updateOverlay() {
    if (!overlay) return;
    const show = !running;
    overlay.hidden = !show;
    if (overlayTitle) {
      overlayTitle.textContent = over
        ? text("arcade.gameOverTitle")
        : paused
          ? text("arcade.pausedTitle")
          : text("arcade.readyTitle");
    }
    if (overlayAction) {
      overlayAction.textContent = over
        ? text("arcade.playAgain")
        : paused
          ? text("arcade.resume")
          : text("arcade.start");
    }
    if (status) {
      if (over) status.textContent = newBest ? format(text("arcade.newBest"), { score: game.score() }) : format(text("arcade.gameOver"), { score: game.score() });
      else if (paused) status.textContent = text("arcade.paused");
      else if (running) status.textContent = text("arcade.running");
      else status.textContent = text("arcade.ready");
    }
    if (pauseButton) {
      pauseButton.disabled = !running && !paused;
      pauseButton.textContent = paused ? text("arcade.resume") : text("arcade.pause");
    }
    if (restartButton) restartButton.disabled = !running && !over && !paused;
  }

  function drawIdle() {
    game.reset();
    context.clearRect(0, 0, GAME_DEFS[current].width, GAME_DEFS[current].height);
    game.draw(context);
    updateScore();
  }

  function stopLoop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    document.body.classList.remove("arcade-playing");
  }

  function finish() {
    running = false;
    paused = false;
    over = true;
    stopLoop();
    const score = game.score();
    if (score > 0 && score > (best ?? -1)) {
      best = score;
      newBest = true;
      writeBest(current, best);
    }
    updateScore();
    updateOverlay();
    overlayAction?.focus({ preventScroll: true });
    stage?.classList.remove("is-running");
  }

  function loop(time) {
    if (!running) return;
    const dt = Math.min(0.04, Math.max(0, (time - lastTime) / 1000));
    lastTime = time;
    game.update(dt);
    context.clearRect(0, 0, GAME_DEFS[current].width, GAME_DEFS[current].height);
    game.draw(context);
    updateScore();
    if (game.isOver()) {
      finish();
      return;
    }
    frame = requestAnimationFrame(loop);
  }

  function begin() {
    over = false;
    paused = false;
    newBest = false;
    game.clearInput?.();
    game.reset();
    running = true;
    lastTime = performance.now();
    document.body.classList.add("arcade-playing");
    stage?.classList.add("is-running");
    updateScore();
    updateOverlay();
    canvas.focus({ preventScroll: true });
    frame = requestAnimationFrame(loop);
  }

  function pause() {
    if (!running) return;
    running = false;
    paused = true;
    stopLoop();
    game.clearInput?.();
    updateOverlay();
  }

  function resume() {
    if (!paused || over) return;
    paused = false;
    running = true;
    lastTime = performance.now();
    document.body.classList.add("arcade-playing");
    updateOverlay();
    canvas.focus({ preventScroll: true });
    frame = requestAnimationFrame(loop);
  }

  function selectGame(id) {
    if (!engines[id]) return;
    stopLoop();
    running = false;
    paused = false;
    over = false;
    newBest = false;
    current = id;
    game = engines[current];
    best = readBest(current);
    setCanvasSize();
    game.reset();
    updateMeta();
    drawIdle();
    updateOverlay();
    stage?.classList.remove("is-running");
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => selectGame(card.dataset.arcadeGame));
  });

  overlayAction?.addEventListener("click", () => {
    if (over || (!running && !paused)) begin();
    else if (paused) resume();
  });
  pauseButton?.addEventListener("click", () => {
    if (paused) resume();
    else pause();
  });
  restartButton?.addEventListener("click", begin);

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true']"))) return;
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.key.toLowerCase() === "p" && running) {
      event.preventDefault();
      pause();
      return;
    }
    if (!running || over || paused) return;
    if (game.keyDown(event)) event.preventDefault();
  });

  document.addEventListener("keyup", (event) => {
    if (!running) return;
    if (game.keyUp(event)) event.preventDefault();
  });

  touchButtons.forEach((button) => {
    const action = button.dataset.arcadeControl;
    const press = (event) => {
      if (!running || over || paused) return;
      event.preventDefault();
      button.classList.add("is-held");
      game.control(action, true);
    };
    const release = (event) => {
      if (event) event.preventDefault();
      button.classList.remove("is-held");
      game.control(action, false);
    };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && running) pause();
  });
  window.addEventListener("blur", () => {
    if (running) pause();
  });

  setCanvasSize();
  game.reset();
  updateMeta();
  drawIdle();
  updateOverlay();

  if (typeof ResizeObserver === "function") {
    const resizeObserver = new ResizeObserver(() => {
      if (!canvas.isConnected) return;
      setCanvasSize();
      context.clearRect(0, 0, GAME_DEFS[current].width, GAME_DEFS[current].height);
      if (running || paused) game.draw(context);
      else drawIdle();
    });
    resizeObserver.observe(canvas.parentElement ?? canvas);
  }

  return {
    refresh() {
      updateMeta();
      updateOverlay();
      if (!running) drawIdle();
    },
  };
}
