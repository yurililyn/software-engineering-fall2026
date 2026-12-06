import * as THREE from "../vendor/three.module.js";

const P = {
  deep: 0x0b0e17,
  floor: 0x151a29,
  floor2: 0x1e2538,
  grid: 0x384461,
  dark: 0x171d2e,
  panel: 0x242d45,
  panel2: 0x354261,
  indigo: 0x2f436e,
  metal: 0x9aa6bd,
  metalDark: 0x4d5870,
  wood: 0x94582c,
  woodDark: 0x5c3318,
  woodLight: 0xc98646,
  spruce: 0xe6ad5c,
  mahogany: 0x7d2926,
  cream: 0xf2e8d4,
  bone: 0xeee9df,
  white: 0xf8f5ee,
  silver: 0xc6cfde,
  teal: 0x4ec4a8,
  cyan: 0x56b8e0,
  sky: 0x5494e8,
  cobalt: 0x356cc4,
  violet: 0x8d6de6,
  lavender: 0xb49af0,
  magenta: 0xd45b8f,
  pink: 0xe688b0,
  coral: 0xe05a4f,
  cherry: 0xa62938,
  red: 0xd6403c,
  crimson: 0xd9463b,
  orange: 0xe67e35,
  amber: 0xf0b848,
  gold: 0xe2b04a,
  lime: 0x8cc952,
  mint: 0x4ec98c,
  green: 0x3fa65c,
  greenDark: 0x286e3d,
  brass: 0xd9a23d,
  terracotta: 0xc95e3c,
};

const BOX = new THREE.BoxGeometry(1, 1, 1);
const materials = new Map();

const CAMERAS = {
  home: { direction: [.48, .34, 1], fov: 34, anchor: .47 },
  instruments: { direction: [.22, .33, 1], fov: 33, anchor: .46 },
  music: { direction: [.36, .3, 1], fov: 33, anchor: .46 },
  notFound: { direction: [.36, .27, 1], fov: 33, anchor: .47 },
};

function mat(color, glow = false) {
  const key = `${glow ? "glow" : "solid"}:${color}`;
  if (!materials.has(key)) {
    materials.set(key, glow
      ? new THREE.MeshBasicMaterial({ color })
      : new THREE.MeshLambertMaterial({ color }));
  }
  return materials.get(key);
}

function vox(parent, size, position, color, options = {}) {
  const mesh = new THREE.Mesh(BOX, options.material ?? mat(color, options.glow));
  mesh.position.set(...position);
  mesh.scale.set(...size);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, radius, height, position, color, options = {}) {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, options.segments ?? 8);
  const mesh = new THREE.Mesh(geometry, options.material ?? mat(color, options.glow));
  mesh.position.set(...position);
  mesh.rotation.set(...(options.rotation ?? [0, 0, 0]));
  mesh.scale.set(...(options.scale ?? [1, 1, 1]));
  parent.add(mesh);
  return mesh;
}

function disc(parent, radius, thickness, position, color, options = {}) {
  return cylinder(parent, radius, thickness, position, color, {
    ...options,
    rotation: [Math.PI / 2, 0, 0],
  });
}

function ring(parent, radius, tube, position, color, options = {}) {
  const geometry = new THREE.TorusGeometry(radius, tube, 5, options.segments ?? 14);
  const mesh = new THREE.Mesh(geometry, options.material ?? mat(color, options.glow));
  mesh.position.set(...position);
  mesh.rotation.set(...(options.rotation ?? [0, 0, 0]));
  parent.add(mesh);
  return mesh;
}

function node(parent, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const group = new THREE.Group();
  group.position.set(...position);
  group.rotation.set(...rotation);
  parent.add(group);
  return group;
}

function flashable(nodeValue, amount = .06) {
  nodeValue.userData.baseScale = nodeValue.scale.clone();
  nodeValue.userData.flashAmount = amount;
  nodeValue.userData.flash = 0;
  return nodeValue;
}

function tagInteractive(object, kind, extra = {}) {
  object.userData.interactive = { kind, target: object, ...extra };
  object.traverse((child) => {
    if (child.isMesh) child.userData.interactiveRoot = object;
  });
  return object;
}

function registerThrowable(list, object, floorY = .35) {
  const entry = {
    object,
    restPos: object.position.clone(),
    restRot: object.rotation.clone(),
    floorY,
    state: "rest",
    vel: new THREE.Vector3(),
    rotVel: new THREE.Vector3(),
    age: 0,
    bounces: 0,
    returnStartPos: new THREE.Vector3(),
    returnStartRot: new THREE.Euler(),
    returnT: 0,
  };
  object.userData.throwable = entry;
  tagInteractive(object, "throwable", { throwable: entry });
  list.push(entry);
  return entry;
}

const shadowMaterial = new THREE.MeshBasicMaterial({
  color: 0x04050a,
  transparent: true,
  opacity: .38,
  depthWrite: false,
});

function contactShadow(parent, position, size) {
  return vox(parent, [size[0], .015, size[1]], [position[0], .235, position[1]], 0, {
    material: shadowMaterial,
  });
}

function cable(parent, points, color = P.dark) {
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x1, z1] = points[index];
    const [x2, z2] = points[index + 1];
    const length = Math.hypot(x2 - x1, z2 - z1);
    const box = vox(parent, [.055, .035, length], [(x1 + x2) / 2, .225, (z1 + z2) / 2], color);
    box.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  }
}

function buildBase(parent, width = 8.8, depth = 6.6, frontTrim = P.teal, sideTrim = P.violet) {
  vox(parent, [width, .5, depth], [0, -.25, 0], P.deep);
  vox(parent, [width - .65, .18, depth - .65], [0, .09, 0], P.floor2);
  vox(parent, [width - .35, .08, .1], [0, .21, depth / 2 - .35], frontTrim, { glow: true });
  vox(parent, [width - .35, .08, .1], [0, .21, -depth / 2 + .35], P.grid);
  vox(parent, [.1, .08, depth - .35], [width / 2 - .35, .21, 0], P.grid);
  vox(parent, [.1, .08, depth - .35], [-width / 2 + .35, .21, 0], sideTrim, { glow: true });
  let index = 0;
  for (let x = -width / 2 + 1.1; x <= width / 2 - 1.1; x += 1.35) {
    for (let z = -depth / 2 + 1; z <= depth / 2 - 1; z += 1.3) {
      if (index % 3 === 0) {
        vox(parent, [.1, .04, .1], [x, .2, z], index % 6 === 0 ? P.cobalt : P.grid);
      }
      index += 1;
    }
  }
}

/* 1. HOME: Vibrant Interactive Pixel Studio Desk */
function buildHome(model) {
  buildBase(model, 8.8, 6.8, P.teal, P.violet);
  const throwables = [];

  // Colorful indigo studio rug with teal & amber borders
  const rug = node(model, [0, .205, .35]);
  vox(rug, [5.4, .03, 3.8], [0, 0, 0], P.indigo);
  vox(rug, [4.6, .032, 3.1], [0, .003, 0], P.panel);
  vox(rug, [5.15, .035, .08], [0, .006, -1.78], P.teal, { glow: true });
  vox(rug, [5.15, .035, .08], [0, .006, 1.78], P.teal, { glow: true });
  vox(rug, [.08, .035, 3.56], [-2.54, .006, 0], P.amber, { glow: true });
  vox(rug, [.08, .035, 3.56], [2.54, .006, 0], P.amber, { glow: true });

  // Warm walnut desk + glowing RGB rear underglow strip
  const desk = node(model, [0, 0, -.55]);
  vox(desk, [6.6, .24, 2.95], [0, 1.56, 0], P.woodDark);
  vox(desk, [6.68, .07, 3.02], [0, 1.67, 0], P.woodLight);
  vox(desk, [6.2, .12, 2.55], [0, 1.39, -.05], P.dark);
  // RGB underglow light bars under desk edge
  vox(desk, [2.8, .05, .06], [-1.35, 1.44, 1.32], P.cyan, { glow: true });
  vox(desk, [2.8, .05, .06], [1.45, 1.44, 1.32], P.violet, { glow: true });

  for (const z of [-1.1, 1.1]) {
    vox(desk, [.16, 1.32, .16], [-2.95, .74, z], P.metalDark);
  }
  vox(desk, [.16, .12, 2.26], [-2.95, .28, 0], P.metalDark);

  // Openable 3-drawer right pedestal (Drawer 1: pens/notebooks, Drawer 2: Norwegian Wood, Drawer 3: PlayStation controller)
  const pedestal = node(desk, [2.38, .82, .05]);
  // Hollow outer cabinet housing so drawers slide cleanly out from inside
  vox(pedestal, [.08, 1.24, 2.32], [-.59, 0, 0], P.panel);
  vox(pedestal, [.08, 1.24, 2.32], [.59, 0, 0], P.panel);
  vox(pedestal, [1.26, 1.24, .08], [0, 0, -1.12], P.panel);
  vox(pedestal, [1.26, .08, 2.32], [0, .58, 0], P.panel);
  vox(pedestal, [1.26, .08, 2.32], [0, -.58, 0], P.panel);
  vox(pedestal, [1.14, .04, 2.22], [0, .19, -.02], P.dark);
  vox(pedestal, [1.14, .04, 2.22], [0, -.19, -.02], P.dark);

  const drawers = [];
  const drawerHandles = [P.teal, P.amber, P.coral];
  for (let row = 0; row < 3; row += 1) {
    const y = .38 - row * .38;
    const drawer = node(pedestal, [0, y, 0]);
    // Front face & handle
    vox(drawer, [1.12, .31, .06], [0, 0, 1.18], P.panel2);
    vox(drawer, [.34, .05, .08], [0, .02, 1.24], drawerHandles[row], { glow: true });
    // Interior tray box
    vox(drawer, [1.04, .04, 1.46], [0, -.13, .44], P.woodDark);
    vox(drawer, [.05, .24, 1.46], [-.5, -.02, .44], P.wood);
    vox(drawer, [.05, .24, 1.46], [.5, -.02, .44], P.wood);
    vox(drawer, [1.04, .24, .05], [0, -.02, -.28], P.wood);

    if (row === 0) {
      // Drawer 1: Notebooks & pens
      const nb1 = node(drawer, [-.2, -.08, .72], [0, .06, 0]);
      vox(nb1, [.42, .05, .56], [0, 0, 0], P.cream);
      vox(nb1, [.44, .022, .58], [0, .032, 0], P.cobalt);
      vox(nb1, [.22, .016, .08], [.02, .046, -.1], P.cream);
      for (let r = 0; r < 5; r += 1) {
        vox(nb1, [.04, .06, .028], [-.21, .005, -.22 + r * .11], P.gold);
      }
      const nb2 = node(drawer, [.25, -.08, .54], [0, -.12, 0]);
      vox(nb2, [.32, .045, .42], [0, 0, 0], P.cream);
      vox(nb2, [.34, .02, .44], [0, .028, 0], P.terracotta);
      vox(nb2, [.18, .014, .06], [0, .04, -.06], P.amber);
      // 3 colorful pens & pencil
      const pen1 = node(drawer, [.2, -.09, .92], [0, .24, 0]);
      vox(pen1, [.045, .04, .44], [0, 0, 0], P.amber);
      vox(pen1, [.045, .04, .06], [0, 0, -.24], P.pink);
      vox(pen1, [.03, .03, .06], [0, 0, .24], P.dark);
      const pen2 = node(drawer, [.32, -.09, .9], [0, -.15, 0]);
      vox(pen2, [.045, .04, .42], [0, 0, 0], P.teal);
      vox(pen2, [.05, .045, .1], [0, 0, -.18], P.gold);
      const pen3 = node(drawer, [.05, -.09, 1.02], [0, 1.38, 0]);
      vox(pen3, [.042, .038, .38], [0, 0, 0], P.cherry);
      vox(pen3, [.046, .042, .09], [0, 0, .16], P.silver);
    } else if (row === 1) {
      // Drawer 2: "Norwegian Wood" by Haruki Murakami (classic iconic red & forest-green cover)
      const book = node(drawer, [0, -.06, .74], [0, -.1, 0]);
      // Crisp cream page block
      vox(book, [.64, .085, .8], [0, 0, 0], P.cream);
      // Classic deep crimson front cover + iconic forest-green left/lower wood band
      vox(book, [.66, .026, .82], [0, .052, 0], 0x9e282c);
      vox(book, [.23, .03, .82], [-.215, .054, 0], 0x26593b);
      vox(book, [.66, .03, .14], [0, .054, .34], 0x26593b);
      // Minimalist white title bars ("NORWEGIAN WOOD" + "HARUKI MURAKAMI")
      vox(book, [.34, .016, .05], [.1, .072, -.24], P.white);
      vox(book, [.26, .016, .045], [.08, .072, -.15], P.white);
      vox(book, [.24, .014, .03], [.1, .072, .22], P.cream);
      // Iconic tiny woodland pine/circle emblem on the cover
      vox(book, [.14, .016, .14], [.1, .072, .03], 0x1b3d29);
      vox(book, [.05, .018, .09], [.1, .074, .03], P.amber);
      // Red spine strip
      vox(book, [.04, .1, .82], [-.33, .005, 0], 0x7d1e22);
    } else {
      // Drawer 3: PlayStation Controller (DualSense-inspired white/black body, blue touchpad glow, 4 iconic buttons)
      const ps = node(drawer, [0, -.06, .78], [.12, .08, 0]);
      // Main white contoured shell + dark lower core
      vox(ps, [.64, .075, .36], [0, .01, -.02], P.white);
      vox(ps, [.48, .065, .28], [0, -.01, .04], P.dark);
      // Left & right angled DualSense grips
      vox(ps, [.18, .075, .36], [-.32, -.02, .14], P.white, { rotation: [0, .28, 0] });
      vox(ps, [.18, .075, .36], [.32, -.02, .14], P.white, { rotation: [0, -.28, 0] });
      vox(ps, [.14, .05, .22], [-.28, -.03, .16], P.dark, { rotation: [0, .28, 0] });
      vox(ps, [.14, .05, .22], [.28, -.03, .16], P.dark, { rotation: [0, -.28, 0] });
      // Shoulder bumpers (L1/R1)
      vox(ps, [.18, .045, .06], [-.23, .02, -.2], P.dark);
      vox(ps, [.18, .045, .06], [.23, .02, -.2], P.dark);
      // Center matte-black touchpad + signature glowing blue DualSense light strips
      vox(ps, [.24, .032, .17], [0, .055, -.07], P.deep);
      vox(ps, [.024, .034, .16], [-.13, .057, -.07], P.sky, { glow: true });
      vox(ps, [.024, .034, .16], [.13, .057, -.07], P.sky, { glow: true });
      // Left D-pad cross
      vox(ps, [.13, .028, .042], [-.23, .055, -.04], P.panel2);
      vox(ps, [.042, .028, .13], [-.23, .055, -.04], P.panel2);
      // Right 4 PlayStation face buttons (Triangle green, Circle coral, Cross blue, Square pink)
      vox(ps, [.042, .03, .042], [.23, .058, -.1], P.mint, { glow: true });
      vox(ps, [.042, .03, .042], [.29, .058, -.04], P.coral, { glow: true });
      vox(ps, [.042, .03, .042], [.23, .058, .02], P.sky, { glow: true });
      vox(ps, [.042, .03, .042], [.17, .058, -.04], P.pink, { glow: true });
      // Dual symmetric black analog thumbsticks
      cylinder(ps, .048, .055, [-.12, .068, .09], P.deep, { segments: 8 });
      cylinder(ps, .048, .055, [.12, .068, .09], P.deep, { segments: 8 });
    }

    drawer.userData.open = false;
    drawer.userData.slide = 0;
    tagInteractive(drawer, "drawer", { drawerIndex: row });
    drawers.push(drawer);
  }
  for (const x of [-.52, .52]) {
    for (const z of [-1.02, 1.02]) {
      vox(pedestal, [.1, .16, .1], [x, -.68, z], P.dark);
    }
  }

  vox(desk, [4.6, .14, .18], [-.4, .75, -1.05], P.metalDark);
  vox(desk, [2.4, .18, .28], [-.4, 1.26, -1.02], P.dark);

  // Desk mat with classic sage/plum stitched trim
  vox(desk, [3.65, .035, 1.48], [-.25, 1.72, .52], P.deep);
  vox(desk, [3.69, .025, .04], [-.25, 1.725, 1.25], P.teal, { glow: true });
  vox(desk, [3.69, .025, .04], [-.25, 1.725, -.21], P.violet, { glow: true });

  // Main Monitor with clean separation (~6px gap) between sidebar and syntax-highlighted code lines
  const monitor = node(desk, [-.22, 2.86, -.85]);
  vox(desk, [.32, .12, .32], [-.22, 1.76, -1.1], P.metalDark);
  vox(desk, [.14, 1.02, .14], [-.22, 2.26, -1.1], P.metal);
  vox(desk, [.16, .16, .28], [-.22, 2.75, -.98], P.metalDark);
  vox(monitor, [2.95, 1.78, .22], [0, 0, 0], P.dark);
  vox(monitor, [2.82, 1.64, .06], [0, 0, .11], P.panel);
  const screenMaterial = new THREE.MeshBasicMaterial({ color: 0x101322 });
  const screen = vox(monitor, [2.66, 1.48, .04], [0, 0, .14], 0, { material: screenMaterial });
  vox(monitor, [.46, 1.44, .05], [-1.08, 0, .165], P.panel2);
  const sidebarColors = [P.coral, P.teal, P.amber, P.violet, P.mint, P.sky];
  for (let row = 0; row < 6; row += 1) {
    vox(monitor, [.3, .05, .05], [-1.08, .52 - row * .19, .185], sidebarColors[row], { glow: row === 1 || row === 3 });
  }
  const codeLineMeshes = [];
  // Shifted right cleanly so every line starts at x >= -0.58 (well clear of sidebar right edge -0.85)
  const codeLines = [
    [-.02, .52, 1.04, P.cyan],
    [.14, .34, 1.32, P.lime],
    [.12, .16, 1.18, P.amber],
    [.18, -.02, 1.38, P.magenta],
    [.02, -.2, 1.0, P.sky],
    [.08, -.38, 1.2, P.mint],
  ];
  for (const [cx, cy, cw, color] of codeLines) {
    const lineMesh = vox(monitor, [cw, .055, .05], [cx, cy, .175], color, { glow: true });
    lineMesh.userData.baseWidth = cw;
    codeLineMeshes.push(lineMesh);
  }
  const cursorBlock = vox(monitor, [.12, .09, .06], [.8, -.38, .18], P.amber, { glow: true });
  vox(monitor, [2.64, .1, .05], [0, -.68, .17], P.cobalt, { glow: true });
  vox(monitor, [.34, .12, .16], [0, .94, .04], P.panel2);
  vox(monitor, [.07, .07, .06], [0, .94, .12], P.mint, { glow: true });
  monitor.userData.mode = 0;
  monitor.userData.flash = 0;
  tagInteractive(monitor, "monitor");

  // Side vertical monitor positioned cleanly clear of left speaker & books
  const sideMonitor = node(desk, [-2.58, 2.74, -.58], [0, .38, 0]);
  vox(sideMonitor, [.14, .88, .14], [0, -.66, -.18], P.metalDark);
  vox(sideMonitor, [1.02, 1.64, .18], [0, 0, 0], P.dark);
  const sideScreenMat = new THREE.MeshBasicMaterial({ color: 0x0e1320 });
  vox(sideMonitor, [.86, 1.44, .04], [0, 0, .105], 0, { material: sideScreenMat });
  const sideColors = [P.teal, P.amber, P.lavender, P.mint, P.coral, P.cyan, P.lime];
  for (let row = 0; row < 7; row += 1) {
    vox(sideMonitor, [.62 - (row % 3) * .12, .055, .04], [-.06 + (row % 2) * .06, .54 - row * .17, .125], sideColors[row], { glow: true });
  }
  tagInteractive(sideMonitor, "side-monitor");

  // Custom Colorful Mechanical Keyboard (coral ESC, teal WASD, amber Enter, violet mods)
  const keyboard = node(desk, [-.46, 1.76, .62]);
  vox(keyboard, [2.05, .1, .76], [0, 0, 0], P.panel);
  vox(keyboard, [1.96, .05, .68], [0, .06, 0], P.deep);
  const keycaps = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const isWasd = (row === 1 && col === 2) || (row === 2 && col >= 1 && col <= 3);
      const isEnter = row === 2 && col === 11;
      const isEsc = row === 0 && col === 0;
      const isMod = col === 0 || col === 11;
      const color = isEsc ? P.coral : isWasd ? P.teal : isEnter ? P.amber : isMod ? P.lavender : P.cream;
      const cap = vox(keyboard, [.12, .065, .115], [-.85 + col * .152, .105, -.23 + row * .15], color, { glow: isWasd || isEsc || isEnter });
      cap.userData.baseY = .105;
      cap.userData.press = 0;
      keycaps.push(cap);
    }
  }
  const spacebar = vox(keyboard, [.92, .065, .115], [-.14, .105, .25], P.cyan, { glow: true });
  spacebar.userData.baseY = .105;
  spacebar.userData.press = 0;
  keycaps.push(spacebar);
  vox(keyboard, [2.05, .08, .28], [0, -.01, .56], P.wood);
  for (let index = 0; index < 8; index += 1) {
    vox(keyboard, [.055, .055, .055], [-.32 + index * .075, .02, -.48], index % 2 === 0 ? P.teal : P.magenta, { glow: true });
  }
  tagInteractive(keyboard, "keyboard");

  // Mouse (cleanly spaced right of keyboard, clear of mug)
  const mouse = node(desk, [1.08, 1.76, .64]);
  vox(mouse, [.38, .12, .58], [0, .02, 0], P.panel2);
  vox(mouse, [.34, .06, .42], [0, .09, .05], P.panel);
  vox(mouse, [.07, .07, .14], [0, .11, -.12], P.cyan, { glow: true });
  vox(mouse, [.39, .03, .5], [0, -.01, 0], P.magenta, { glow: true });
  mouse.userData.baseY = 1.76;
  mouse.userData.baseX = 1.08;
  mouse.userData.hop = 0;
  tagInteractive(mouse, "mouse");

  // PC Tower (spaced cleanly right of right monitor speaker)
  const tower = node(desk, [2.72, 2.66, -.58], [0, -.12, 0]);
  vox(tower, [.94, 1.92, 1.48], [0, 0, 0], P.panel);
  vox(tower, [.84, 1.76, .06], [0, 0, .75], P.dark);
  for (let vent = 0; vent < 6; vent += 1) {
    vox(tower, [.62, .05, .04], [0, .62 - vent * .16, .79], vent % 2 === 0 ? P.metalDark : P.indigo);
  }
  vox(tower, [.09, .09, .05], [-.25, -.64, .79], P.mint, { glow: true });
  vox(tower, [.09, .09, .05], [-.09, -.64, .79], P.coral, { glow: true });
  vox(tower, [.06, 1.44, 1.08], [-.46, .04, .04], P.deep);
  vox(tower, [.12, .12, .84], [-.4, -.14, .04], P.magenta, { glow: true });
  vox(tower, [.08, .44, .08], [-.4, .34, -.12], P.amber, { glow: true });
  vox(tower, [.08, .44, .08], [-.4, .34, .02], P.cyan, { glow: true });
  const fans = [];
  const fanColors = [P.cyan, P.violet];
  for (let i = 0; i < 2; i += 1) {
    const fy = i === 0 ? .36 : -.28;
    const fan = node(tower, [-.46, fy, .35], [0, -Math.PI / 2, 0]);
    ring(fan, .2, .028, [0, 0, 0], fanColors[i], { segments: 10, glow: true });
    vox(fan, [.3, .05, .03], [0, 0, .01], P.white, { glow: true });
    vox(fan, [.05, .3, .03], [0, 0, .01], P.white, { glow: true });
    fans.push(fan);
  }
  tower.userData.turbo = 0;
  tagInteractive(tower, "tower");

  // Studio Monitor Speakers (spaced cleanly outside main monitor bezel with zero clipping)
  const deskSpeakers = [];
  for (const [x, rotY] of [[-1.96, .16], [1.62, -.16]]) {
    const spk = node(desk, [x, 2.12, -.88], [0, rotY, 0]);
    vox(spk, [.52, .8, .5], [0, 0, 0], P.woodDark);
    vox(spk, [.42, .7, .04], [0, 0, .255], P.dark);
    cylinder(spk, .14, .05, [0, -.13, .28], P.gold, { rotation: [Math.PI / 2, 0, 0], segments: 10, glow: true });
    cylinder(spk, .075, .05, [0, .19, .28], P.teal, { rotation: [Math.PI / 2, 0, 0], segments: 10, glow: true });
    flashable(spk, .09);
    tagInteractive(spk, "desk-speaker");
    deskSpeakers.push(spk);
  }

  // Warm Amber Desk Lamp (spaced cleanly forward of speaker & left of PC tower)
  const lamp = node(desk, [1.86, 1.72, .22], [0, -.28, 0]);
  cylinder(lamp, .22, .08, [0, .04, 0], P.cobalt, { segments: 10 });
  vox(lamp, [.06, .74, .06], [.06, .42, 0], P.brass, { rotation: [0, 0, -.16] });
  vox(lamp, [.06, .7, .06], [-.08, 1.02, 0], P.brass, { rotation: [0, 0, .4] });
  const shadeMat = new THREE.MeshBasicMaterial({ color: P.amber });
  const bulbMat = new THREE.MeshBasicMaterial({ color: P.cream });
  const shade = vox(lamp, [.46, .3, .38], [-.3, 1.24, 0], 0, { rotation: [0, 0, -.25], material: shadeMat });
  vox(lamp, [.16, .12, .16], [-.28, 1.08, 0], 0, { material: bulbMat });
  lamp.userData.on = true;
  lamp.userData.shadeMat = shadeMat;
  lamp.userData.bulbMat = bulbMat;
  tagInteractive(lamp, "lamp");

  // Ceramic Coffee Mug with warm rising steam (clear of mouse & lamp, throwable!)
  const mug = node(desk, [1.88, 1.84, 1.04]);
  cylinder(mug, .15, .28, [0, 0, 0], P.cobalt, { segments: 10 });
  vox(mug, [.1, .15, .06], [.17, 0, 0], P.sky);
  cylinder(mug, .12, .03, [0, .13, 0], P.woodDark, { segments: 10 });
  const steam = [];
  for (let index = 0; index < 3; index += 1) {
    const puff = vox(mug, [.07, .07, .07], [-.04 + index * .04, .26 + index * .14, 0], P.cream, { glow: true });
    puff.userData.baseY = puff.position.y;
    puff.userData.phase = index * 2.1;
    steam.push(puff);
  }
  registerThrowable(throwables, mug, .38);

  // Terracotta Potted Plant (front-left corner, clear of books & headphones, throwable!)
  const plant = node(desk, [-2.94, 1.84, 1.02]);
  cylinder(plant, .22, .32, [0, 0, 0], P.terracotta, { segments: 10 });
  cylinder(plant, .25, .07, [0, .15, 0], P.orange, { segments: 10 });
  for (const [x, y, z, s, c] of [
    [0, .37, 0, .26, P.green],
    [-.18, .31, .11, .2, P.greenDark],
    [.2, .33, -.08, .22, P.mint],
    [.05, .56, -.05, .18, P.lime],
    [-.11, .5, -.14, .16, P.greenDark],
    [.13, .46, .14, .16, P.green],
    [.04, .68, -.04, .09, P.coral],
  ]) {
    vox(plant, [s, s, s], [x, y, z], c, { glow: c === P.coral });
  }
  registerThrowable(throwables, plant, .38);

  // Gaming Headphones on Stand (spaced cleanly between desk mat & books, throwable!)
  const hpStand = node(desk, [-2.26, 1.72, .56], [0, .3, 0]);
  vox(hpStand, [.32, .06, .32], [0, .03, 0], P.indigo);
  vox(hpStand, [.06, .7, .06], [0, .38, 0], P.silver);
  vox(hpStand, [.44, .08, .1], [0, .75, 0], P.violet);
  vox(hpStand, [.11, .3, .2], [-.22, .52, 0], P.dark);
  vox(hpStand, [.11, .3, .2], [.22, .52, 0], P.dark);
  vox(hpStand, [.04, .22, .16], [-.29, .52, 0], P.magenta, { glow: true });
  vox(hpStand, [.04, .22, .16], [.29, .52, 0], P.teal, { glow: true });
  registerThrowable(throwables, hpStand, .26);

  // Retro Camera (spaced cleanly between monitor & mouse, throwable!)
  const cam = node(desk, [.78, 1.82, -.24], [0, -.22, 0]);
  vox(cam, [.4, .23, .19], [0, 0, 0], P.panel2);
  vox(cam, [.4, .07, .195], [0, .1, 0], P.silver);
  vox(cam, [.15, .075, .11], [-.06, .15, 0], P.coral);
  cylinder(cam, .085, .11, [.04, 0, .13], P.dark, { rotation: [Math.PI / 2, 0, 0], segments: 10 });
  cylinder(cam, .052, .04, [.04, 0, .19], P.cyan, { rotation: [Math.PI / 2, 0, 0], segments: 10, glow: true });
  registerThrowable(throwables, cam, .34);

  // Tosha Desk Cat Figurine (cleanly forward of left speaker & behind keyboard, throwable!)
  const deskCat = node(desk, [-1.42, 1.82, -.18], [0, .32, 0]);
  vox(deskCat, [.22, .19, .28], [0, 0, 0], P.dark);
  vox(deskCat, [.19, .13, .13], [0, -.02, .11], P.bone);
  vox(deskCat, [.21, .19, .19], [0, .17, .09], P.bone);
  vox(deskCat, [.21, .08, .15], [0, .23, .07], P.dark);
  vox(deskCat, [.055, .075, .05], [-.065, .29, .09], P.dark);
  vox(deskCat, [.055, .075, .05], [.065, .29, .09], P.dark);
  vox(deskCat, [.04, .04, .03], [-.048, .19, .195], P.lime, { glow: true });
  vox(deskCat, [.04, .04, .03], [.048, .19, .195], P.lime, { glow: true });
  vox(deskCat, [.04, .03, .03], [0, .14, .195], P.pink, { glow: true });
  vox(deskCat, [.055, .2, .055], [0, .11, -.16], P.dark, { rotation: [-.3, 0, 0] });
  registerThrowable(throwables, deskCat, .34);

  // Stacked Books (left mid-desk, clear of plant, headphones & side monitor, throwable!)
  const books = node(desk, [-2.9, 1.78, .18]);
  const bookColors = [P.cherry, P.teal, P.amber];
  for (let index = 0; index < 3; index += 1) {
    vox(books, [.6, .1, .44], [index * .035, index * .1, 0], bookColors[index], { rotation: [0, index * .06, 0] });
    vox(books, [.56, .065, .4], [index * .035, index * .1, .02], P.cream, { rotation: [0, index * .06, 0] });
  }
  registerThrowable(throwables, books, .28);

  // Ergonomic Studio Chair (strictly outside desk & right drawer pedestal, movable & spinnable!)
  const chair = node(model, [-.55, .21, 1.62], [0, 2.72, 0]);
  for (let leg = 0; leg < 5; leg += 1) {
    const angle = (Math.PI * 2 * leg) / 5;
    vox(chair, [.09, .07, .62], [Math.sin(angle) * .28, .12, Math.cos(angle) * .28], P.metalDark, { rotation: [0, angle, 0] });
    vox(chair, [.09, .09, .09], [Math.sin(angle) * .54, .05, Math.cos(angle) * .54], P.cobalt);
  }
  cylinder(chair, .08, .66, [0, .48, 0], P.metal, { segments: 8 });
  vox(chair, [1.14, .18, 1.08], [0, .86, 0], P.panel);
  vox(chair, [1.02, .06, .96], [0, .96, 0], P.indigo);
  vox(chair, [1.04, 1.24, .18], [0, 1.56, -.46], P.panel);
  vox(chair, [.82, 1.02, .06], [0, 1.56, -.36], P.indigo);
  vox(chair, [.68, .22, .12], [0, 1.24, -.32], P.teal, { glow: true });
  vox(chair, [.54, .24, .14], [0, 2.26, -.44], P.cobalt);
  for (const sx of [-.62, .62]) {
    vox(chair, [.08, .38, .08], [sx, 1.08, -.06], P.metalDark);
    vox(chair, [.14, .08, .64], [sx, 1.28, -.04], P.dark);
  }
  chair.userData.spinVel = 0;
  chair.userData.targetPos = chair.position.clone();
  chair.userData.hop = 0;
  tagInteractive(chair, "chair");

  cable(model, [[2.1, -1.5], [1.2, -1.9], [-.4, -1.75], [-1.8, -2.0]], P.cobalt);
  contactShadow(desk, [0, 0], [6.8, 3.1]);

  return {
    screen,
    screenMaterial,
    sideScreenMat,
    monitor,
    codeLineMeshes,
    shade,
    lamp,
    cursorBlock,
    keycaps,
    mouse,
    tower,
    fans,
    deskSpeakers,
    drawers,
    chair,
    steam,
    throwables,
  };
}

/* 2. SIMULATORS: Colorful Sunburst Acoustic + Cobalt Electric + Orange Distortion Pedal + Marshall + Cherry Drums + Piano */
function buildAcousticBody(parent) {
  const acoustic = node(parent);
  // Warm Sunburst Mahogany & Spruce Dreadnought
  vox(acoustic, [1.16, .64, .32], [0, .74, 0], P.mahogany);
  vox(acoustic, [.98, .86, .32], [0, .74, 0], P.mahogany);
  vox(acoustic, [1.08, .58, .03], [0, .74, .165], P.spruce);
  vox(acoustic, [.9, .78, .03], [0, .74, .165], P.amber);
  vox(acoustic, [.84, .34, .31], [0, 1.22, 0], P.mahogany);
  vox(acoustic, [.76, .34, .03], [0, 1.22, .165], P.spruce);
  vox(acoustic, [.96, .48, .31], [0, 1.56, 0], P.mahogany);
  vox(acoustic, [.78, .62, .31], [0, 1.58, 0], P.mahogany);
  vox(acoustic, [.88, .42, .03], [0, 1.56, .165], P.spruce);
  vox(acoustic, [.72, .54, .03], [0, 1.58, .165], P.amber);
  vox(acoustic, [1.18, .04, .04], [0, .42, .168], P.cream);
  vox(acoustic, [.8, .04, .04], [0, 1.88, .168], P.cream);

  // Soundhole + golden rosette ring
  vox(acoustic, [.36, .36, .024], [0, 1.32, .172], P.gold);
  vox(acoustic, [.28, .28, .03], [0, 1.32, .178], P.deep);
  vox(acoustic, [.34, .18, .03], [0, 1.32, .178], P.deep);
  vox(acoustic, [.18, .34, .03], [0, 1.32, .178], P.deep);
  // Tortoiseshell pickguard
  vox(acoustic, [.24, .34, .02], [.26, 1.08, .178], P.cherry);
  vox(acoustic, [.18, .2, .02], [.31, .98, .178], P.mahogany);
  // Bridge & ivory saddle
  vox(acoustic, [.46, .11, .04], [0, .7, .182], P.woodDark);
  vox(acoustic, [.32, .028, .045], [0, .72, .19], P.cream);

  vox(acoustic, [.23, 1.86, .14], [0, 2.58, .06], P.wood);
  vox(acoustic, [.21, 1.94, .04], [0, 2.5, .158], P.woodDark);
  vox(acoustic, [.22, .035, .05], [0, 3.45, .17], P.cream);
  for (let fret = 0; fret < 11; fret += 1) {
    vox(acoustic, [.215, .016, .014], [0, 1.72 + fret * .152, .182], P.gold);
  }

  const strings = [];
  for (let index = 0; index < 6; index += 1) {
    const baseX = -.08 + index * .032;
    const mesh = vox(acoustic, [.012, 2.74, .012], [baseX, 2.09, .195], P.amber);
    mesh.userData.baseX = baseX;
    mesh.userData.baseZ = .195;
    mesh.userData.vibe = 0;
    strings.push(mesh);
  }

  // Headstock + golden pegs + clip-on glowing mint tuner!
  vox(acoustic, [.34, .52, .1], [0, 3.74, .06], P.mahogany);
  vox(acoustic, [.24, .05, .025], [0, 3.92, .115], P.gold);
  vox(acoustic, [.14, .1, .08], [.2, 3.98, .1], P.dark);
  vox(acoustic, [.08, .05, .03], [.2, 3.98, .145], P.mint, { glow: true });
  for (let peg = 0; peg < 3; peg += 1) {
    for (const side of [-1, 1]) {
      vox(acoustic, [.07, .05, .05], [side * .2, 3.6 + peg * .14, .06], P.gold);
      vox(acoustic, [.07, .08, .03], [side * .26, 3.6 + peg * .14, .06], P.cream);
    }
  }

  return { group: acoustic, strings };
}

function buildElectricBody(parent) {
  const electric = node(parent);
  // Vivid Cobalt-Blue Double-Cutaway Electric Guitar + Pearloid Pickguard
  vox(electric, [1.08, .58, .18], [0, .74, .04], P.cobalt);
  vox(electric, [.94, .78, .18], [0, .78, .04], P.cobalt);
  vox(electric, [.78, .42, .18], [0, 1.24, .04], P.cobalt);
  vox(electric, [.24, .56, .18], [-.4, 1.54, .04], P.cobalt);
  vox(electric, [.22, .42, .18], [.36, 1.46, .04], P.cobalt);
  vox(electric, [1.1, .04, .19], [0, .44, .04], P.cyan, { glow: true });
  vox(electric, [.58, .66, .025], [.12, 1.12, .135], P.bone);
  vox(electric, [.26, .34, .025], [-.24, 1.18, .135], P.bone);

  const pickupGlows = [];
  for (const py of [.92, 1.32]) {
    vox(electric, [.4, .15, .04], [0, py, .15], P.dark);
    const barMat = new THREE.MeshBasicMaterial({ color: P.cyan });
    const bar = vox(electric, [.32, .05, .03], [0, py, .175], 0, { material: barMat });
    pickupGlows.push({ mesh: bar, material: barMat });
  }
  vox(electric, [.44, .12, .05], [0, .68, .155], P.silver);
  vox(electric, [.035, .36, .035], [.24, .82, .22], P.silver, { rotation: [.25, 0, -.35] });
  for (let knob = 0; knob < 3; knob += 1) {
    cylinder(electric, .055, .06, [.26 + knob * .06, .68 - knob * .11, .165], P.gold, { rotation: [Math.PI / 2, 0, 0], segments: 8 });
  }

  vox(electric, [.21, 1.92, .12], [0, 2.58, .06], P.spruce);
  vox(electric, [.19, 1.98, .035], [0, 2.52, .135], P.woodDark);
  vox(electric, [.2, .035, .045], [0, 3.48, .148], P.cream);
  for (let fret = 0; fret < 12; fret += 1) {
    vox(electric, [.195, .016, .014], [0, 1.68 + fret * .15, .158], P.silver);
  }

  const strings = [];
  for (let index = 0; index < 6; index += 1) {
    const baseX = -.075 + index * .03;
    const mesh = vox(electric, [.012, 2.8, .012], [baseX, 2.09, .178], P.white);
    mesh.userData.baseX = baseX;
    mesh.userData.baseZ = .178;
    mesh.userData.vibe = 0;
    strings.push(mesh);
  }

  const pickFlashMat = new THREE.MeshBasicMaterial({ color: P.cyan });
  const pickFlash = vox(electric, [.34, .06, .04], [0, 1.12, .21], 0, { material: pickFlashMat });
  pickFlash.visible = false;

  vox(electric, [.26, .64, .09], [.04, 3.82, .06], P.cobalt);
  vox(electric, [.12, .28, .09], [.16, 3.96, .06], P.cobalt);
  for (let peg = 0; peg < 6; peg += 1) {
    vox(electric, [.08, .045, .04], [-.13, 3.58 + peg * .09, .06], P.gold);
  }

  electric.visible = false;
  return { group: electric, strings, pickupGlows, pickFlash, pickFlashMat };
}

function buildGuitarRig(parent, position, rotation) {
  const rig = node(parent, position, rotation);
  const stand = node(rig, [0, 0, -.26]);
  vox(stand, [.065, 1.38, .065], [-.34, .68, .04], P.metalDark, { rotation: [0, 0, .16] });
  vox(stand, [.065, 1.38, .065], [.34, .68, .04], P.metalDark, { rotation: [0, 0, -.16] });
  vox(stand, [.78, .06, .06], [0, .14, .05], P.metal);
  vox(stand, [.07, .07, .42], [-.34, .14, .22], P.coral);
  vox(stand, [.07, .07, .42], [.34, .14, .22], P.coral);

  const holder = node(rig);
  const acoustic = buildAcousticBody(holder);
  const electric = buildElectricBody(holder);
  tagInteractive(holder, "guitar");

  contactShadow(rig, [0, .06], [1.28, .85]);
  return {
    rig,
    holder,
    acoustic,
    electric,
    preset: "acoustic",
    swap: null,
  };
}

/* Iconic Boss-style Orange/Crimson Distortion Stompbox Pedal */
function buildDistortionPedal(parent, position, rotation) {
  const pedal = node(parent, position, rotation);
  vox(pedal, [.64, .22, .86], [0, .11, 0], P.orange);
  vox(pedal, [.68, .05, .9], [0, .025, 0], P.dark);
  vox(pedal, [.56, .04, .78], [0, .23, 0], P.coral);
  vox(pedal, [.56, .08, .28], [0, .26, -.24], P.panel);
  const knobAccents = [P.amber, P.teal, P.white];
  for (let i = 0; i < 3; i += 1) {
    const kx = -.17 + i * .17;
    cylinder(pedal, .052, .07, [kx, .33, -.24], P.deep, { segments: 8 });
    vox(pedal, [.016, .02, .05], [kx, .37, -.26], knobAccents[i], { glow: true });
  }
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x3b1814 });
  const led = vox(pedal, [.09, .05, .09], [0, .31, -.04], 0, { material: ledMat });
  const stompPad = node(pedal, [0, .26, .18]);
  vox(stompPad, [.5, .09, .4], [0, 0, 0], P.dark);
  vox(stompPad, [.42, .025, .3], [0, .05, 0], P.panel2);
  vox(stompPad, [.34, .02, .04], [0, .062, .06], P.amber, { glow: true });
  vox(stompPad, [.24, .02, .03], [0, .062, -.02], P.silver);
  cylinder(pedal, .045, .1, [-.34, .12, -.1], P.gold, { rotation: [0, 0, Math.PI / 2], segments: 8 });
  cylinder(pedal, .045, .1, [.34, .12, -.1], P.gold, { rotation: [0, 0, Math.PI / 2], segments: 8 });

  contactShadow(pedal, [0, 0], [.82, 1.0]);
  tagInteractive(pedal, "distortion-pedal");

  return {
    group: pedal,
    stompPad,
    led,
    ledMat,
    active: false,
    press: 0,
    flare: 0,
  };
}

function buildMarshallStack(parent, position, rotation) {
  const amp = node(parent, position, rotation);
  const basePos = new THREE.Vector3(...position);

  // Massive 4x12 Cabinet with iconic Marshall gold piping
  vox(amp, [2.02, 2.08, 1.04], [0, 1.06, 0], P.deep);
  vox(amp, [1.82, 1.84, .05], [0, 1.06, .51], P.panel);
  vox(amp, [1.9, .05, .06], [0, 1.98, .53], P.gold, { glow: true });
  vox(amp, [1.9, .05, .06], [0, .14, .53], P.gold, { glow: true });
  vox(amp, [.05, 1.88, .06], [-.93, 1.06, .53], P.gold, { glow: true });
  vox(amp, [.05, 1.88, .06], [.93, 1.06, .53], P.gold, { glow: true });
  const cones = [];
  for (const sx of [-.46, .46]) {
    for (const sy of [.64, 1.44]) {
      const cone = node(amp, [sx, sy, .53]);
      ring(cone, .34, .035, [0, 0, 0], P.brass, { segments: 12 });
      disc(cone, .14, .03, [0, 0, .01], P.indigo, { segments: 10 });
      cones.push(cone);
    }
  }
  vox(amp, [.82, .15, .04], [0, 1.8, .55], P.cream, { glow: true });
  vox(amp, [.66, .04, .04], [0, 1.78, .57], P.deep);
  for (const sx of [-.98, .98]) {
    vox(amp, [.08, .36, .34], [sx * 1.02, 1.08, 0], P.metalDark);
    for (const sy of [.1, 2.02]) {
      vox(amp, [.12, .12, .12], [sx, sy, .49], P.brass);
    }
  }

  // Classic Marshall Amp Head with warm amber vacuum tube glow
  const head = node(amp, [0, 2.44, -.04]);
  vox(head, [1.96, .66, .92], [0, 0, 0], P.deep);
  vox(head, [1.86, .04, .05], [0, .28, .46], P.gold, { glow: true });
  vox(head, [1.86, .04, .05], [0, -.28, .46], P.gold, { glow: true });
  vox(head, [1.82, .24, .04], [0, -.12, .465], P.gold);
  vox(head, [1.82, .24, .04], [0, .14, .46], P.panel);
  vox(head, [.68, .12, .04], [0, .14, .485], P.cream, { glow: true });
  // Warm tube vent accents
  for (let t = 0; t < 4; t += 1) {
    vox(head, [.12, .06, .04], [-.55 + t * .36, .22, .47], P.amber, { glow: true });
  }
  for (let index = 0; index < 6; index += 1) {
    cylinder(head, .048, .06, [-.66 + index * .22, -.12, .5], P.deep, { rotation: [Math.PI / 2, 0, 0], segments: 8 });
    cylinder(head, .026, .02, [-.66 + index * .22, -.12, .535], P.amber, { rotation: [Math.PI / 2, 0, 0], segments: 8 });
  }
  const powerLedMat = new THREE.MeshBasicMaterial({ color: P.coral });
  const powerLed = vox(head, [.1, .12, .05], [.72, -.12, .495], 0, { material: powerLedMat });
  vox(head, [.66, .07, .1], [0, .37, 0], P.brass);

  contactShadow(amp, [0, 0], [2.35, 1.3]);
  tagInteractive(amp, "marshall");
  return { group: amp, head, cones, powerLed, powerLedMat, basePos, thump: 0, distShake: 0 };
}

/* Piano: warm rosewood/ebony cabinet + crimson felt rail + ticking golden metronome! */
function buildPiano(parent, position, rotation) {
  const piano = node(parent, position, rotation);
  const bench = node(piano, [-.05, 0, 1.38]);

  const whiteSemitones = [0, 2, 4, 5, 7, 9, 11];
  const isWhite = (semi) => whiteSemitones.includes(((semi % 12) + 12) % 12);
  const whites = [];
  const blacks = [];
  for (let semi = -12; semi <= 16; semi += 1) {
    if (isWhite(semi)) whites.push(semi);
    else blacks.push(semi);
  }
  const whiteIndexBySemi = new Map(whites.map((semi, idx) => [semi, idx]));

  const keybedWidth = 2.74;
  const whitePitch = keybedWidth / whites.length;

  vox(piano, [3.04, .94, 1.06], [0, .82, 0], P.woodDark);
  vox(piano, [3.14, .16, 1.18], [0, 1.36, 0], P.mahogany);
  vox(piano, [2.88, .86, .28], [0, 1.82, -.35], P.wood);
  vox(piano, [3.02, .15, 1.02], [0, 2.28, -.26], P.woodDark);
  vox(piano, [2.86, .82, .12], [0, .72, .53], P.dark);
  vox(piano, [2.52, .46, .035], [0, .76, .6], P.indigo);
  // Music desk with colorful illustrated sheet music
  vox(piano, [.9, .62, .04], [0, 2.02, -.18], P.woodDark);
  vox(piano, [.74, .44, .03], [0, 2.02, -.15], P.cream);
  for (let index = 0; index < 5; index += 1) {
    vox(piano, [.56, .02, .012], [0, 2.17 - index * .07, -.13], index === 2 ? P.cobalt : P.dark);
  }

  // Animated golden pyramid metronome perched on piano top!
  const metronome = node(piano, [1.05, 2.48, -.26]);
  vox(metronome, [.22, .3, .18], [0, 0, 0], P.woodLight);
  vox(metronome, [.14, .22, .04], [0, .02, .09], P.cream);
  const pendulum = node(metronome, [0, -.08, .11]);
  vox(pendulum, [.024, .28, .024], [0, .14, 0], P.gold, { glow: true });
  vox(pendulum, [.06, .05, .04], [0, .18, .01], P.coral, { glow: true });

  // Keybed + rich crimson felt strip behind keys
  vox(piano, [2.98, .2, .68], [0, 1.4, .38], P.deep);
  vox(piano, [2.76, .05, .06], [0, 1.54, .11], P.cherry, { glow: true });
  vox(piano, [.12, .24, .68], [-1.43, 1.46, .38], P.mahogany);
  vox(piano, [.12, .24, .68], [1.43, 1.46, .38], P.mahogany);

  const keysBySemitone = new Map();
  const startX = -keybedWidth / 2 + whitePitch / 2;

  whites.forEach((semi, idx) => {
    const x = startX + idx * whitePitch;
    const keyMat = new THREE.MeshLambertMaterial({ color: P.cream });
    const mesh = vox(piano, [whitePitch * .86, .085, .58], [x, 1.5, .41], 0, { material: keyMat });
    mesh.userData.pianoSemitone = semi;
    keysBySemitone.set(semi, {
      mesh,
      material: keyMat,
      isBlack: false,
      baseY: 1.5,
      baseColor: P.cream,
      pressedColor: P.cyan,
      x,
      pressed: false,
      pressAmount: 0,
    });
  });

  blacks.forEach((semi) => {
    const whiteIdx = whiteIndexBySemi.get(semi - 1);
    if (whiteIdx === undefined) return;
    const x = startX + (whiteIdx + .5) * whitePitch;
    const keyMat = new THREE.MeshLambertMaterial({ color: P.deep });
    const mesh = vox(piano, [whitePitch * .58, .11, .35], [x, 1.56, .3], 0, { material: keyMat });
    mesh.userData.pianoSemitone = semi;
    keysBySemitone.set(semi, {
      mesh,
      material: keyMat,
      isBlack: true,
      baseY: 1.56,
      baseColor: P.deep,
      pressedColor: P.violet,
      x,
      pressed: false,
      pressAmount: 0,
    });
  });

  for (const x of [-1.28, 1.28]) {
    for (const z of [-.36, .36]) {
      cylinder(piano, .08, .54, [x, .38, z], P.woodDark, { segments: 8 });
      cylinder(piano, .11, .07, [x, .17, z], P.gold, { segments: 8 });
    }
  }
  for (let index = 0; index < 3; index += 1) {
    vox(piano, [.16, .07, .24], [-.24 + index * .24, .28, .62], P.gold);
  }
  vox(piano, [2.8, .1, .1], [0, .35, .56], P.dark);

  vox(bench, [1.24, .14, .5], [0, .74, 0], P.woodDark);
  vox(bench, [1.08, .07, .4], [0, .83, 0], P.cherry);
  for (const x of [-.5, .5]) {
    for (const z of [-.16, .16]) {
      vox(bench, [.1, .68, .1], [x, .36, z], P.woodDark);
    }
  }

  contactShadow(piano, [0, .2], [3.2, 1.85]);
  tagInteractive(piano, "piano");
  return { group: piano, keysBySemitone, pendulum };
}

function drumStand(parent, x, z, height, radius = .032) {
  cylinder(parent, radius, height, [x, height / 2 + .06, z], P.silver, { segments: 6 });
  for (let index = 0; index < 3; index += 1) {
    const angle = (Math.PI * 2 * index) / 3 + .35;
    const leg = vox(parent, [.042, .48, .042], [
      x + Math.cos(angle) * .17,
      .26,
      z + Math.sin(angle) * .17,
    ], P.metalDark);
    leg.rotation.z = Math.cos(angle) * .42;
    leg.rotation.x = Math.sin(angle) * .42;
  }
}

function cymbal(parent, position, radius, tiltX = .18, tiltZ = 0) {
  const cymbalNode = node(parent, position, [tiltX, 0, tiltZ]);
  cylinder(cymbalNode, radius, .038, [0, 0, 0], P.gold, { segments: 14 });
  cylinder(cymbalNode, .1, .06, [0, .035, 0], P.amber, { segments: 10 });
  cylinder(cymbalNode, .038, .08, [0, .065, 0], P.cherry, { segments: 6 });
  cymbalNode.userData.baseRotX = tiltX;
  cymbalNode.userData.baseRotZ = tiltZ;
  cymbalNode.userData.wobble = 0;
  return cymbalNode;
}

function buildDrumstick(parent, restTip, restWrist) {
  const pivot = node(parent, restTip);
  vox(pivot, [.062, .062, .08], [0, 0, .02], P.cyan, { glow: true });
  vox(pivot, [.04, .04, .84], [0, 0, .46], P.spruce);
  vox(pivot, [.048, .048, .12], [0, 0, .86], P.coral);
  return {
    pivot,
    restTip: new THREE.Vector3(...restTip),
    restWrist: new THREE.Vector3(...restWrist),
    targetTip: new THREE.Vector3(...restTip),
    targetWrist: new THREE.Vector3(...restWrist),
    strike: 0,
  };
}

/* Vibrant Cherry-Red & Gold 5-piece Rock Drum Kit with Collision-Free Overhead Sticks */
function buildDrums(parent, position, rotation) {
  const drums = node(parent, position, rotation);

  // 1. Glossy Cherry-Red Kick Drum with chrome rims & amber logo head
  const kickGroup = node(drums, [0, .74, .18]);
  disc(kickGroup, .68, .62, [0, 0, 0], P.cherry, { segments: 18 });
  ring(kickGroup, .68, .038, [0, 0, .31], P.silver, { segments: 18 });
  ring(kickGroup, .68, .038, [0, 0, -.31], P.silver, { segments: 18 });
  const kickHead = node(drums, [0, .74, .5]);
  disc(kickHead, .63, .04, [0, 0, 0], P.cream, { segments: 18 });
  disc(kickHead, .38, .045, [0, 0, .026], P.indigo, { segments: 16 });
  vox(kickHead, [.56, .07, .05], [0, .18, .036], P.amber, { glow: true });
  kickHead.userData.baseZ = .5;
  kickHead.userData.kickPulse = 0;
  for (const sx of [-1, 1]) {
    vox(drums, [.045, .56, .045], [sx * .66, .34, .34], P.silver, { rotation: [0, 0, sx * -.36] });
    vox(drums, [.09, .05, .09], [sx * .78, .08, .34], P.dark);
  }
  vox(drums, [.22, .05, .44], [0, .08, -.32], P.metalDark);
  const kickBeater = node(drums, [0, .22, -.24]);
  vox(kickBeater, [.036, .38, .036], [0, .18, 0], P.silver);
  vox(kickBeater, [.09, .1, .09], [0, .38, .03], P.coral);
  kickBeater.userData.kick = 0;
  tagInteractive(kickGroup, "drum-pad", { pad: "kick" });
  tagInteractive(kickHead, "drum-pad", { pad: "kick" });

  // Center chrome double-tom post
  cylinder(drums, .045, .36, [0, 1.52, .1], P.silver, { segments: 8 });
  vox(drums, [.66, .05, .05], [0, 1.66, .1], P.silver);
  vox(drums, [.045, .14, .045], [-.32, 1.72, .1], P.silver);
  vox(drums, [.045, .14, .045], [.32, 1.68, .1], P.silver);

  // 2. High Tom (cherry shell, cream batter, gold lug trim)
  const highTom = node(drums, [-.42, 1.68, .06], [-.32, .12, .06]);
  cylinder(highTom, .3, .32, [0, 0, 0], P.cherry, { segments: 14 });
  cylinder(highTom, .28, .04, [0, .17, 0], P.cream, { segments: 14 });
  ring(highTom, .3, .024, [0, .165, 0], P.silver, { segments: 14, rotation: [Math.PI / 2, 0, 0] });
  highTom.userData.baseY = 1.68;
  highTom.userData.hit = 0;
  tagInteractive(highTom, "drum-pad", { pad: "high-tom" });

  // 3. Medium Tom
  const medTom = node(drums, [.44, 1.62, .06], [-.32, -.12, -.06]);
  cylinder(medTom, .33, .34, [0, 0, 0], P.cherry, { segments: 14 });
  cylinder(medTom, .31, .04, [0, .18, 0], P.cream, { segments: 14 });
  ring(medTom, .33, .024, [0, .175, 0], P.silver, { segments: 14, rotation: [Math.PI / 2, 0, 0] });
  medTom.userData.baseY = 1.62;
  medTom.userData.hit = 0;
  tagInteractive(medTom, "drum-pad", { pad: "medium-tom" });

  // 4. Snare Drum (polished brass shell!)
  const snare = node(drums, [-.98, 1.16, -.28], [-.1, 0, .04]);
  cylinder(snare, .34, .22, [0, 0, 0], P.brass, { segments: 14 });
  cylinder(snare, .32, .04, [0, .12, 0], P.white, { segments: 14 });
  ring(snare, .34, .024, [0, .115, 0], P.silver, { segments: 14, rotation: [Math.PI / 2, 0, 0] });
  snare.userData.baseY = 1.16;
  snare.userData.hit = 0;
  drumStand(drums, -.98, -.28, 1.0, .028);
  tagInteractive(snare, "drum-pad", { pad: "snare" });

  // 5. Floor Tom / Low Tom (cherry shell + 3 vertical chrome legs)
  const lowTom = node(drums, [1.12, .94, -.22]);
  cylinder(lowTom, .42, .56, [0, 0, 0], P.cherry, { segments: 16 });
  cylinder(lowTom, .39, .042, [0, .29, 0], P.cream, { segments: 16 });
  ring(lowTom, .42, .026, [0, .28, 0], P.silver, { segments: 16, rotation: [Math.PI / 2, 0, 0] });
  lowTom.userData.baseY = .94;
  lowTom.userData.hit = 0;
  for (let i = 0; i < 3; i += 1) {
    const a = (Math.PI * 2 * i) / 3 + .4;
    cylinder(drums, .024, .92, [1.12 + Math.cos(a) * .43, .5, -.22 + Math.sin(a) * .43], P.silver, { segments: 6 });
  }
  tagInteractive(lowTom, "drum-pad", { pad: "low-tom" });

  // 6. Hi-Hat
  drumStand(drums, -1.58, -.42, 1.56, .026);
  cylinder(drums, .016, .28, [-1.58, 1.72, -.42], P.silver, { segments: 6 });
  cylinder(drums, .34, .032, [-1.58, 1.62, -.42], P.gold, { segments: 14 });
  const hiHatTop = node(drums, [-1.58, 1.68, -.42]);
  cylinder(hiHatTop, .34, .032, [0, 0, 0], P.amber, { segments: 14 });
  hiHatTop.userData.baseY = 1.68;
  hiHatTop.userData.open = 0;
  hiHatTop.userData.wobble = 0;
  vox(drums, [.18, .05, .42], [-1.58, .12, -.42], P.metalDark);
  tagInteractive(hiHatTop, "drum-pad", { pad: "closed-hat" });

  // 7-9. Crash 1, Ride, Crash 2
  drumStand(drums, -1.46, .34, 1.98, .028);
  vox(drums, [.036, .036, .42], [-1.35, 2.12, .2], P.silver, { rotation: [.45, .52, 0] });
  const crash1 = cymbal(drums, [-1.24, 2.24, .08], .44, -.22, .12);
  tagInteractive(crash1, "drum-pad", { pad: "crash-1" });

  drumStand(drums, 1.56, .28, 1.74, .028);
  vox(drums, [.036, .036, .36], [1.42, 1.82, .22], P.silver, { rotation: [.32, -.68, 0] });
  const ride = cymbal(drums, [1.28, 1.88, .14], .48, -.2, -.14);
  tagInteractive(ride, "drum-pad", { pad: "ride" });

  drumStand(drums, 1.78, -.16, 2.14, .028);
  vox(drums, [.036, .036, .3], [1.7, 2.24, -.1], P.silver, { rotation: [.28, -.45, 0] });
  const crash2 = cymbal(drums, [1.62, 2.32, -.04], .44, -.22, -.18);
  tagInteractive(crash2, "drum-pad", { pad: "crash-2" });

  // 10. Drum throne
  const stool = node(drums, [0, 0, -1.28]);
  cylinder(stool, .32, .12, [0, .92, 0], P.indigo, { segments: 12 });
  cylinder(stool, .048, .72, [0, .5, 0], P.silver, { segments: 8 });
  for (let index = 0; index < 3; index += 1) {
    const angle = (Math.PI * 2 * index) / 3;
    const leg = vox(stool, [.055, .64, .055], [Math.cos(angle) * .22, .32, Math.sin(angle) * .22], P.metalDark);
    leg.rotation.z = Math.cos(angle) * .36;
    leg.rotation.x = Math.sin(angle) * .36;
  }

  const leftStick = buildDrumstick(drums, [-.46, 2.52, -.52], [-.66, 2.86, -1.24]);
  const rightStick = buildDrumstick(drums, [.46, 2.52, -.52], [.66, 2.86, -1.24]);

  const padTargets = {
    snare: { pos: new THREE.Vector3(-.98, 1.32, -.28), wrist: new THREE.Vector3(-.64, 2.02, -1.08), stick: "left", part: snare, kind: "drum" },
    "closed-hat": { pos: new THREE.Vector3(-1.54, 1.73, -.42), wrist: new THREE.Vector3(-.98, 2.24, -1.1), stick: "left", part: hiHatTop, kind: "hat-closed" },
    "open-hat": { pos: new THREE.Vector3(-1.54, 1.8, -.42), wrist: new THREE.Vector3(-.98, 2.3, -1.1), stick: "left", part: hiHatTop, kind: "hat-open" },
    "high-tom": { pos: new THREE.Vector3(-.42, 1.88, -.02), wrist: new THREE.Vector3(-.46, 2.48, -.88), stick: "left", part: highTom, kind: "drum" },
    "medium-tom": { pos: new THREE.Vector3(.44, 1.84, -.02), wrist: new THREE.Vector3(.48, 2.46, -.88), stick: "right", part: medTom, kind: "drum" },
    "low-tom": { pos: new THREE.Vector3(1.12, 1.26, -.22), wrist: new THREE.Vector3(.76, 1.98, -1.04), stick: "right", part: lowTom, kind: "drum" },
    "crash-1": { pos: new THREE.Vector3(-1.18, 2.32, -.02), wrist: new THREE.Vector3(-.72, 2.84, -.86), stick: "left", part: crash1, kind: "cymbal" },
    "crash-2": { pos: new THREE.Vector3(1.56, 2.38, -.12), wrist: new THREE.Vector3(.96, 2.9, -.94), stick: "right", part: crash2, kind: "cymbal" },
    ride: { pos: new THREE.Vector3(1.22, 1.96, .04), wrist: new THREE.Vector3(.78, 2.52, -.82), stick: "right", part: ride, kind: "cymbal" },
    sticks: { pos: new THREE.Vector3(0, 2.66, -.58), wrist: new THREE.Vector3(.55, 2.86, -1.24), stick: "both", part: null, kind: "sticks" },
    kick: { pos: new THREE.Vector3(0, .74, .56), wrist: new THREE.Vector3(0, 2.5, -1.1), stick: "kick", part: kickHead, kind: "kick" },
    "kick-2": { pos: new THREE.Vector3(0, .74, .56), wrist: new THREE.Vector3(0, 2.5, -1.1), stick: "kick", part: kickHead, kind: "kick" },
  };

  contactShadow(drums, [0, -.12], [4.1, 2.3]);
  return {
    drums,
    kickHead,
    kickBeater,
    padTargets,
    sticks: { left: leftStick, right: rightStick },
    cymbals: [crash1, crash2, ride, hiHatTop],
    toms: [snare, highTom, medTom, lowTom],
  };
}

function buildInstruments(model) {
  buildBase(model, 11.2, 6.8, P.amber, P.teal);

  // Colorful stage rug + 4 corner LED stage uplights
  const rug = node(model, [-.15, .21, .2], [0, .02, 0]);
  vox(rug, [5.4, .028, 3.1], [0, 0, 0], P.indigo);
  vox(rug, [5.1, .034, .08], [0, .012, -1.44], P.gold, { glow: true });
  vox(rug, [5.1, .034, .08], [0, .012, 1.44], P.gold, { glow: true });
  vox(rug, [.08, .034, 2.8], [-2.54, .012, 0], P.teal, { glow: true });
  vox(rug, [.08, .034, 2.8], [2.54, .012, 0], P.coral, { glow: true });

  const stageLights = [];
  for (const [lx, lz, col] of [
    [-5.05, 2.75, P.cyan],
    [5.05, 2.75, P.violet],
    [-5.05, -2.75, P.amber],
    [5.05, -2.75, P.coral],
  ]) {
    const spot = node(model, [lx, .22, lz]);
    vox(spot, [.28, .18, .28], [0, .09, 0], P.dark);
    const lens = vox(spot, [.18, .06, .18], [0, .2, 0], col, { glow: true });
    lens.userData.phase = lx + lz;
    stageLights.push(lens);
  }

  const marshall = buildMarshallStack(model, [-4.15, .21, -.95], [0, .42, 0]);
  const pedal = buildDistortionPedal(model, [-3.56, .21, .68], [0, .38, 0]);
  const guitarRig = buildGuitarRig(model, [-2.52, .21, 1.18], [0, .34, -.02]);
  const kit = buildDrums(model, [-.45, .21, -.95], [0, .1, 0]);
  const piano = buildPiano(model, [3.15, .21, .42], [0, -.34, 0]);

  cable(model, [[-2.62, .95], [-3.18, .74], [-3.52, .68]], P.cyan);
  cable(model, [[-3.68, .55], [-3.82, -.1], [-3.95, -.42]], P.orange);
  cable(model, [[-2.2, .45], [-1.4, -.1], [.2, -.85], [1.8, .12]], P.violet);

  return {
    guitarRig,
    pedal,
    marshall,
    piano,
    kit,
    stageLights,
    anchors: {
      guitar: new THREE.Vector3(-2.52, 2.2, 1.25),
      amp: new THREE.Vector3(-3.9, 1.85, -.4),
      piano: new THREE.Vector3(3.15, 2.35, .52),
      drums: new THREE.Vector3(-.45, 2.45, -.8),
    },
    focusPresets: {
      overview: { target: new THREE.Vector3(-.15, 1.44, -.05), zoom: 0.72, rotY: .22 },
      guitar: { target: new THREE.Vector3(-3.26, 1.52, .22), zoom: 0.56, rotY: .18 },
      piano: { target: new THREE.Vector3(3.05, 1.48, .48), zoom: 0.52, rotY: .34 },
      drums: { target: new THREE.Vector3(-.42, 1.44, -.72), zoom: 0.56, rotY: .08 },
    },
  };
}

/* 3. MUSIC: Clean Saturated Classic Studio Boombox + Turntable + Brass/Teal/Blue 3D Waves */
function buildMusic(model) {
  const M = {
    obsidian: 0x0b0e17,
    slate: 0x181f30,
    slateLight: 0x2a3550,
    silver: 0xb4bfd4,
    chalk: 0xf0eadc,
    rainBlue: 0x4ec4a8,
    stormBlue: 0x5494e8,
    ash: 0x65718c,
    mauve: 0xe2b04a,
  };
  buildBase(model, 9.8, 6.8, M.mauve, M.rainBlue);
  const throwables = [];

  const matRug = node(model, [0, .205, .2]);
  vox(matRug, [7.8, .03, 4.4], [0, 0, 0], M.obsidian);
  vox(matRug, [7.56, .035, .07], [0, .005, 2.1], M.chalk, { glow: true });
  vox(matRug, [7.56, .035, .07], [0, .005, -2.1], M.rainBlue, { glow: true });

  // High-Contrast Noir Boombox (obsidian shell + chalk & cold rain-blue accents)
  const boombox = node(model, [-.45, .22, -.25], [0, .14, 0]);
  vox(boombox, [4.6, 2.28, 1.24], [0, 1.36, 0], M.slate);
  vox(boombox, [4.82, .16, 1.38], [0, 2.48, 0], M.obsidian);
  vox(boombox, [4.7, .07, 1.4], [0, 2.6, 0], M.chalk, { glow: true });
  for (const sx of [-2.32, 2.32]) {
    for (const sy of [.34, 2.36]) {
      vox(boombox, [.16, .16, 1.32], [sx, sy, 0], M.silver);
    }
  }

  const speakers = [];
  const speakerRingColors = [M.chalk, M.rainBlue];
  for (let i = 0; i < 2; i += 1) {
    const x = i === 0 ? -1.42 : 1.42;
    vox(boombox, [1.44, 1.66, .14], [x, 1.36, .64], M.obsidian);
    vox(boombox, [1.18, 1.36, .05], [x, 1.36, .73], M.slateLight);
    ring(boombox, .52, .038, [x, 1.32, .79], speakerRingColors[i], { segments: 16, glow: true });
    const cone = cylinder(boombox, .45, .07, [x, 1.32, .78], M.silver, { rotation: [Math.PI / 2, 0, 0], segments: 14 });
    cylinder(boombox, .19, .06, [x, 1.32, .82], M.chalk, { rotation: [Math.PI / 2, 0, 0], segments: 12, glow: true });
    speakers.push(cone);
    cylinder(boombox, .14, .05, [x + (x < 0 ? .38 : -.38), 1.94, .78], M.rainBlue, { rotation: [Math.PI / 2, 0, 0], segments: 10 });
  }

  // 3 animated soundwave lines flanking each side of the speakers/dynamics (intensity-reactive)
  const speakerLines = [];
  const lineTierColors = [M.mauve, M.rainBlue, M.stormBlue];
  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 3; tier += 1) {
      const baseX = side * (2.54 + tier * .35);
      const lineGroup = node(boombox, [baseX, 1.38, .92]);
      const lineMat = new THREE.MeshBasicMaterial({
        color: lineTierColors[tier],
        transparent: true,
        opacity: .78 - tier * .14,
      });
      const centerH = .64 + tier * .26;
      const tipY = centerH * .5 + .15;
      const tipX = -side * .1;
      vox(lineGroup, [.095, centerH, .085], [0, 0, 0], 0, { material: lineMat });
      vox(lineGroup, [.09, .24 + tier * .045, .085], [tipX, tipY, 0], 0, {
        material: lineMat,
        rotation: [0, 0, side * .42],
      });
      vox(lineGroup, [.09, .24 + tier * .045, .085], [tipX, -tipY, 0], 0, {
        material: lineMat,
        rotation: [0, 0, -side * .42],
      });
      lineGroup.traverse((child) => { child.userData.transient = true; });
      speakerLines.push({
        group: lineGroup,
        side,
        tier,
        baseX,
        material: lineMat,
      });
    }
  }

  // Cassette window with stark chalk/rain-blue reels
  vox(boombox, [1.44, .84, .08], [0, 1.24, .65], M.obsidian);
  vox(boombox, [1.28, .08, .04], [0, 1.24, .7], M.rainBlue);
  const reels = [];
  for (const x of [-.36, .36]) {
    const reel = node(boombox, [x, 1.28, .72]);
    vox(reel, [.3, .065, .04], [0, 0, 0], M.chalk, { glow: true });
    vox(reel, [.065, .3, .04], [0, 0, 0], M.chalk, { glow: true });
    vox(reel, [.11, .11, .05], [0, 0, 0], M.obsidian);
    reels.push(reel);
  }
  vox(boombox, [1.62, .1, .08], [0, .58, .69], M.ash);
  const btnColors = [M.chalk, M.silver, M.rainBlue, M.ash, M.stormBlue, M.chalk];
  for (let index = 0; index < 6; index += 1) {
    vox(boombox, [.15, .07, .07], [-.55 + index * .22, .58, .74], btnColors[index], { glow: index === 2 });
  }
  for (const kx of [-.55, .55]) {
    cylinder(boombox, .08, .08, [kx, .78, .72], M.silver, { rotation: [Math.PI / 2, 0, 0], segments: 8 });
  }

  // High-contrast monochrome & cold rain-blue 8-band equalizer
  vox(boombox, [1.46, .46, .08], [0, 2.02, .65], M.obsidian);
  const eqPalette = [M.stormBlue, M.rainBlue, M.silver, M.chalk, M.chalk, M.silver, M.rainBlue, M.stormBlue];
  const eqBars = [];
  for (let index = 0; index < 8; index += 1) {
    const bar = vox(boombox, [.1, .3, .05], [-.56 + index * .16, 1.92, .71], eqPalette[index], { glow: true });
    bar.userData.phase = index * .72;
    eqBars.push(bar);
  }

  for (const x of [-1.88, 1.88]) {
    vox(boombox, [.22, .52, .22], [x, 2.72, 0], M.silver);
  }
  vox(boombox, [3.98, .16, .22], [0, 3.02, 0], M.chalk);
  vox(boombox, [.05, 1.45, .05], [1.9, 3.56, -.24], M.silver, { rotation: [0, 0, -.14] });
  vox(boombox, [.1, .1, .1], [2.01, 4.26, -.24], M.chalk, { glow: true });
  vox(boombox, [.05, 1.15, .05], [-1.9, 3.4, -.24], M.silver, { rotation: [0, 0, .18] });
  vox(boombox, [.1, .1, .1], [-2.01, 3.96, -.24], M.rainBlue, { glow: true });
  flashable(boombox, .04);
  tagInteractive(boombox, "boombox");

  // Dark Matte Noir Vinyl Turntable Deck
  const deck = node(model, [2.85, .22, 1.15], [0, -.26, 0]);
  vox(deck, [2.25, .3, 1.82], [0, .18, 0], M.slate);
  vox(deck, [2.16, .06, 1.72], [0, .35, 0], M.slateLight);
  const vinyl = node(deck, [-.22, .42, .04]);
  cylinder(vinyl, .68, .05, [0, 0, 0], M.obsidian, { segments: 18 });
  ring(vinyl, .52, .012, [0, .035, 0], M.stormBlue, { segments: 18, rotation: [Math.PI / 2, 0, 0] });
  ring(vinyl, .36, .012, [0, .035, 0], M.rainBlue, { segments: 18, rotation: [Math.PI / 2, 0, 0] });
  cylinder(vinyl, .2, .056, [0, .01, 0], M.chalk, { segments: 14, glow: true });
  vox(vinyl, [.14, .02, .04], [.32, .04, 0], M.rainBlue, { glow: true });
  const tonearm = node(deck, [.72, .46, -.52], [0, .42, 0]);
  cylinder(tonearm, .11, .14, [0, 0, 0], M.silver, { segments: 10 });
  vox(tonearm, [.06, .05, 1.04], [0, .04, .46], M.chalk);
  vox(tonearm, [.12, .08, .18], [-.02, .02, .96], M.stormBlue);
  vox(deck, [.14, .05, .64], [.86, .4, .34], M.obsidian);
  vox(deck, [.18, .08, .1], [.86, .45, .24], M.chalk, { glow: true });
  vinyl.userData.scratch = 0;
  tagInteractive(deck, "turntable");

  // Spectrum Visualizer Tower (pushed back right so right speaker lines stay unobstructed)
  const tower = node(model, [3.65, .22, -1.78], [0, -.32, 0]);
  vox(tower, [.86, 2.35, .72], [0, 1.18, 0], M.slate);
  vox(tower, [.74, 2.15, .04], [0, 1.18, .37], M.obsidian);
  const towerColors = [M.stormBlue, M.stormBlue, M.rainBlue, M.rainBlue, M.silver, M.chalk, M.chalk];
  for (let row = 0; row < 7; row += 1) {
    const bar = vox(tower, [.58, .12, .05], [0, .35 + row * .27, .4], towerColors[row], { glow: true });
    bar.userData.phase = row * .55 + 1.2;
    eqBars.push(bar);
  }
  tower.userData.surge = 0;
  tagInteractive(tower, "eq-tower");

  // Cassette Crate (throwable, positioned left-front clear of left speaker lines)
  const stack = node(model, [-3.65, .22, 1.55], [0, .28, 0]);
  vox(stack, [1.24, .58, .86], [0, .3, 0], M.slate);
  const tapeColors = [M.slateLight, M.stormBlue, M.ash, M.rainBlue, M.slateLight];
  for (let index = 0; index < 5; index += 1) {
    vox(stack, [.76, .15, .48], [-.02 + (index % 2) * .04, .62 + index * .17, 0], tapeColors[index]);
    vox(stack, [.44, .07, .04], [-.02 + (index % 2) * .04, .62 + index * .17, .26], M.chalk);
  }
  registerThrowable(throwables, stack, .22);

  // Studio Headphones on Stand (throwable, pushed back-left clear of left speaker lines)
  const hpStand = node(model, [-3.92, .22, -1.58], [0, .42, 0]);
  vox(hpStand, [.56, .08, .56], [0, .05, 0], M.slate);
  vox(hpStand, [.08, 1.2, .08], [0, .65, 0], M.silver);
  vox(hpStand, [.76, .12, .14], [0, 1.28, 0], M.slateLight);
  vox(hpStand, [.18, .48, .32], [-.36, .92, 0], M.obsidian);
  vox(hpStand, [.18, .48, .32], [.36, .92, 0], M.obsidian);
  vox(hpStand, [.05, .36, .24], [-.46, .92, 0], M.rainBlue, { glow: true });
  vox(hpStand, [.05, .36, .24], [.46, .92, 0], P.magenta, { glow: true });
  registerThrowable(throwables, hpStand, .22);

  cable(model, [[1.7, .35], [2.1, .95], [2.4, 1.25]], P.magenta);
  cable(model, [[1.8, -.4], [2.5, -.85], [3.0, -1.2]], P.cyan);

  contactShadow(boombox, [0, 0], [4.9, 1.7]);
  contactShadow(deck, [0, 0], [2.4, 2.0]);

  return {
    boombox,
    reels,
    speakers,
    speakerLines,
    vinyl,
    eqBars,
    eqTower: tower,
    throwables,
    noteOrigins: [
      new THREE.Vector3(-1.75, 2.15, .52),
      new THREE.Vector3(.95, 2.15, .42),
      new THREE.Vector3(2.65, 1.15, 1.12),
    ],
  };
}

/* 4. NOT FOUND (404): Vibrant Indigo & Magenta Retro Arcade Cabinet + Orbiting Pixel 404 */
function buildNotFound(model) {
  buildBase(model, 8, 6.2, P.coral, P.violet);
  const throwables = [];

  const cabinet = node(model, [0, .18, -.2], [0, -.13, .03]);
  vox(cabinet, [2.7, 3.55, 1.18], [0, 1.82, 0], P.indigo);
  vox(cabinet, [2.86, .42, 1.32], [0, 3.62, 0], P.dark);
  vox(cabinet, [2.4, .24, .1], [0, 3.62, .68], P.amber, { glow: true });
  vox(cabinet, [2.18, 1.42, .12], [0, 2.68, .62], P.dark);
  const screenMaterial = new THREE.MeshBasicMaterial({ color: 0x0d1b2a });
  const screen = vox(cabinet, [1.9, 1.12, .05], [0, 2.68, .7], 0, { material: screenMaterial });
  const glitch = node(cabinet, [0, 2.68, .735]);
  const glitchColors = [P.cyan, P.magenta, P.amber, P.mint, P.coral];
  for (let index = 0; index < 5; index += 1) {
    vox(glitch, [.3 + (index % 2) * .36, .07, .02], [-.55 + index * .27, .32 - index * .16, 0], glitchColors[index], { glow: true });
  }
  vox(cabinet, [2.42, .34, .82], [0, 1.55, .34], P.violet);
  for (const x of [-.9, .9]) {
    vox(cabinet, [.08, .94, .06], [x, 2.68, .71], P.cyan, { glow: true });
  }
  const joystick = node(cabinet, [-.38, 1.62, .55]);
  vox(joystick, [.06, .36, .06], [0, .2, 0], P.silver);
  vox(joystick, [.2, .15, .2], [0, .4, 0], P.coral, { glow: true });
  joystick.userData.wiggle = 0;
  const btnPalette = [P.coral, P.amber, P.teal];
  for (let index = 0; index < 3; index += 1) {
    cylinder(cabinet, .08, .05, [.05 + index * .28, 1.72, .68], btnPalette[index], { rotation: [Math.PI / 2, 0, 0], segments: 8, glow: true });
  }
  vox(cabinet, [.52, .62, .06], [0, .86, .62], P.dark);
  vox(cabinet, [.16, .22, .04], [0, .88, .66], P.orange, { glow: true });
  for (let index = 0; index < 4; index += 1) {
    vox(cabinet, [1.52, .04, .04], [0, 1.06 - index * .1, .63], P.violet);
  }
  tagInteractive(cabinet, "cabinet");
  tagInteractive(joystick, "joystick");

  // Colorful Game Cartridge (throwable!)
  const cartridge = node(model, [-1.5, .2, 1.3], [0, -.24, 0]);
  vox(cartridge, [.92, .34, 1.1], [0, .17, 0], P.teal);
  vox(cartridge, [.64, .08, .66], [0, .37, -.06], P.amber);
  vox(cartridge, [.5, .04, .3], [0, .42, -.06], P.coral, { glow: true });
  vox(cartridge, [.5, .2, .04], [0, .15, .56], P.dark);
  registerThrowable(throwables, cartridge, .2);

  // Orbiting pixel glitch shards around cabinet
  const orbiters = [];
  const orbColors = [P.cyan, P.magenta, P.amber, P.mint];
  for (let i = 0; i < 4; i += 1) {
    const shard = vox(model, [.2, .2, .08], [Math.cos(i * 1.57) * 2.4, 2.2 + (i % 2) * .7, Math.sin(i * 1.57) * 1.8], orbColors[i], { glow: true });
    shard.userData.angle = i * 1.57;
    shard.userData.baseY = shard.position.y;
    orbiters.push(shard);
  }

  for (let index = 0; index < 5; index += 1) {
    vox(model, [.13, .08, .13], [-1.75 + index * .2, .2, 1.9 - (index % 2) * .13], orbColors[index % 4], { glow: true });
  }

  return { cabinet, screen, screenMaterial, joystick, glitch, orbiters, throwables };
}

/* Transient visual effect builders */
function createVoxelNote(color, beamed = false) {
  const note = new THREE.Group();
  if (beamed) {
    vox(note, [.18, .14, .09], [-.18, 0, 0], color, { glow: true });
    vox(note, [.18, .14, .09], [.18, .05, 0], color, { glow: true });
    vox(note, [.07, .46, .07], [-.1, .24, 0], color, { glow: true });
    vox(note, [.07, .46, .07], [.26, .29, 0], color, { glow: true });
    vox(note, [.43, .09, .08], [.08, .48, 0], color, { glow: true, rotation: [0, 0, .12] });
  } else {
    vox(note, [.2, .15, .09], [-.06, 0, 0], color, { glow: true });
    vox(note, [.07, .48, .07], [.03, .24, 0], color, { glow: true });
    vox(note, [.19, .08, .07], [.12, .44, 0], color, { glow: true });
    vox(note, [.08, .12, .07], [.19, .36, 0], color, { glow: true });
  }
  return note;
}

function createAcousticRing(color = P.amber) {
  const grp = new THREE.Group();
  for (let i = 0; i < 8; i += 1) {
    const a = (Math.PI * 2 * i) / 8;
    vox(grp, [.15, .045, .045], [Math.cos(a) * .24, Math.sin(a) * .24, 0], color, {
      glow: true,
      rotation: [0, 0, a + Math.PI / 2],
    });
  }
  grp.traverse((child) => { child.userData.transient = true; });
  return grp;
}

function createSoundWave(color = P.cyan) {
  const wave = new THREE.Group();
  for (const [x, y, rot] of [
    [-.34, .26, .55],
    [-.18, .38, .25],
    [0, .42, 0],
    [.18, .38, -.25],
    [.34, .26, -.55],
  ]) {
    vox(wave, [.16, .055, .055], [x, y, 0], color, { glow: true, rotation: [0, 0, rot] });
  }
  wave.traverse((child) => { child.userData.transient = true; });
  return wave;
}

/* Refined, less aggressive Distortion electric arc pulse (warm amber-orange & coral) */
function createDistortionArc() {
  const arc = new THREE.Group();
  const segments = [
    [-.38, .22, .48, P.amber],
    [-.2, .34, -.35, P.orange],
    [0, .28, .42, P.coral],
    [.2, .36, -.4, P.amber],
    [.38, .22, .36, P.orange],
  ];
  for (const [x, y, rot, col] of segments) {
    vox(arc, [.19, .055, .055], [x, y, 0], col, { glow: true, rotation: [0, 0, rot] });
  }
  arc.traverse((child) => { child.userData.transient = true; });
  return arc;
}

function createKickLines(color = P.amber) {
  const burst = new THREE.Group();
  for (let index = 0; index < 8; index += 1) {
    const angle = (Math.PI * 2 * index) / 8;
    const line = vox(burst, [.26, .045, .045], [Math.cos(angle) * .48, Math.sin(angle) * .48, 0], color, {
      glow: true,
      rotation: [0, 0, angle],
    });
    line.userData.angle = angle;
    line.userData.transient = true;
  }
  burst.userData.transient = true;
  return burst;
}

/* Colorful Scene-Specific Ambient Particles (floaters) */
const FLOATER_PALETTES = {
  home: [P.teal, P.cyan, P.violet, P.amber, P.magenta, P.mint],
  instruments: [P.gold, P.cyan, P.coral, P.violet, P.amber, P.mint],
  music: [P.magenta, P.cyan, P.amber, P.mint, P.violet, P.coral],
  notFound: [P.cyan, P.coral, P.amber, P.magenta, P.lime],
};

function makeFloaters(root, type) {
  const palette = FLOATER_PALETTES[type] ?? FLOATER_PALETTES.home;
  const floaters = [];
  for (let index = 0; index < 16; index += 1) {
    const color = palette[index % palette.length];
    const size = .055 + (index % 3) * .032;
    const shape = index % 4 === 0 ? [size * 2.1, size * .65, size * .65] : [size, size, size];
    const floater = vox(root, shape, [
      Math.cos(index * 1.55) * (3.3 + (index % 4) * .58),
      1.9 + (index % 6) * .55,
      Math.sin(index * 1.55) * (2.5 + (index % 3) * .58),
    ], color, { glow: true });
    floater.userData.baseY = floater.position.y;
    floater.userData.phase = index * .85;
    floater.userData.spin = .016 + (index % 4) * .006;
    floaters.push(floater);
  }
  return floaters;
}

function collectFlashables(parts) {
  const flashables = [];
  if (parts.boombox?.userData?.baseScale) flashables.push(parts.boombox);
  if (parts.deskSpeakers) {
    for (const spk of parts.deskSpeakers) {
      if (spk.userData?.baseScale) flashables.push(spk);
    }
  }
  return flashables;
}

function computeBaseFrame(camera, model, config) {
  const savedRotation = model.rotation.clone();
  const savedPosition = model.position.clone();
  model.rotation.set(0, 0, 0);
  model.position.set(0, 0, 0);
  model.updateMatrixWorld(true);

  const box = new THREE.Box3();
  model.traverse((object) => {
    if (!object.isMesh || object.userData.transient) return;
    const bounds = new THREE.Box3().setFromObject(object);
    if (bounds.isEmpty() || bounds.max.y < .3) return;
    box.union(bounds);
  });

  model.rotation.copy(savedRotation);
  model.position.copy(savedPosition);
  model.updateMatrixWorld(true);

  if (box.isEmpty()) {
    return { target: new THREE.Vector3(0, 1.4, 0), distance: 14 };
  }
  const target = new THREE.Vector3(0, box.min.y + (box.max.y - box.min.y) * config.anchor, 0);
  const direction = new THREE.Vector3(...config.direction).normalize();
  const corners = [];
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        corners.push(new THREE.Vector3(x, y, z));
      }
    }
  }

  const point = new THREE.Vector3();
  const fits = (distance) => {
    camera.position.copy(target).addScaledVector(direction, distance);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    for (let step = 0; step < 9; step += 1) {
      const angle = -.05 + (step * .95) / 8;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      for (const corner of corners) {
        point.set(
          corner.x * cos + corner.z * sin,
          corner.y,
          -corner.x * sin + corner.z * cos,
        ).project(camera);
        if (point.z < -1 || point.z > 1 || Math.abs(point.x) > .95 || Math.abs(point.y) > .93) {
          return false;
        }
      }
    }
    return true;
  };

  let low = 3;
  let high = 56;
  if (!fits(high)) return { target, distance: high };
  for (let step = 0; step < 18; step += 1) {
    const mid = (low + high) / 2;
    if (fits(mid)) high = mid;
    else low = mid;
  }
  return { target, distance: high * 1.02 };
}

export function createScene(type, canvas) {
  if (!canvas) throw new Error("A scene canvas is required");
  const stage = canvas.closest("[data-scene]") ?? canvas.parentElement;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const config = CAMERAS[type] ?? CAMERAS.home;
  const camera = new THREE.PerspectiveCamera(config.fov, 1, .1, 140);
  const camDirection = new THREE.Vector3(...config.direction).normalize();

  scene.add(new THREE.AmbientLight(0xf6f1e6, 1.5));
  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.9);
  keyLight.position.set(6, 10, 7);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xb9cce0, .95);
  fillLight.position.set(-7, 4, -5);
  scene.add(fillLight);

  const root = new THREE.Group();
  scene.add(root);
  const model = new THREE.Group();
  root.add(model);

  let parts = {};
  if (type === "instruments") parts = buildInstruments(model);
  else if (type === "music") parts = buildMusic(model);
  else if (type === "notFound") parts = buildNotFound(model);
  else parts = buildHome(model);

  const floaters = makeFloaters(root, type);
  const flashables = collectFlashables(parts);
  const effectsList = [];
  const throwables = parts.throwables ?? [];
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  let reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let effects = !reducedMotion && document.documentElement.dataset.fx !== "off";
  let playing = false;
  let musicEnergy = .62;
  let musicBpm = 116;
  let musicSurge = 0;
  let dragging = false;
  let draggingChair = false;
  let pointer = null;
  let downPos = null;
  let movedDistance = 0;
  let lastHoverCheck = 0;
  let lastChairSfx = 0;
  let musicNoteTimer = .12;
  let musicOriginIdx = 0;

  let baseTarget = new THREE.Vector3(0, 1.4, 0);
  let baseDistance = 14;
  let focusTarget = new THREE.Vector3(0, 1.4, 0);
  let currentTarget = new THREE.Vector3(0, 1.4, 0);
  const defaultZoom = type === "home" ? (1.09 ** 2) : type === "music" ? (0.92 ** 3) : 1;
  let focusZoom = defaultZoom;
  let userZoom = 1;
  let smoothZoom = defaultZoom;
  let initializedFrame = false;
  let activeTab = document.body.dataset.activeInstrument ?? "overview";
  let baseRotation = type === "instruments" ? .22 : .45;
  let rotation = baseRotation;
  let tilt = .02;
  let hoverX = 0;
  let hoverY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let raf = 0;
  let lastTime = 0;
  let needsRender = true;

  const applyInstrumentFocus = (instrument, immediate = false) => {
    if (type !== "instruments" || !parts.focusPresets) return;
    activeTab = instrument;
    const preset = parts.focusPresets[instrument] ?? parts.focusPresets.overview;
    if (!preset) return;
    focusTarget.copy(preset.target);
    focusZoom = preset.zoom;
    baseRotation = preset.rotY;
    if (immediate) {
      currentTarget.copy(focusTarget);
      smoothZoom = focusZoom * userZoom;
      rotation = baseRotation;
    }
    needsRender = true;
  };

  const applyCameraTransform = () => {
    const distance = Math.max(3.6, baseDistance * smoothZoom);
    camera.position.copy(currentTarget).addScaledVector(camDirection, distance);
    camera.lookAt(currentTarget);
  };

  const spawnNote = (origin, color = P.cyan, speedScale = 1) => {
    if (!effects) return;
    const mesh = createVoxelNote(color, effectsList.length % 2 === 1);
    mesh.traverse((child) => { child.userData.transient = true; });
    mesh.position.set(
      origin.x + (Math.random() - .5) * .55,
      origin.y + (Math.random() - .2) * .24,
      origin.z + (Math.random() - .5) * .38,
    );
    mesh.scale.setScalar(.24);
    model.add(mesh);
    effectsList.push({
      kind: "note",
      mesh,
      age: 0,
      life: (1.08 + Math.random() * .35) / Math.max(.7, speedScale),
      vy: (1.28 + Math.random() * .48) * speedScale,
      swayAmp: .16 + Math.random() * .14,
      swaySpeed: 4.0 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      baseX: mesh.position.x,
      spin: (Math.random() > .5 ? 1 : -1) * 1.5 * speedScale,
    });
  };

  const spawnConfetti = (origin) => {
    if (!effects) return;
    const colors = [P.cyan, P.amber, P.magenta, P.mint, P.coral];
    for (let i = 0; i < 6; i += 1) {
      const bit = vox(model, [.08, .08, .08], [origin.x, origin.y + .15, origin.z], colors[i % colors.length], { glow: true });
      bit.userData.transient = true;
      effectsList.push({
        kind: "confetti",
        mesh: bit,
        age: 0,
        life: .62 + Math.random() * .25,
        vel: new THREE.Vector3((Math.random() - .5) * 2.6, 1.8 + Math.random() * 1.5, (Math.random() - .5) * 2.4),
      });
    }
  };

  const spawnAcousticRing = (origin, dir, color = P.amber) => {
    if (!effects) return;
    const grp = createAcousticRing(color);
    grp.position.copy(origin);
    grp.rotation.y = Math.atan2(dir.x, dir.z);
    grp.scale.setScalar(.36);
    model.add(grp);
    effectsList.push({
      kind: "wave",
      mesh: grp,
      age: 0,
      life: .78,
      dir: dir.clone().normalize(),
      speed: 1.55,
      scaleStart: .36,
      scaleEnd: 1.72,
    });
  };

  const spawnSoundWave = (origin, dir, color = P.cyan, scaleStart = .45, scaleEnd = 1.85, speed = 2.6) => {
    if (!effects) return;
    const wave = createSoundWave(color);
    wave.position.copy(origin);
    wave.rotation.y = Math.atan2(dir.x, dir.z);
    wave.scale.setScalar(scaleStart);
    model.add(wave);
    effectsList.push({
      kind: "wave",
      mesh: wave,
      age: 0,
      life: .66,
      dir: dir.clone().normalize(),
      speed,
      scaleStart,
      scaleEnd,
    });
  };

  const spawnDistortionArc = (origin, dir) => {
    if (!effects) return;
    const arc = createDistortionArc();
    arc.position.copy(origin);
    arc.rotation.y = Math.atan2(dir.x, dir.z);
    arc.rotation.z = (Math.random() - .5) * .28;
    arc.scale.setScalar(.48);
    model.add(arc);
    effectsList.push({
      kind: "wave",
      mesh: arc,
      age: 0,
      life: .56,
      dir: dir.clone().normalize(),
      speed: 2.95,
      scaleStart: .48,
      scaleEnd: 1.75,
    });
  };

  const spawnKickBurst = (drumGroup) => {
    if (!effects) return;
    const burst = createKickLines(P.amber);
    burst.position.set(0, .74, .6);
    drumGroup.add(burst);
    effectsList.push({
      kind: "kickLines",
      mesh: burst,
      parent: drumGroup,
      age: 0,
      life: .34,
    });
  };

  const spawnHitSpark = (parentGroup, localPos, color = P.cyan, scale = .42) => {
    if (!effects) return;
    const spark = createKickLines(color);
    spark.position.copy(localPos);
    spark.scale.setScalar(scale);
    spark.rotation.x = Math.PI / 2;
    parentGroup.add(spark);
    effectsList.push({
      kind: "kickLines",
      mesh: spark,
      parent: parentGroup,
      age: 0,
      life: .24,
    });
  };

  const tossThrowable = (entry) => {
    if (!entry) return;
    entry.state = "flying";
    entry.age = 0;
    entry.bounces = 0;
    const dirX = (Math.random() - .5) * 3.8;
    const dirZ = 1.6 + Math.random() * 2.2;
    entry.vel.set(dirX, 4.4 + Math.random() * 1.4, dirZ);
    entry.rotVel.set(
      (Math.random() - .5) * 11,
      (Math.random() - .5) * 11,
      (Math.random() - .5) * 11,
    );
    window.siteSfx?.("toss");
    needsRender = true;
  };

  const updateThrowables = (dt) => {
    for (const item of throwables) {
      if (item.state === "rest") continue;
      if (item.state === "flying") {
        item.age += dt;
        item.vel.y -= 13.8 * dt;
        item.object.position.addScaledVector(item.vel, dt);
        item.object.rotation.x += item.rotVel.x * dt;
        item.object.rotation.y += item.rotVel.y * dt;
        item.object.rotation.z += item.rotVel.z * dt;
        if (item.object.position.y <= item.floorY) {
          item.object.position.y = item.floorY;
          if (Math.abs(item.vel.y) > .65) {
            item.vel.y = Math.abs(item.vel.y) * .42;
            item.vel.x *= .66;
            item.vel.z *= .66;
            item.rotVel.multiplyScalar(.6);
            if (item.bounces < 2) window.siteSfx?.("bounce");
            item.bounces += 1;
          } else {
            item.vel.set(0, 0, 0);
            item.rotVel.multiplyScalar(.78);
          }
        }
        item.object.position.x = Math.max(-4.1, Math.min(4.1, item.object.position.x));
        item.object.position.z = Math.max(-2.4, Math.min(3.1, item.object.position.z));
        if (item.age >= 3.2) {
          item.state = "returning";
          item.returnT = 0;
          item.returnStartPos.copy(item.object.position);
          item.returnStartRot.copy(item.object.rotation);
        }
      } else if (item.state === "returning") {
        item.returnT = Math.min(1, item.returnT + dt * 2.4);
        const k = item.returnT * item.returnT * (3 - 2 * item.returnT);
        item.object.position.lerpVectors(item.returnStartPos, item.restPos, k);
        item.object.position.y += Math.sin(k * Math.PI) * .55;
        item.object.rotation.x = item.returnStartRot.x + (item.restRot.x - item.returnStartRot.x) * k;
        item.object.rotation.y = item.returnStartRot.y + (item.restRot.y - item.returnStartRot.y) * k;
        item.object.rotation.z = item.returnStartRot.z + (item.restRot.z - item.returnStartRot.z) * k;
        if (item.returnT >= 1) {
          item.object.position.copy(item.restPos);
          item.object.rotation.copy(item.restRot);
          item.state = "rest";
        }
      }
    }
  };

  const triggerGuitarSwap = (nextPreset) => {
    if (type !== "instruments" || !parts.guitarRig) return;
    const rig = parts.guitarRig;
    if (rig.preset === nextPreset && !rig.swap) return;
    if (!effects) {
      rig.preset = nextPreset;
      rig.acoustic.group.visible = nextPreset === "acoustic";
      rig.electric.group.visible = nextPreset === "electric";
      rig.holder.position.set(0, 0, 0);
      rig.holder.rotation.set(0, 0, 0);
      rig.holder.scale.setScalar(1);
      needsRender = true;
      return;
    }
    rig.swap = { targetPreset: nextPreset, progress: 0, swapped: false };
    spawnHitSpark(rig.rig, new THREE.Vector3(0, 1.5, .25), nextPreset === "electric" ? P.cyan : P.amber);
    needsRender = true;
  };

  const syncPedalVisual = (active) => {
    if (type !== "instruments" || !parts.pedal) return;
    parts.pedal.active = Boolean(active);
    parts.pedal.press = 1;
    parts.pedal.flare = active ? .75 : 0;
    parts.pedal.ledMat.color.setHex(active ? P.orange : 0x3b1814);
    if (parts.marshall) {
      parts.marshall.powerLedMat.color.setHex(active ? P.amber : P.coral);
    }
    needsRender = true;
  };

  const setSize = () => {
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    const aspect = width / height;
    const compact = width < 640;
    let pixelHeight = Math.min(compact ? 175 : 310, Math.max(compact ? 116 : 185, Math.round(height / 2.15)));
    let pixelWidth = Math.round(pixelHeight * aspect);
    if (pixelWidth > 540) {
      pixelWidth = 540;
      pixelHeight = Math.round(pixelWidth / aspect);
    }
    if (pixelWidth < 110) {
      pixelWidth = 110;
      pixelHeight = Math.round(pixelWidth / aspect);
    }
    renderer.setSize(pixelWidth, pixelHeight, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const frame = computeBaseFrame(camera, model, config);
    baseTarget.copy(frame.target);
    baseDistance = frame.distance;
    if (type === "instruments") {
      applyInstrumentFocus(activeTab, !initializedFrame);
    } else {
      focusTarget.copy(baseTarget);
      if (type === "music") {
        // Shift Music 3D boombox upward inside the zoomed-in frame
        focusTarget.y -= .47;
      }
      currentTarget.copy(focusTarget);
      focusZoom = defaultZoom;
      if (!initializedFrame) smoothZoom = focusZoom * userZoom;
    }
    initializedFrame = true;
    applyCameraTransform();
    needsRender = true;
  };

  if (type === "instruments") {
    if (document.body.dataset.guitarPreset === "electric") {
      parts.guitarRig.preset = "electric";
      parts.guitarRig.acoustic.group.visible = false;
      parts.guitarRig.electric.group.visible = true;
    }
    if (document.body.dataset.guitarDistortion === "on") {
      syncPedalVisual(true);
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    setSize();
    if (!effects) render(performance.now(), 0);
  });
  resizeObserver.observe(stage);
  setSize();

  const pickInteractive = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(model.children, true);
    for (const hit of hits) {
      if (hit.object.userData.transient) continue;
      let current = hit.object;
      while (current && current !== model) {
        if (current.userData.interactive) {
          return { info: current.userData.interactive, hit };
        }
        current = current.parent;
      }
    }
    return null;
  };

  const handleInteractiveClick = (picked) => {
    if (!picked) return;
    const { info, hit } = picked;
    if (info.kind === "throwable") {
      tossThrowable(info.throwable);
      spawnConfetti(info.target.position);
      return;
    }

    if (type === "home") {
      if (info.kind === "keyboard" && parts.keycaps) {
        window.siteSfx?.("key");
        for (let i = 0; i < 8; i += 1) {
          const cap = parts.keycaps[Math.floor(Math.random() * parts.keycaps.length)];
          if (cap) cap.userData.press = 1;
        }
        if (parts.monitor) parts.monitor.userData.flash = 1;
        spawnConfetti(new THREE.Vector3(-.46, 1.9, .05));
      } else if (info.kind === "mouse" && parts.mouse) {
        window.siteSfx?.("mouse");
        parts.mouse.userData.hop = 1;
      } else if (info.kind === "monitor" && parts.monitor) {
        window.siteSfx?.("blip");
        parts.monitor.userData.mode = (parts.monitor.userData.mode + 1) % 3;
        const colors = [0x101322, 0x1c1430, 0x0a1c1a];
        parts.screenMaterial.color.setHex(colors[parts.monitor.userData.mode]);
        parts.monitor.userData.flash = 1;
      } else if (info.kind === "side-monitor" && parts.sideScreenMat) {
        window.siteSfx?.("blip");
        const next = parts.sideScreenMat.color.getHex() === 0x0e1320 ? 0x1d132e : 0x0e1320;
        parts.sideScreenMat.color.setHex(next);
      } else if (info.kind === "lamp" && parts.lamp) {
        window.siteSfx?.("switch");
        parts.lamp.userData.on = !parts.lamp.userData.on;
        parts.lamp.userData.shadeMat.color.setHex(parts.lamp.userData.on ? P.amber : P.panel2);
        parts.lamp.userData.bulbMat.color.setHex(parts.lamp.userData.on ? P.cream : P.dark);
      } else if (info.kind === "tower" && parts.tower) {
        window.siteSfx?.("fan");
        parts.tower.userData.turbo = 1.6;
        spawnConfetti(new THREE.Vector3(2.72, 3.4, -.58));
      } else if (info.kind === "desk-speaker" && parts.deskSpeakers) {
        window.siteSfx?.("bass");
        for (const spk of parts.deskSpeakers) spk.userData.flash = 1;
        spawnSoundWave(new THREE.Vector3(0, 2.2, -1.1), new THREE.Vector3(0, .1, 1), P.teal, .35, 1.45);
      } else if (info.kind === "chair" && parts.chair) {
        window.siteSfx?.("chair");
        parts.chair.userData.spinVel += 11.5;
        parts.chair.userData.hop = .7;
      } else if (info.kind === "drawer" && parts.drawers) {
        const idx = Number(info.drawerIndex);
        const clicked = parts.drawers[idx];
        if (clicked) {
          const nextOpen = !clicked.userData.open;
          // Auto-close sibling drawers so the open drawer contents are 100% unobstructed from above
          parts.drawers.forEach((d, i) => {
            d.userData.open = i === idx ? nextOpen : false;
          });
          window.siteSfx?.("drawer");
        }
      }
    } else if (type === "instruments") {
      if (info.kind === "distortion-pedal") {
        window.dispatchEvent(new CustomEvent("studio:scene-action", { detail: { action: "toggle-distortion" } }));
      } else if (info.kind === "guitar") {
        window.dispatchEvent(new CustomEvent("studio:scene-action", { detail: { action: "strum-guitar" } }));
      } else if (info.kind === "marshall") {
        window.siteSfx?.("bass");
        parts.marshall.thump = .95;
        spawnSoundWave(new THREE.Vector3(-3.65, 1.45, -.35), new THREE.Vector3(.42, .05, 1), P.gold, .5, 1.9);
      } else if (info.kind === "drum-pad" && info.pad) {
        window.dispatchEvent(new CustomEvent("studio:scene-action", { detail: { action: "hit-drum", pad: info.pad } }));
      } else if (info.kind === "piano") {
        const semi = Number.isFinite(hit.object.userData.pianoSemitone) ? hit.object.userData.pianoSemitone : 0;
        const midi = 60 + semi;
        window.dispatchEvent(new CustomEvent("studio:scene-action", { detail: { action: "play-piano", midi } }));
      }
    } else if (type === "music") {
      if (info.kind === "boombox" && parts.boombox) {
        window.siteSfx?.("bass");
        parts.boombox.userData.flash = 1;
        musicSurge = 1;
        spawnNote(parts.noteOrigins[0], P.gold, 1.15);
        spawnNote(parts.noteOrigins[1], P.teal, 1.15);
      } else if (info.kind === "turntable" && parts.vinyl) {
        window.siteSfx?.("scratch");
        parts.vinyl.userData.scratch = 1.2;
        musicSurge = .75;
        spawnNote(parts.noteOrigins[2], P.coral, 1.15);
        spawnConfetti(parts.noteOrigins[2]);
      } else if (info.kind === "eq-tower" && parts.eqTower) {
        window.siteSfx?.("blip");
        parts.eqTower.userData.surge = 1;
        musicSurge = .85;
      }
    } else if (type === "notFound") {
      if (info.kind === "joystick" && parts.joystick) {
        window.siteSfx?.("blip");
        parts.joystick.userData.wiggle = 1;
        spawnConfetti(new THREE.Vector3(0, 2.2, .4));
      } else if (info.kind === "cabinet" && parts.screenMaterial) {
        window.siteSfx?.("switch");
        const next = parts.screenMaterial.color.getHex() === 0x0d1b2a ? 0x261233 : 0x0d1b2a;
        parts.screenMaterial.color.setHex(next);
      }
    }
    needsRender = true;
  };

  const updateHomeInteractions = (time, dt) => {
    if (type !== "home") return;
    if (parts.keycaps) {
      for (const cap of parts.keycaps) {
        if (cap.userData.press > 0) {
          cap.userData.press = Math.max(0, cap.userData.press - dt * 5.2);
          cap.position.y = cap.userData.baseY - Math.sin(cap.userData.press * Math.PI) * .042;
        } else {
          cap.position.y = cap.userData.baseY;
        }
      }
    }
    if (parts.mouse) {
      if (parts.mouse.userData.hop > 0) {
        parts.mouse.userData.hop = Math.max(0, parts.mouse.userData.hop - dt * 4.6);
        const h = Math.sin(parts.mouse.userData.hop * Math.PI);
        parts.mouse.position.y = parts.mouse.userData.baseY + h * .14;
        parts.mouse.position.x = parts.mouse.userData.baseX + Math.sin(parts.mouse.userData.hop * Math.PI * 3) * .06;
      } else {
        parts.mouse.position.y = parts.mouse.userData.baseY;
        parts.mouse.position.x = parts.mouse.userData.baseX;
      }
    }
    if (parts.monitor && parts.monitor.userData.flash > 0) {
      parts.monitor.userData.flash = Math.max(0, parts.monitor.userData.flash - dt * 3.5);
      const pulse = 1 + Math.sin(parts.monitor.userData.flash * Math.PI * 2) * .16;
      for (const line of parts.codeLineMeshes) {
        line.scale.x = line.userData.baseWidth * pulse;
      }
    }
    if (parts.tower) {
      parts.tower.userData.turbo = Math.max(0, (parts.tower.userData.turbo ?? 0) - dt * .9);
    }
    if (parts.drawers) {
      for (const drawer of parts.drawers) {
        const goal = drawer.userData.open ? 1 : 0;
        drawer.userData.slide += (goal - drawer.userData.slide) * Math.min(1, dt * 9.5);
        drawer.position.z = drawer.userData.slide * 1.06;
      }
    }
    if (parts.chair) {
      parts.chair.position.x += (parts.chair.userData.targetPos.x - parts.chair.position.x) * Math.min(1, dt * 10);
      parts.chair.position.z += (parts.chair.userData.targetPos.z - parts.chair.position.z) * Math.min(1, dt * 10);
      if (Math.abs(parts.chair.userData.spinVel) > .02) {
        parts.chair.rotation.y += parts.chair.userData.spinVel * dt;
        parts.chair.userData.spinVel *= Math.pow(.08, dt);
      } else {
        parts.chair.userData.spinVel = 0;
      }
      if (parts.chair.userData.hop > 0) {
        parts.chair.userData.hop = Math.max(0, parts.chair.userData.hop - dt * 4.5);
        parts.chair.position.y = .21 + Math.sin(parts.chair.userData.hop * Math.PI) * .12;
      } else {
        parts.chair.position.y = .21;
      }
    }
  };

  const updateInstrumentAnimations = (time, delta) => {
    if (type !== "instruments") return;

    if (parts.piano?.pendulum) {
      parts.piano.pendulum.rotation.z = Math.sin(time * .0036) * .42;
    }

    const rig = parts.guitarRig;
    if (rig?.swap) {
      rig.swap.progress = Math.min(1, rig.swap.progress + delta * 2.2);
      const p = rig.swap.progress;
      if (p < .5) {
        const k = p / .5;
        rig.holder.position.y = Math.sin(k * Math.PI * .5) * .65;
        rig.holder.rotation.y = k * Math.PI;
        rig.holder.scale.setScalar(Math.max(.08, 1 - k * .88));
      } else {
        if (!rig.swap.swapped) {
          rig.swap.swapped = true;
          rig.preset = rig.swap.targetPreset;
          rig.acoustic.group.visible = rig.preset === "acoustic";
          rig.electric.group.visible = rig.preset === "electric";
          spawnHitSpark(rig.rig, new THREE.Vector3(0, 1.5, .25), rig.preset === "electric" ? P.cyan : P.amber);
        }
        const k = (p - .5) / .5;
        const bounce = 1 - (1 - k) ** 2;
        rig.holder.position.y = (1 - bounce) * .65;
        rig.holder.rotation.y = Math.PI + bounce * Math.PI;
        rig.holder.scale.setScalar(.12 + bounce * .88);
      }
      if (p >= 1) {
        rig.holder.position.set(0, 0, 0);
        rig.holder.rotation.set(0, 0, 0);
        rig.holder.scale.setScalar(1);
        rig.swap = null;
      }
    }

    const activeGuitar = rig.preset === "electric" ? rig.electric : rig.acoustic;
    const isDistorted = Boolean(parts.pedal?.active && rig.preset === "electric");
    for (const str of activeGuitar.strings) {
      if (str.userData.vibe > 0) {
        str.userData.vibe = Math.max(0, str.userData.vibe - delta * 2.4);
        const amp = str.userData.vibe * (isDistorted ? .034 : .028);
        str.position.x = str.userData.baseX + Math.sin(time * .11) * amp;
        str.position.z = str.userData.baseZ + Math.cos(time * .08) * amp * .55;
      } else {
        str.position.x = str.userData.baseX;
        str.position.z = str.userData.baseZ;
      }
    }
    if (rig.electric.pickFlash?.visible) {
      rig.electric.pickFlash.userData.timer = Math.max(0, (rig.electric.pickFlash.userData.timer ?? 0) - delta);
      const tLeft = rig.electric.pickFlash.userData.timer;
      rig.electric.pickFlash.position.y = .85 + (1 - tLeft / .18) * .55;
      if (tLeft <= 0) rig.electric.pickFlash.visible = false;
    }
    if (rig.electric.pickupGlows) {
      for (const pg of rig.electric.pickupGlows) {
        pg.material.color.setHex(isDistorted ? P.orange : P.cyan);
      }
    }

    // Distortion Pedal stomp animation & crisp LED pulse
    const pedal = parts.pedal;
    if (pedal) {
      if (pedal.press > 0) {
        pedal.press = Math.max(0, pedal.press - delta * 6.5);
        pedal.stompPad.position.y = .26 - Math.sin(pedal.press * Math.PI) * .045;
      } else {
        pedal.stompPad.position.y = .26;
      }
      if (pedal.flare > 0) {
        pedal.flare = Math.max(0, pedal.flare - delta * 3.4);
        const f = 1 + pedal.flare * .35;
        pedal.led.scale.set(.09 * f, .05 * f, .09 * f);
      } else {
        pedal.led.scale.set(.09, .05, .09);
      }
    }

    // Marshall cabinet thump + refined subtle distortion vibration (less aggressive!)
    const amp = parts.marshall;
    if (amp) {
      if (amp.thump > 0) {
        amp.thump = Math.max(0, amp.thump - delta * 3.8);
        const kick = Math.sin(Math.min(1, amp.thump) * Math.PI) * (amp.distShake > 0 ? .068 : .052);
        for (const cone of amp.cones) {
          cone.position.z = .53 + kick;
          cone.scale.setScalar(1 + kick * 1.25);
        }
        amp.group.scale.set(1 + kick * .28, 1 + kick * .16, 1 + kick * .28);
      } else {
        amp.group.scale.set(1, 1, 1);
      }
      if (amp.distShake > 0) {
        amp.distShake = Math.max(0, amp.distShake - delta * 4.8);
        const jitter = amp.distShake * .026;
        amp.group.position.set(
          amp.basePos.x + Math.sin(time * .09) * jitter,
          amp.basePos.y,
          amp.basePos.z + Math.cos(time * .08) * jitter,
        );
      } else {
        amp.group.position.copy(amp.basePos);
      }
    }

    // Piano 29 playable keys
    if (parts.piano?.keysBySemitone) {
      for (const entry of parts.piano.keysBySemitone.values()) {
        const goal = entry.pressed ? 1 : 0;
        entry.pressAmount += (goal - entry.pressAmount) * Math.min(1, delta * 24);
        const drop = entry.isBlack ? .048 : .058;
        entry.mesh.position.y = entry.baseY - entry.pressAmount * drop;
        entry.material.color.setHex(entry.pressAmount > .35 ? entry.pressedColor : entry.baseColor);
      }
    }

    // Drums: collision-free overhead stick arcs
    const kit = parts.kit;
    if (kit) {
      if (kit.kickHead.userData.kickPulse > 0) {
        kit.kickHead.userData.kickPulse = Math.max(0, kit.kickHead.userData.kickPulse - delta * 4.5);
        const bulge = Math.sin(kit.kickHead.userData.kickPulse * Math.PI);
        kit.kickHead.position.z = kit.kickHead.userData.baseZ + bulge * .14;
        kit.kickHead.scale.set(1 + bulge * .08, 1 + bulge * .08, 1);
      } else {
        kit.kickHead.position.z = kit.kickHead.userData.baseZ;
        kit.kickHead.scale.set(1, 1, 1);
      }
      if (kit.kickBeater) {
        if (kit.kickBeater.userData.kick > 0) {
          kit.kickBeater.userData.kick = Math.max(0, kit.kickBeater.userData.kick - delta * 5.8);
          kit.kickBeater.rotation.x = Math.sin(kit.kickBeater.userData.kick * Math.PI) * .52;
        } else {
          kit.kickBeater.rotation.x = -.15;
        }
      }

      for (const tom of kit.toms) {
        if (tom.userData.hit > 0) {
          tom.userData.hit = Math.max(0, tom.userData.hit - delta * 5.2);
          const dip = Math.sin(tom.userData.hit * Math.PI) * .07;
          tom.position.y = tom.userData.baseY - dip;
          tom.scale.set(1 + dip * .7, 1 - dip * .5, 1 + dip * .7);
        } else {
          tom.position.y = tom.userData.baseY;
          tom.scale.set(1, 1, 1);
        }
      }

      for (const cym of kit.cymbals) {
        if (cym.userData.wobble > 0) {
          cym.userData.wobble = Math.max(0, cym.userData.wobble - delta * 2.2);
          const w = cym.userData.wobble;
          cym.rotation.x = (cym.userData.baseRotX ?? 0) + Math.sin(time * .045) * .26 * w;
          cym.rotation.z = (cym.userData.baseRotZ ?? 0) + Math.cos(time * .038) * .16 * w;
        } else {
          cym.rotation.x = cym.userData.baseRotX ?? 0;
          cym.rotation.z = cym.userData.baseRotZ ?? 0;
        }
        if (cym.userData.baseY !== undefined) {
          cym.userData.open = Math.max(0, (cym.userData.open ?? 0) - delta * 1.4);
          cym.position.y = cym.userData.baseY + cym.userData.open * .1;
        }
      }

      for (const stick of [kit.sticks.left, kit.sticks.right]) {
        let tipPos;
        let wristPos;
        if (stick.strike > 0) {
          stick.strike = Math.max(0, stick.strike - delta * 5.4);
          const phase = 1 - stick.strike;
          const snap = phase < .32 ? phase / .32 : 1 - (phase - .32) / .68;
          const e = Math.max(0, Math.min(1, snap));
          const ease = e * e * (3 - 2 * e);
          tipPos = stick.restTip.clone().lerp(stick.targetTip, ease);
          tipPos.y += Math.sin(ease * Math.PI) * .54;
          wristPos = stick.restWrist.clone().lerp(stick.targetWrist, ease);
          wristPos.y = Math.max(wristPos.y, tipPos.y + .34);
        } else {
          tipPos = stick.restTip.clone();
          tipPos.y += Math.sin(time * .003) * .025;
          wristPos = stick.restWrist.clone();
        }
        stick.pivot.position.lerp(tipPos, stick.strike > 0 ? 1 : Math.min(1, delta * 12));
        const worldWrist = kit.drums.localToWorld(wristPos.clone());
        stick.pivot.lookAt(worldWrist);
      }
    }
  };

  const render = (time, delta = 0) => {
    const dt = delta || .016;
    const goalZoom = Math.max(.34, Math.min(1.85, focusZoom * userZoom));
    smoothZoom += (goalZoom - smoothZoom) * Math.min(1, dt * 8);
    currentTarget.lerp(focusTarget, Math.min(1, dt * 7));

    if (effects) {
      smoothX += (hoverX - smoothX) * .09;
      smoothY += (hoverY - smoothY) * .09;
      if (!dragging && !draggingChair) {
        const swayAmp = type === "instruments" ? .07 : .14;
        rotation += (baseRotation + Math.sin(time * .00042) * swayAmp - rotation) * Math.min(1, dt * 5);
        tilt = .018 + Math.sin(time * .00035) * .022;
      }
      model.rotation.y = rotation + smoothX * .07;
      model.rotation.x = tilt + smoothY * .04;
      model.position.y = .02 + Math.sin(time * .0016) * .04;

      for (const floater of floaters) {
        floater.position.y = floater.userData.baseY + Math.sin(time * .0014 + floater.userData.phase) * .28;
        floater.rotation.y += floater.userData.spin;
        floater.rotation.x += floater.userData.spin * .6;
      }
      if (parts.cursorBlock) parts.cursorBlock.visible = Math.floor(time / 480) % 2 === 0;
      if (parts.fans) {
        const turboBoost = parts.tower?.userData?.turbo ? 1 + parts.tower.userData.turbo * 4.5 : 1;
        for (const fan of parts.fans) fan.rotation.z += dt * 5.2 * turboBoost;
      }
      if (parts.steam) {
        for (const puff of parts.steam) {
          const cycle = ((time * .0009 + puff.userData.phase) % 1);
          puff.position.y = .22 + cycle * .52;
          const s = Math.sin(cycle * Math.PI) * .95;
          puff.scale.setScalar(Math.max(.01, .075 * s));
        }
      }
      if (parts.glitch) parts.glitch.visible = Math.floor(time / 90) % 4 !== 0;
      if (parts.orbiters) {
        for (const shard of parts.orbiters) {
          shard.userData.angle += dt * .75;
          shard.position.x = Math.cos(shard.userData.angle) * 2.35;
          shard.position.z = Math.sin(shard.userData.angle) * 1.65;
          shard.position.y = shard.userData.baseY + Math.sin(time * .003 + shard.userData.angle) * .22;
          shard.rotation.y += dt * 1.8;
        }
      }
      if (parts.joystick) {
        if (parts.joystick.userData.wiggle > 0) {
          parts.joystick.userData.wiggle = Math.max(0, parts.joystick.userData.wiggle - dt * 3.5);
          parts.joystick.rotation.z = Math.sin(time * .06) * .42 * parts.joystick.userData.wiggle;
          parts.joystick.rotation.x = Math.cos(time * .05) * .32 * parts.joystick.userData.wiggle;
        } else {
          parts.joystick.rotation.set(0, 0, 0);
        }
      }
      if (parts.shade && parts.lamp?.userData?.on !== false) {
        parts.shade.scale.set(.5 + Math.sin(time * .002) * .016, .32, .42);
      }

      if (type === "music") {
        const liveState = window.musicIntensityState;
        const energy = liveState?.energy ?? musicEnergy;
        const bpm = liveState?.bpm ?? musicBpm;
        const isLive = Boolean(liveState?.playing ?? playing);
        musicSurge = Math.max(0, musicSurge - dt * 1.9);
        const tSec = time * .001;
        const beatHz = bpm / 60;
        const beatKick = isLive ? Math.pow((Math.sin(tSec * beatHz * Math.PI * 2) + 1) * .5, 1.8) : 0;
        const dynamicIntensity = Math.min(
          1.25,
          (isLive ? ((liveState?.intensity ?? energy) * (.68 + beatKick * .55)) : .18) + musicSurge * .72,
        );

        if (parts.vinyl) {
          if (parts.vinyl.userData.scratch > 0) {
            parts.vinyl.userData.scratch = Math.max(0, parts.vinyl.userData.scratch - dt * 2.5);
            parts.vinyl.rotation.y += dt * Math.sin(parts.vinyl.userData.scratch * Math.PI * 5) * 14;
          } else {
            parts.vinyl.rotation.y -= dt * (isLive ? (1.6 + energy * 1.4) : .55);
          }
        }
        if (parts.eqTower) {
          parts.eqTower.userData.surge = Math.max(0, (parts.eqTower.userData.surge ?? 0) - dt * 2.2);
        }
        if (parts.eqBars) {
          const surge = Math.max(parts.eqTower?.userData?.surge ?? 0, musicSurge);
          const barSpeed = isLive ? (.007 + (bpm / 120) * .007) : .0036;
          for (const bar of parts.eqBars) {
            const amp = isLive || surge > 0
              ? (.3 + dynamicIntensity * .95)
              : .42;
            const level = .25 + Math.abs(Math.sin(time * barSpeed + bar.userData.phase)) * amp;
            bar.scale.y = .28 * level;
          }
        }
        // 3 animated lines flanking each side of the speakers, scaled by music intensity & BPM
        if (parts.speakerLines) {
          const waveSpeed = isLive ? (bpm / 36) : 1.35;
          for (const line of parts.speakerLines) {
            const phase = tSec * waveSpeed * Math.PI - line.tier * .95;
            const wave = (Math.sin(phase) + 1) * .5;
            const reach = .06 + dynamicIntensity * (.24 + line.tier * .09);
            line.group.position.x = line.baseX + line.side * (wave * reach + line.tier * dynamicIntensity * .05);
            const scaleY = .52 + dynamicIntensity * (.48 + line.tier * .16) + wave * dynamicIntensity * .36;
            const scaleX = .85 + dynamicIntensity * .42;
            line.group.scale.set(scaleX, scaleY, 1);
            const baseAlpha = isLive ? .5 : .32;
            const pulseAlpha = wave * (isLive ? .5 : .24) * Math.max(.4, dynamicIntensity);
            line.material.opacity = Math.max(.22, Math.min(1, baseAlpha + pulseAlpha - line.tier * .04));
          }
        }
        if (parts.speakers) {
          const conePulse = isLive || musicSurge > 0
            ? 1 + (beatKick * .09 * energy + musicSurge * .07)
            : 1 + Math.sin(tSec * 2.2) * .014;
          for (const speaker of parts.speakers) speaker.scale.set(conePulse, conePulse, 1);
        }
        // Floating voxel notes from boombox & turntable paced by music energy
        const notePalette = [P.gold, P.teal, P.coral, P.sky];
        musicNoteTimer -= dt;
        if (musicNoteTimer <= 0 && parts.noteOrigins?.length) {
          const origin = parts.noteOrigins[musicOriginIdx % parts.noteOrigins.length];
          const col = notePalette[musicOriginIdx % notePalette.length];
          musicOriginIdx += 1;
          spawnNote(origin, col, isLive ? (.9 + energy * .5) : .78);
          musicNoteTimer = isLive ? Math.max(.26, .82 - energy * .48) : 1.2;
        }
      }

      updateHomeInteractions(time, dt);
      updateInstrumentAnimations(time, dt);
      updateThrowables(dt);

      for (const nodeValue of flashables) {
        const flash = nodeValue.userData.flash ?? 0;
        if (flash <= 0) continue;
        nodeValue.userData.flash = Math.max(0, flash - .045);
        const scale = 1 + nodeValue.userData.flash * (nodeValue.userData.flashAmount ?? .05);
        nodeValue.scale.copy(nodeValue.userData.baseScale).multiplyScalar(scale);
      }

      for (let index = effectsList.length - 1; index >= 0; index -= 1) {
        const fx = effectsList[index];
        fx.age += dt;
        const progress = fx.age / fx.life;
        if (progress >= 1) {
          (fx.parent ?? model).remove(fx.mesh);
          effectsList.splice(index, 1);
          continue;
        }
        if (fx.kind === "note") {
          fx.mesh.position.y += fx.vy * dt;
          fx.mesh.position.x = fx.baseX + Math.sin(fx.age * fx.swaySpeed + fx.phase) * fx.swayAmp;
          fx.mesh.rotation.y += fx.spin * dt;
          const pop = progress < .18
            ? .24 + (progress / .18) * .86
            : 1.1 * (1 - ((progress - .18) / .82) ** 1.6);
          fx.mesh.scale.setScalar(Math.max(.01, pop));
        } else if (fx.kind === "confetti") {
          fx.vel.y -= 6.8 * dt;
          fx.mesh.position.addScaledVector(fx.vel, dt);
          fx.mesh.rotation.x += dt * 7;
          fx.mesh.rotation.y += dt * 6;
          const s = .08 * (1 - progress);
          fx.mesh.scale.set(s, s, s);
        } else if (fx.kind === "wave") {
          fx.mesh.position.addScaledVector(fx.dir, fx.speed * dt);
          const s = fx.scaleStart + (fx.scaleEnd - fx.scaleStart) * progress;
          fx.mesh.scale.setScalar(s * (1 - progress * .25));
        } else if (fx.kind === "kickLines") {
          const spread = 1 + progress * 1.45;
          fx.mesh.scale.setScalar(spread);
          for (const child of fx.mesh.children) {
            child.scale.x = .28 * (1 - progress);
          }
        }
      }
      needsRender = true;
    } else {
      model.rotation.y = baseRotation;
      model.rotation.x = 0;
      model.position.y = 0;
      while (effectsList.length) {
        const fx = effectsList.pop();
        (fx.parent ?? model).remove(fx.mesh);
      }
      needsRender = true;
    }

    applyCameraTransform();
    if (needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
      stage.classList.add("is-ready");
    }
  };

  const loop = (time) => {
    raf = window.requestAnimationFrame(loop);
    const delta = Math.min(.05, Math.max(0, (time - lastTime) / 1000 || 0));
    lastTime = time;
    if (effects) {
      if (playing && parts.reels) {
        for (const reel of parts.reels) reel.rotation.z += delta * (2.6 + musicEnergy * 1.8);
      }
    }
    render(time, delta);
  };

  const start = () => {
    if (!effects) {
      render(performance.now(), 0);
      return;
    }
    if (raf) return;
    lastTime = performance.now();
    raf = window.requestAnimationFrame(loop);
  };

  const stop = () => {
    if (!raf) return;
    window.cancelAnimationFrame(raf);
    raf = 0;
    render(performance.now(), 0);
  };

  const setEffects = () => {
    reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    effects = !reducedMotion && document.documentElement.dataset.fx !== "off";
    if (effects) start();
    else stop();
    needsRender = true;
  };

  const onPointerDown = (event) => {
    if (event.button !== 0 && event.pointerType !== "touch") return;
    downPos = { x: event.clientX, y: event.clientY };
    pointer = { x: event.clientX, y: event.clientY };
    movedDistance = 0;
    const picked = pickInteractive(event.clientX, event.clientY);
    if (type === "home" && picked?.info.kind === "chair" && parts.chair) {
      draggingChair = true;
      dragging = false;
    } else {
      dragging = true;
      draggingChair = false;
    }
    canvas.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    const rect = stage.getBoundingClientRect();
    if (!dragging && !draggingChair) {
      hoverX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      hoverY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      const now = performance.now();
      if (now - lastHoverCheck > 70) {
        lastHoverCheck = now;
        const hit = pickInteractive(event.clientX, event.clientY);
        canvas.style.cursor = hit ? "pointer" : "grab";
      }
      return;
    }
    if (!pointer) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    movedDistance += Math.hypot(dx, dy);

    if (draggingChair && parts.chair) {
      const cos = Math.cos(model.rotation.y);
      const sin = Math.sin(model.rotation.y);
      const stepX = (dx * cos + dy * sin) * .014;
      const stepZ = (-dx * sin + dy * cos) * .014;
      const prevX = parts.chair.userData.targetPos.x;
      const prevZ = parts.chair.userData.targetPos.z;
      let nextX = Math.max(-2.1, Math.min(2.05, prevX + stepX));
      let nextZ = Math.max(1.52, Math.min(2.55, prevZ + stepZ));
      // Keep chair strictly clear of the right-side drawer pedestal (x >= 1.02, z < 2.08)
      if (nextX > 1.02 && nextZ < 2.08) {
        if (prevX <= 1.02) nextX = 1.02;
        else nextZ = 2.08;
      }
      parts.chair.userData.targetPos.x = nextX;
      parts.chair.userData.targetPos.z = nextZ;
      parts.chair.userData.spinVel += dx * .045;
      const now = performance.now();
      if (movedDistance > 10 && now - lastChairSfx > 240) {
        lastChairSfx = now;
        window.siteSfx?.("chair");
      }
    } else if (dragging) {
      rotation = Math.max(-.6, Math.min(1.25, rotation + dx * .008));
      tilt = Math.max(-.24, Math.min(.26, tilt + dy * .004));
    }

    pointer = { x: event.clientX, y: event.clientY };
    needsRender = true;
    if (!raf) render(performance.now(), 0);
  };

  const onPointerUp = (event) => {
    const wasClick = downPos && movedDistance < 7;
    dragging = false;
    draggingChair = false;
    pointer = null;
    downPos = null;
    canvas.releasePointerCapture?.(event.pointerId);
    if (wasClick) {
      const picked = pickInteractive(event.clientX, event.clientY);
      handleInteractiveClick(picked);
    }
  };

  const onPointerLeave = () => {
    if (dragging || draggingChair) return;
    hoverX = 0;
    hoverY = 0;
    canvas.style.cursor = "";
  };

  const onWheel = (event) => {
    event.preventDefault();
    const factor = event.deltaY > 0 ? 1.09 : 0.92;
    userZoom = Math.max(.42, Math.min(1.65, userZoom * factor));
    needsRender = true;
    if (!raf) {
      smoothZoom = Math.max(.34, Math.min(1.85, focusZoom * userZoom));
      render(performance.now(), 0);
    }
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  const onInstrument = (event) => {
    const detail = event.detail ?? {};
    if (type === "instruments") {
      if (detail.action === "select") {
        userZoom = 1;
        applyInstrumentFocus(detail.instrument);
        return;
      }

      if (detail.instrument === "guitar") {
        if (detail.action === "preset") {
          triggerGuitarSwap(detail.preset);
          syncPedalVisual(Boolean(detail.distorted));
          return;
        }
        if (detail.action === "distortion") {
          syncPedalVisual(Boolean(detail.distorted));
          return;
        }
        const rig = parts.guitarRig;
        const isElectric = (detail.preset ?? rig.preset) === "electric";
        const isDistorted = isElectric && Boolean(detail.distorted ?? parts.pedal?.active);
        const activeGuitar = isElectric ? rig.electric : rig.acoustic;

        const strIdx = Number(detail.string) - 1;
        if (Number.isInteger(strIdx) && activeGuitar.strings[strIdx]) {
          activeGuitar.strings[strIdx].userData.vibe = 1;
        } else {
          for (const str of activeGuitar.strings) str.userData.vibe = 1;
        }

        if (isElectric) {
          rig.electric.pickFlash.visible = true;
          rig.electric.pickFlash.userData.timer = .18;
          rig.electric.pickFlashMat.color.setHex(isDistorted ? P.amber : P.cyan);
          const ampOrigin = new THREE.Vector3(-3.65, 1.45, -.35);
          if (isDistorted) {
            // Refined, less aggressive overdrive glow: tight amp thump + crisp amber/orange electric arc + golden notes
            parts.marshall.thump = .98;
            parts.marshall.distShake = .6;
            if (parts.pedal) parts.pedal.flare = .75;
            spawnDistortionArc(ampOrigin, new THREE.Vector3(.42, .06, 1));
            spawnHitSpark(model, ampOrigin, P.amber, .36);
            spawnNote(parts.anchors.amp, P.orange, 1.12);
          } else {
            parts.marshall.thump = .85;
            spawnSoundWave(ampOrigin, new THREE.Vector3(.42, .05, 1), P.cyan, .46, 1.85, 2.7);
            spawnNote(parts.anchors.amp, P.cyan, 1.0);
            spawnNote(parts.anchors.guitar, P.sky, .96);
          }
        } else {
          const holeOrigin = new THREE.Vector3(-2.42, 1.52, 1.44);
          spawnAcousticRing(holeOrigin, new THREE.Vector3(.32, .06, 1), P.amber);
          spawnNote(parts.anchors.guitar, P.gold, .9);
        }
      } else if (detail.instrument === "piano") {
        if (detail.action === "releaseAll") {
          for (const entry of parts.piano.keysBySemitone.values()) entry.pressed = false;
        } else if (detail.action === "release" && Number.isFinite(detail.semitone)) {
          const key = parts.piano.keysBySemitone.get(detail.semitone);
          if (key) key.pressed = false;
        } else if (detail.action === "press" && Number.isFinite(detail.semitone)) {
          const key = parts.piano.keysBySemitone.get(detail.semitone);
          if (key) {
            key.pressed = true;
            const localPos = new THREE.Vector3(key.x, 1.95, .42);
            const worldInModel = localPos.applyEuler(parts.piano.group.rotation).add(parts.piano.group.position);
            spawnNote(worldInModel, key.isBlack ? P.violet : P.mint);
          } else {
            spawnNote(parts.anchors.piano, P.mint);
          }
        }
      } else if (detail.instrument === "drums") {
        const kit = parts.kit;
        const padName = detail.pad ?? "snare";
        const info = kit.padTargets[padName] ?? kit.padTargets.snare;
        if (info.kind === "kick") {
          kit.kickHead.userData.kickPulse = 1;
          if (kit.kickBeater) kit.kickBeater.userData.kick = 1;
          spawnKickBurst(kit.drums);
          spawnNote(new THREE.Vector3(-.45, 1.32, -.32), P.coral);
        } else if (info.kind === "sticks") {
          kit.sticks.left.targetTip.copy(info.pos).add(new THREE.Vector3(-.06, 0, 0));
          kit.sticks.left.targetWrist.set(-.58, 2.86, -1.24);
          kit.sticks.right.targetTip.copy(info.pos).add(new THREE.Vector3(.06, 0, 0));
          kit.sticks.right.targetWrist.set(.58, 2.86, -1.24);
          kit.sticks.left.strike = 1;
          kit.sticks.right.strike = 1;
          spawnHitSpark(kit.drums, info.pos, P.amber);
        } else {
          const chosenStick = info.stick === "left" ? kit.sticks.left : kit.sticks.right;
          chosenStick.targetTip.copy(info.pos);
          chosenStick.targetWrist.copy(info.wrist);
          chosenStick.strike = 1;
          if (info.kind === "drum" && info.part) {
            info.part.userData.hit = 1;
          } else if (info.kind === "cymbal" && info.part) {
            info.part.userData.wobble = 1;
          } else if (info.kind === "hat-open" && info.part) {
            info.part.userData.open = 1;
            info.part.userData.wobble = .8;
          } else if (info.kind === "hat-closed" && info.part) {
            info.part.userData.open = 0;
            info.part.userData.wobble = .45;
          }
          spawnHitSpark(kit.drums, info.pos, info.kind === "cymbal" ? P.gold : P.coral);
          const notePos = info.pos.clone().applyEuler(kit.drums.rotation).add(kit.drums.position);
          notePos.y += .35;
          spawnNote(notePos, info.kind === "cymbal" ? P.gold : P.coral);
        }
      }
    }
    if (type === "music" && parts.boombox) {
      parts.boombox.userData.flash = 1;
      if (parts.noteOrigins?.length) {
        spawnNote(parts.noteOrigins[0], P.cyan, 1.1);
        spawnNote(parts.noteOrigins[1], P.magenta, 1.1);
      }
    }
    needsRender = true;
  };

  const onPlayback = (event) => {
    playing = Boolean(event.detail?.playing);
    if (Number.isFinite(event.detail?.energy)) musicEnergy = event.detail.energy;
    if (Number.isFinite(event.detail?.bpm)) musicBpm = event.detail.bpm;
    if (playing && type === "music" && parts.noteOrigins?.length) {
      musicSurge = Math.max(musicSurge, .65 * musicEnergy);
      spawnNote(parts.noteOrigins[0], P.gold, 1.0 + musicEnergy * .35);
      spawnNote(parts.noteOrigins[2], P.teal, .95 + musicEnergy * .3);
      musicNoteTimer = .32;
    }
    needsRender = true;
  };

  const onVisibility = () => {
    if (document.hidden) stop();
    else start();
  };

  const onContextLost = (event) => {
    event.preventDefault();
    stop();
    stage.classList.add("is-unavailable");
  };

  window.addEventListener("site:fx", setEffects);
  window.addEventListener("studio:instrument", onInstrument);
  window.addEventListener("studio:playback", onPlayback);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);

  render(performance.now(), 0);
  start();

  return {
    scene,
    camera,
    renderer,
    parts,
    destroy() {
      if (raf) window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("site:fx", setEffects);
      window.removeEventListener("studio:instrument", onInstrument);
      window.removeEventListener("studio:playback", onPlayback);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((object) => {
        if (object.geometry && object.geometry !== BOX) object.geometry.dispose();
      });
      renderer.dispose();
    },
  };
}
