import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* Deterministic pseudo-random for crisp repeatable PBR grain */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/* High-contrast HDRI-style environment with dark contrast flags so metal looks REAL */
export function createRichEnvironment(renderer, mode = "studio") {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(mode === "gallery" ? 0x1e2430 : 0x141b26);

  const addPanel = (w, h, color, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(m);
  };

  if (mode === "gallery") {
    // Warm sunlit gallery dome with crisp sky & champagne strips
    addPanel(40, 40, 0xfff8ec, [0, 14, 0], [Math.PI / 2, 0, 0]); // Overhead skylight
    addPanel(30, 10, 0xffffff, [0, 5, 16], [0, Math.PI, 0]); // Front bounce
    addPanel(26, 9, 0xf6dca0, [15, 4, 2], [0, -Math.PI / 2, 0]); // Warm champagne rim
    addPanel(26, 9, 0xc7dcf5, [-15, 4, -2], [0, Math.PI / 2, 0]); // Cool architectural rim
    addPanel(16, 4, 0xffffff, [-6, 8, 8], [0.4, 0.5, 0]); // Specular streak
    addPanel(14, 3, 0xffe6b0, [7, 7, -8], [0.3, -2.5, 0]); // Gold rim kicker
    addPanel(40, 40, 0x2e261f, [0, -10, 0], [-Math.PI / 2, 0, 0]); // Dark floor flag
  } else {
    // Apple/Cartier studio softboxes + crisp dark negative flags for metallic bevel pop
    addPanel(28, 12, 0xffffff, [0, 13, 2], [Math.PI / 2, 0, 0]); // Overhead softbox
    addPanel(22, 6, 0xe8f1fc, [-14, 5, 6], [0, Math.PI / 2.2, 0]); // Cool left strip
    addPanel(22, 6, 0xfff1cf, [14, 4, 4], [0, -Math.PI / 2.2, 0]); // Warm gold right strip
    addPanel(32, 3, 0xffffff, [0, 8, -14], [0.25, 0, 0]); // Razor rim highlight
    addPanel(12, 20, 0x050910, [-14, 0, -6], [0, Math.PI / 2, 0]); // Negative flag L
    addPanel(12, 20, 0x050910, [14, 0, -6], [0, -Math.PI / 2, 0]); // Negative flag R
    addPanel(30, 30, 0xdbe5f0, [0, -10, 0], [-Math.PI / 2, 0, 0]); // White studio floor bounce
  }

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/* Brushed Anodized Metal (albedo + bump + roughness) */
export function createBrushedMetalTextures(baseHex = "#182334", repeatX = 2, repeatY = 2) {
  const S = 512;
  const col = new THREE.Color(baseHex);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);
  const rng = mulberry32(4217);

  const albC = makeCanvas(S, S);
  const bmpC = makeCanvas(S, S);
  const rghC = makeCanvas(S, S);
  const ax = albC.getContext("2d");
  const bx = bmpC.getContext("2d");
  const rx = rghC.getContext("2d");

  ax.fillStyle = `rgb(${r0},${g0},${b0})`;
  ax.fillRect(0, 0, S, S);
  bx.fillStyle = "#808080";
  bx.fillRect(0, 0, S, S);
  rx.fillStyle = "#484848";
  rx.fillRect(0, 0, S, S);

  for (let y = 0; y < S; y++) {
    const streak = (rng() - 0.5) * 18;
    const br = Math.max(0, Math.min(255, Math.round(128 + streak * 2.2)));
    const rr = Math.max(36, Math.min(115, Math.round(72 - streak * 1.3)));
    ax.fillStyle = `rgba(${streak > 0 ? 255 : 0},${streak > 0 ? 255 : 0},${streak > 0 ? 255 : 0},${Math.abs(streak) / 260})`;
    ax.fillRect(0, y, S, 1);
    bx.fillStyle = `rgb(${br},${br},${br})`;
    bx.fillRect(0, y, S, 1);
    rx.fillStyle = `rgb(${rr},${rr},${rr})`;
    rx.fillRect(0, y, S, 1);
  }
  // Fine micro scratches across streaks
  for (let i = 0; i < 650; i++) {
    const y = rng() * S;
    const x = rng() * S;
    const len = 30 + rng() * 140;
    const v = rng() > 0.5 ? 200 : 60;
    bx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    bx.fillRect(x, y, len, 1);
  }

  const wrap = (cv) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
    return t;
  };
  return { map: wrap(albC), bumpMap: wrap(bmpC), roughnessMap: wrap(rghC) };
}

/* Warm Venetian Plaster (Cartier sound.mkv 9.7s walls) */
export function createPlasterTextures(baseHex = "#eee4d6", repeatX = 2, repeatY = 2) {
  const S = 512;
  const rng = mulberry32(991);
  const albC = makeCanvas(S, S);
  const bmpC = makeCanvas(S, S);
  const ax = albC.getContext("2d");
  const bx = bmpC.getContext("2d");

  ax.fillStyle = baseHex;
  ax.fillRect(0, 0, S, S);
  bx.fillStyle = "#808080";
  bx.fillRect(0, 0, S, S);

  // Soft trowel clouds
  for (let i = 0; i < 160; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const rad = 28 + rng() * 90;
    const light = rng() > 0.45;
    const ag = ax.createRadialGradient(x, y, 2, x, y, rad);
    ag.addColorStop(0, light ? "rgba(255,252,245,0.12)" : "rgba(176,158,136,0.09)");
    ag.addColorStop(1, "rgba(255,255,255,0)");
    ax.fillStyle = ag;
    ax.beginPath();
    ax.arc(x, y, rad, 0, Math.PI * 2);
    ax.fill();

    const bg = bx.createRadialGradient(x, y, 2, x, y, rad);
    bg.addColorStop(0, light ? "rgba(170,170,170,0.14)" : "rgba(95,95,95,0.14)");
    bg.addColorStop(1, "rgba(128,128,128,0)");
    bx.fillStyle = bg;
    bx.beginPath();
    bx.arc(x, y, rad, 0, Math.PI * 2);
    bx.fill();
  }
  // Micro sand grain
  for (let i = 0; i < 3800; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const v = rng() > 0.5 ? 255 : 0;
    ax.fillStyle = `rgba(${v},${v},${v},0.028)`;
    ax.fillRect(x, y, 1.5, 1.5);
    bx.fillStyle = `rgba(${v},${v},${v},0.06)`;
    bx.fillRect(x, y, 1.5, 1.5);
  }

  const wrap = (cv) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
    return t;
  };
  return { map: wrap(albC), bumpMap: wrap(bmpC) };
}

/* Honed Travertine / Marble Floor Tiles with Veins & Grout */
export function createStoneFloorTextures() {
  const S = 1024;
  const rng = mulberry32(3141);
  const albC = makeCanvas(S, S);
  const rghC = makeCanvas(S, S);
  const bmpC = makeCanvas(S, S);
  const ax = albC.getContext("2d");
  const rx = rghC.getContext("2d");
  const bx = bmpC.getContext("2d");

  ax.fillStyle = "#e6dcd0";
  ax.fillRect(0, 0, S, S);
  rx.fillStyle = "#525252";
  rx.fillRect(0, 0, S, S);
  bx.fillStyle = "#909090";
  bx.fillRect(0, 0, S, S);

  // Subtle organic veining across tiles
  for (let i = 0; i < 42; i++) {
    ax.strokeStyle = `rgba(186,170,150,${0.08 + rng() * 0.14})`;
    ax.lineWidth = 1.5 + rng() * 5;
    ax.beginPath();
    let y = rng() * S;
    ax.moveTo(0, y);
    for (let x = 0; x <= S; x += 64) {
      y += (rng() - 0.5) * 28;
      ax.lineTo(x, y);
    }
    ax.stroke();
  }
  // Soft honed sheen patches
  for (let i = 0; i < 80; i++) {
    const x = rng() * S, y = rng() * S, rad = 60 + rng() * 160;
    const rg = rx.createRadialGradient(x, y, 4, x, y, rad);
    rg.addColorStop(0, rng() > 0.5 ? "rgba(55,55,55,0.25)" : "rgba(115,115,115,0.22)");
    rg.addColorStop(1, "rgba(82,82,82,0)");
    rx.fillStyle = rg;
    rx.beginPath();
    rx.arc(x, y, rad, 0, Math.PI * 2);
    rx.fill();
  }
  // Subtle large architectural stone slab seams (2x2)
  [0, 512].forEach((pos) => {
    ax.fillStyle = "rgba(155,140,122,0.32)";
    ax.fillRect(pos, 0, 3, S);
    ax.fillRect(0, pos, S, 3);
    bx.fillStyle = "#353535";
    bx.fillRect(pos, 0, 4, S);
    bx.fillRect(0, pos, S, 4);
    rx.fillStyle = "#d0d0d0";
    rx.fillRect(pos, 0, 4, S);
    rx.fillRect(0, pos, S, 4);
  });

  const wrap = (cv) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 6);
    t.anisotropy = 8;
    return t;
  };
  return { map: wrap(albC), roughnessMap: wrap(rghC), bumpMap: wrap(bmpC) };
}

/* Real Perforated Speaker Grille Texture */
export function createSpeakerGrilleTexture() {
  const W = 512, H = 48;
  const cv = makeCanvas(W, H);
  const bx = makeCanvas(W, H);
  const c = cv.getContext("2d");
  const b = bx.getContext("2d");
  c.fillStyle = "#161d28";
  c.fillRect(0, 0, W, H);
  b.fillStyle = "#d0d0d0";
  b.fillRect(0, 0, W, H);
  for (let y = 6; y < H - 4; y += 8) {
    const off = ((y - 6) / 8) % 2 === 0 ? 0 : 4;
    for (let x = 6 + off; x < W - 4; x += 8) {
      c.beginPath();
      c.arc(x, y, 2.2, 0, Math.PI * 2);
      c.fillStyle = "#04060a";
      c.fill();
      b.beginPath();
      b.arc(x, y, 2.4, 0, Math.PI * 2);
      b.fillStyle = "#151515";
      b.fill();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = 8;
  const bt = new THREE.CanvasTexture(bx);
  bt.anisotropy = 8;
  return { map: t, bumpMap: bt };
}

/* Tactile Biometric Fingerprint Concentric Ridge Texture */
export function createFingerprintTexture() {
  const S = 256;
  const cv = makeCanvas(S, S);
  const c = cv.getContext("2d");
  c.fillStyle = "#070c14";
  c.fillRect(0, 0, S, S);
  c.strokeStyle = "#4fa4e8";
  c.lineWidth = 4;
  c.lineCap = "round";
  for (let r = 16; r < 108; r += 11) {
    c.beginPath();
    const start = (r % 22) * 0.08 + 0.15;
    c.ellipse(128, 128, r * 0.8, r, 0, start, Math.PI * 1.85 - start * 0.5);
    c.stroke();
    c.beginPath();
    c.ellipse(128, 128, r * 0.8, r, 0, Math.PI * 1.92, Math.PI * 2 + start * 0.3);
    c.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = 8;
  return t;
}

/* Soft Contact Shadow Texture */
export function createContactShadowTexture(alpha = 0.34, rgb = "20,40,68") {
  const cv = makeCanvas(512, 160);
  const c = cv.getContext("2d");
  const g = c.createRadialGradient(256, 80, 12, 256, 80, 240);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.45, `rgba(${rgb},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 160);
  return new THREE.CanvasTexture(cv);
}

/* Rounded Shape Helper */
function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* ================================================================
   SCULPTED 3D AI DIGITAL BOARD (25+ machined hardware parts)
   ================================================================ */
export function buildSculptedBoard({ screenTexture, withStand = false } = {}) {
  const group = new THREE.Group();
  const metal = createBrushedMetalTextures("#182538", 2, 2);
  const silver = createBrushedMetalTextures("#98a9bd", 2, 1);
  const spk = createSpeakerGrilleTexture();

  const chassisMat = new THREE.MeshStandardMaterial({
    map: metal.map,
    bumpMap: metal.bumpMap,
    bumpScale: 0.012,
    roughnessMap: metal.roughnessMap,
    metalness: 0.84,
    roughness: 0.34,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    map: silver.map,
    bumpMap: silver.bumpMap,
    bumpScale: 0.006,
    metalness: 0.92,
    roughness: 0.22,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe3c368,
    metalness: 0.9,
    roughness: 0.22,
  });
  const darkAnodized = new THREE.MeshStandardMaterial({
    color: 0x0c131d,
    metalness: 0.72,
    roughness: 0.38,
  });

  const FW = 6.72, FH = 4.02, D = 0.24;

  // Main chamfered aluminum unibody frame
  const bodyGeo = new THREE.ExtrudeGeometry(rrShape(FW, FH, 0.13), {
    depth: D,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 6,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -D / 2);
  const body = new THREE.Mesh(bodyGeo, chassisMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Satin titanium hairline perimeter bezel catching rim light
  const bezelFrame = new THREE.Mesh(
    new RoundedBoxGeometry(FW + 0.095, FH + 0.095, 0.05, 4, 0.025),
    trimMat
  );
  bezelFrame.position.z = 0.1;
  group.add(bezelFrame);

  // Subtle gold hairline signature accent along bottom chin
  const goldStrip = new THREE.Mesh(
    new THREE.BoxGeometry(FW - 0.18, 0.016, 0.018),
    goldMat
  );
  goldStrip.position.set(0, -1.72, 0.17);
  group.add(goldStrip);

  // Inner black glass surround recessed into frame
  const glassSurround = new THREE.Mesh(
    new RoundedBoxGeometry(6.52, 3.68, 0.04, 3, 0.02),
    new THREE.MeshPhysicalMaterial({
      color: 0x060a10,
      metalness: 0.25,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  glassSurround.position.set(0, 0.11, 0.148);
  group.add(glassSurround);

  // Active 4K Display Panel
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTexture || null,
    color: screenTexture ? 0xffffff : 0x0c213d,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(6.36, 3.577), screenMat);
  screen.position.set(0, 0.11, 0.171);
  group.add(screen);

  // Physical anti-glare optical glass reflection layer on top
  const frontGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(6.48, 3.64),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.06,
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      depthWrite: false,
    })
  );
  frontGlass.position.set(0, 0.11, 0.176);
  group.add(frontGlass);

  // Top AI 4K Camera Pod with glossy lens + dual stereo mics
  const camPod = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.14, 0.16, 4, 0.05), chassisMat);
  camPod.position.set(0, FH / 2 + 0.085, 0.08);
  camPod.castShadow = true;
  group.add(camPod);

  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 14, 28), trimMat);
  lensRing.position.set(0, FH / 2 + 0.085, 0.162);
  group.add(lensRing);

  const lensGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 16, 12),
    new THREE.MeshPhysicalMaterial({
      color: 0x082040,
      metalness: 0.2,
      roughness: 0.04,
      clearcoat: 1.0,
      reflectivity: 1.0,
    })
  );
  lensGlass.position.set(0, FH / 2 + 0.085, 0.155);
  group.add(lensGlass);

  const camLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  camLed.position.set(0.11, FH / 2 + 0.085, 0.162);
  group.add(camLed);

  [-0.3, 0.3].forEach((mx) => {
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.02, 10), darkAnodized);
    mic.rotation.x = Math.PI / 2;
    mic.position.set(mx, FH / 2 + 0.085, 0.16);
    group.add(mic);
  });

  // Bottom Chin: Perforated stereo soundbar speaker grilles
  const spkMat = new THREE.MeshStandardMaterial({
    map: spk.map,
    bumpMap: spk.bumpMap,
    bumpScale: 0.016,
    metalness: 0.55,
    roughness: 0.55,
  });
  [-2.02, 2.02].forEach((sx) => {
    const grille = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.09, 0.022, 2, 0.008), spkMat);
    grille.position.set(sx, -1.875, 0.168);
    group.add(grille);
  });

  // Front I/O Ports Cluster (USB-C, HDMI, Power LED)
  const portBay = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.085, 0.024, 2, 0.01), darkAnodized);
  portBay.position.set(2.96, -1.875, 0.168);
  group.add(portBay);
  [
    { x: 2.74, w: 0.075, h: 0.032, col: 0x0272c6 },
    { x: 2.86, w: 0.06, h: 0.028, col: 0x0272c6 },
    { x: 2.97, w: 0.095, h: 0.03, col: 0x475569 },
    { x: 3.1, w: 0.045, h: 0.025, col: 0xf8de7e },
  ].forEach((pt) => {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(pt.w, pt.h, 0.014),
      new THREE.MeshStandardMaterial({ color: 0x020408, metalness: 0.8, roughness: 0.2 })
    );
    p.position.set(pt.x, -1.875, 0.181);
    group.add(p);
    const dot = new THREE.Mesh(new THREE.BoxGeometry(pt.w * 0.65, 0.008, 0.006), new THREE.MeshBasicMaterial({ color: pt.col }));
    dot.position.set(pt.x, -1.875, 0.189);
    group.add(dot);
  });
  const pwrRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.024, 0.006, 10, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  pwrRing.position.set(3.22, -1.875, 0.183);
  group.add(pwrRing);

  // Embossed Metallic ARAANTO Nameplate
  const lc = makeCanvas(512, 64);
  const lx = lc.getContext("2d");
  lx.fillStyle = "#f4f7fc";
  lx.font = "900 36px Roboto,Arial,sans-serif";
  lx.textAlign = "center";
  lx.textBaseline = "middle";
  lx.fillText("ARAANTO", 256, 33);
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.14),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lc), transparent: true })
  );
  plate.position.set(0, -1.875, 0.175);
  group.add(plate);

  // Sculpted magnetic aluminum pen tray + 2 tapered precision styluses
  const tray = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.095, 0.26, 4, 0.028), chassisMat);
  tray.position.set(0, -FH / 2 - 0.045, 0.14);
  tray.castShadow = true;
  group.add(tray);
  [
    { x: -0.48, accent: 0xe41c24 },
    { x: 0.42, accent: 0x0272c6 },
  ].forEach(({ x, accent }) => {
    const pen = new THREE.Group();
    const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 18), darkAnodized);
    pBody.rotation.z = Math.PI / 2;
    const pRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.045, 18),
      new THREE.MeshStandardMaterial({ color: accent, metalness: 0.65, roughness: 0.25 })
    );
    pRing.rotation.z = Math.PI / 2;
    pRing.position.x = -0.18;
    const pNib = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 18), trimMat);
    pNib.rotation.z = -Math.PI / 2;
    pNib.position.x = 0.325;
    pen.add(pBody, pRing, pNib);
    pen.position.set(x, -FH / 2 + 0.036, 0.19);
    group.add(pen);
  });

  // Rear Engineering: stepped shell, cooling fins, VESA mount, bolts
  const rearShell = new THREE.Mesh(new RoundedBoxGeometry(5.68, 2.95, 0.16, 4, 0.06), chassisMat);
  rearShell.position.set(0, -0.06, -0.2);
  rearShell.castShadow = true;
  group.add(rearShell);

  const vesa = new THREE.Mesh(new RoundedBoxGeometry(1.75, 1.2, 0.06, 3, 0.02), trimMat);
  vesa.position.set(0, -0.02, -0.29);
  group.add(vesa);

  [
    [-0.7, 0.44],
    [0.7, 0.44],
    [-0.7, -0.48],
    [0.7, -0.48],
  ].forEach(([bx, by]) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 6), goldMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(bx, by, -0.325);
    group.add(bolt);
  });

  for (let i = 0; i < 9; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.035, 0.03), darkAnodized);
    fin.position.set(-1.72, 0.72 - i * 0.18, -0.285);
    group.add(fin);
    const finR = fin.clone();
    finR.position.x = 1.72;
    group.add(finR);
  }

  // Optional sleek cast-aluminum dual floor/desk stand
  if (withStand) {
    [-2.1, 2.1].forEach((lx) => {
      const col = new THREE.Mesh(new RoundedBoxGeometry(0.18, 1.2, 0.18, 3, 0.04), chassisMat);
      col.position.set(lx, -FH / 2 - 0.56, -0.05);
      col.castShadow = true;
      group.add(col);
      const foot = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.08, 1.55, 3, 0.03), trimMat);
      foot.position.set(lx, -FH / 2 - 1.15, 0.08);
      foot.castShadow = true;
      foot.receiveShadow = true;
      group.add(foot);
    });
  }

  return { group, screenMat };
}

/* ================================================================
   SCULPTED 3D SMART LOCK (35+ precision-machined hardware parts)
   ================================================================ */
export function drawLockKeypadTexture(ctx, W, H, state, modelId) {
  ctx.fillStyle = "#060b12";
  ctx.fillRect(0, 0, W, H);

  // Subtle curved obsidian glass reflection
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "rgba(255,255,255,0.09)");
  g.addColorStop(0.32, "rgba(255,255,255,0.015)");
  g.addColorStop(0.75, "rgba(2,114,198,0.04)");
  g.addColorStop(1, "rgba(248,222,126,0.07)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Top status OLED bar
  if (modelId === "sl-bell") {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "700 18px Roboto,Arial,sans-serif";
    ctx.fillText("HD INTERCOM CAM", W / 2, 178);
  } else {
    ctx.font = "800 24px Roboto,Arial,sans-serif";
    ctx.fillStyle =
      state === "unlocked"
        ? "#34d399"
        : state === "error"
        ? "#ef4444"
        : state === "scanning"
        ? "#f8de7e"
        : "#7cc4ff";
    ctx.fillText(
      state === "unlocked"
        ? "ACCESS GRANTED"
        : state === "error"
        ? "INVALID PIN"
        : state === "scanning"
        ? "SCANNING..."
        : "READY · LOCKED",
      W / 2,
      115
    );
  }

  // Subtle keypad digits
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  ctx.font = "600 46px Roboto,Arial,sans-serif";
  keys.forEach((k, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 96 + col * 108;
    const y = 248 + row * 82;
    ctx.fillStyle =
      state === "unlocked"
        ? "rgba(52,211,153,0.95)"
        : state === "error"
        ? "rgba(239,68,68,0.95)"
        : "rgba(235,244,255,0.92)";
    ctx.fillText(k, x, y);
  });

  // RFID / NFC card badge
  ctx.strokeStyle = "rgba(227,195,104,0.75)";
  ctx.lineWidth = 3;
  ctx.strokeRect(W / 2 - 42, 608, 84, 52);
  ctx.beginPath();
  ctx.arc(W / 2 - 8, 634, 8, -0.8, 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2 - 8, 634, 16, -0.8, 0.8);
  ctx.stroke();
  ctx.fillStyle = "rgba(227,195,104,0.88)";
  ctx.font = "700 17px Roboto,Arial,sans-serif";
  ctx.fillText("CARD / NFC", W / 2, 686);

  // Crisp subtle ARAANTO wordmark
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "900 32px Roboto,Arial,sans-serif";
  ctx.fillText("ARAANTO", W / 2, H - 72);
}

export function buildSculptedSmartLock({ initialState = "idle", modelId = "sl-bio" } = {}) {
  const group = new THREE.Group();
  const darkMetal = createBrushedMetalTextures("#151f2e", 1, 2);
  const goldMetal = createBrushedMetalTextures("#dfc066", 1, 2);
  const steelTex = createBrushedMetalTextures("#c3cdd9", 1, 3);
  const fpTex = createFingerprintTexture();

  const bodyMat = new THREE.MeshStandardMaterial({
    map: darkMetal.map,
    bumpMap: darkMetal.bumpMap,
    bumpScale: 0.014,
    roughnessMap: darkMetal.roughnessMap,
    metalness: 0.88,
    roughness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    map: goldMetal.map,
    bumpMap: goldMetal.bumpMap,
    bumpScale: 0.006,
    metalness: 0.94,
    roughness: 0.2,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    map: steelTex.map,
    bumpMap: steelTex.bumpMap,
    bumpScale: 0.01,
    metalness: 0.95,
    roughness: 0.2,
  });

  const LW = 1.56, LH = 4.5, LD = 0.44;

  // Monolithic chamfered outer shell
  const bodyGeo = new THREE.ExtrudeGeometry(rrShape(LW, LH, 0.28), {
    depth: LD,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.065,
    bevelSegments: 6,
    curveSegments: 18,
  });
  bodyGeo.translate(0, 0, -LD / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Satin champagne-gold perimeter collar (luxury Cartier/jewelry contrast!)
  const collarGeo = new THREE.ExtrudeGeometry(rrShape(LW + 0.065, LH + 0.065, 0.3), {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 4,
    curveSegments: 18,
  });
  collarGeo.translate(0, 0, 0.14);
  group.add(new THREE.Mesh(collarGeo, goldMat));

  // Front curved 2.5D black glass fascia with keypad texture
  const KW = 408, KH = 1040;
  const kc = makeCanvas(KW, KH);
  const kctx = kc.getContext("2d");
  drawLockKeypadTexture(kctx, KW, KH, initialState, modelId);
  const kTex = new THREE.CanvasTexture(kc);
  kTex.anisotropy = 8;

  const frontScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 3.88),
    new THREE.MeshBasicMaterial({ map: kTex })
  );
  frontScreen.position.set(0, 0.04, 0.287);
  group.add(frontScreen);

  const glassOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 4.18),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.09,
      roughness: 0.04,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      depthWrite: false,
    })
  );
  glassOverlay.position.set(0, 0.04, 0.293);
  group.add(glassOverlay);

  // Top HD Peephole / Video Bell Camera Module
  const camBezel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 16, 36), goldMat);
  camBezel.position.set(0, 1.56, 0.295);
  group.add(camBezel);
  const camLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 24, 18),
    new THREE.MeshPhysicalMaterial({
      color: 0x05152a,
      metalness: 0.3,
      roughness: 0.03,
      clearcoat: 1.0,
      reflectivity: 1.0,
    })
  );
  camLens.scale.set(1, 1, 0.45);
  camLens.position.set(0, 1.56, 0.27);
  group.add(camLens);

  // Ergonomic Lever Handle + Semiconductor Biometric Fingerprint Sensor
  const handlePivot = new THREE.Group();
  handlePivot.position.set(0.32, -0.62, 0.3);

  const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.16, 32), goldMat);
  rosette.rotation.x = Math.PI / 2;
  handlePivot.add(rosette);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.26, 28), bodyMat);
  stem.rotation.x = Math.PI / 2;
  stem.position.z = 0.08;
  handlePivot.add(stem);

  const leverBar = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.21, 0.18, 5, 0.07), bodyMat);
  leverBar.position.set(-0.52, 0, 0.22);
  leverBar.castShadow = true;
  handlePivot.add(leverBar);

  const leverGoldCap = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.215, 0.185, 4, 0.06), goldMat);
  leverGoldCap.position.set(-1.08, 0, 0.22);
  handlePivot.add(leverGoldCap);

  // Biometric fingerprint pad seamlessly mounted on handle collar
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x0272c6 });
  const fpRing = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.022, 16, 40), ringMat);
  fpRing.position.set(0, 0, 0.335);
  handlePivot.add(fpRing);

  const fpDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.2, 32),
    new THREE.MeshBasicMaterial({ map: fpTex })
  );
  fpDisc.position.set(0, 0, 0.328);
  handlePivot.add(fpDisc);

  group.add(handlePivot);

  // Bottom Emergency Cylinder + USB-C port
  const keyCover = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 28), goldMat);
  keyCover.rotation.x = Math.PI / 2;
  keyCover.position.set(-0.22, -1.96, 0.275);
  group.add(keyCover);
  const keySlot = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.12, 0.02), new THREE.MeshBasicMaterial({ color: 0x05080d }));
  keySlot.position.set(-0.22, -1.96, 0.305);
  group.add(keySlot);

  const usbPort = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.075, 0.03, 2, 0.02), steelMat);
  usbPort.position.set(0.26, -1.96, 0.285);
  group.add(usbPort);

  // Side/Rear Heavy-Duty 304 Stainless Steel Mortise Lock Case
  const mortiseBox = new THREE.Mesh(new RoundedBoxGeometry(0.26, 3.15, 0.96, 3, 0.03), bodyMat);
  mortiseBox.position.set(0, -0.1, -0.78);
  mortiseBox.castShadow = true;
  group.add(mortiseBox);

  const faceplate = new THREE.Mesh(new RoundedBoxGeometry(0.32, 3.55, 0.08, 3, 0.02), steelMat);
  faceplate.position.set(0, -0.1, -1.26);
  group.add(faceplate);

  // 6 Countersunk Stainless Steel Screws on mortise faceplate
  [-1.58, -1.2, 1.0, 1.38].forEach((sy) => {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 16), goldMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(0, sy, -1.3);
    group.add(screw);
  });

  // 3 Animated Steel Deadbolts + 1 Angled Spring Latch Bolt protruding out of the -Z faceplate
  const boltsGroup = new THREE.Group();
  [-0.85, -0.35, 0.15].forEach((by) => {
    const bolt = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.22, 0.56, 3, 0.04), steelMat);
    bolt.position.set(0, by, -1.5);
    bolt.castShadow = true;
    boltsGroup.add(bolt);
  });
  const latch = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.26, 0.5, 3, 0.05), goldMat);
  latch.position.set(0, 0.72, -1.48);
  boltsGroup.add(latch);
  group.add(boltsGroup);

  // Interior Privacy Escutcheon & Thumb-Turn Knob
  const backShell = new THREE.Mesh(new RoundedBoxGeometry(1.42, 3.92, 0.16, 4, 0.06), bodyMat);
  backShell.position.set(0, 0, -0.26);
  backShell.castShadow = true;
  group.add(backShell);

  const thumbTurn = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.56, 0.14, 4, 0.05), goldMat);
  thumbTurn.position.set(0, -1.18, -0.4);
  group.add(thumbTurn);

  return {
    group,
    handlePivot,
    boltsGroup,
    fpRing,
    ringMat,
    redrawKeypad: (st, mId) => {
      drawLockKeypadTexture(kctx, KW, KH, st, mId);
      kTex.needsUpdate = true;
    },
  };
}
