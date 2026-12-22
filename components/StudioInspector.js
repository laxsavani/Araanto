"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { addToCart } from "../lib/cart";
import SmartLockStudio from "./SmartLockStudio";
import {
  buildSculptedBoard,
  createContactShadowTexture,
  createRichEnvironment,
} from "../lib/pbr3d";

const LOCK_MODELS = [
  { id: "sl-bio", label: "Biometric Pro", price: 14999, compare: 18999, image: "/solutions/sol-6.jpg" },
  { id: "sl-bell", label: "Video Bell Lock", price: 11499, compare: 14500, image: "/solutions/sol-4.jpg" },
];

const LOCK_HOTSPOTS = [
  {
    id: 0,
    num: "01",
    label: "Biometric Fingerprint",
    desc: "0.3-second semiconductor fingerprint sensor with anti-spoof detection and glowing multi-state ring.",
    ry: -0.25,
    rx: 0.04,
    z: 8.2,
  },
  {
    id: 1,
    num: "02",
    label: "Touch PIN & RFID Keypad",
    desc: "Tempered glass anti-peep keypad supporting 4–8 digit passcodes, RFID/NFC cards, and emergency key.",
    ry: 0.34,
    rx: 0.06,
    z: 8.5,
  },
  {
    id: 2,
    num: "03",
    label: "Auto-Lock Steel Bolt",
    desc: "Heavy-duty stainless steel 3-bolt mortise lock that automatically retracts on unlock and secures on close.",
    ry: Math.PI - 0.55,
    rx: 0.05,
    z: 9.0,
  },
];

const SIZES = [
  { id: "ip-65", label: '65"', price: 89999, compare: 109999, sku: "ARA-TP65-4K" },
  { id: "ip-75", label: '75"', price: 124999, compare: 149999, sku: "ARA-TP75-4K" },
  { id: "ip-86", label: '86"', price: 169999, compare: 199999, sku: "ARA-TP86-4K" },
];

const HOTSPOTS = [
  {
    id: 0,
    num: "01",
    label: "4K Anti-Glare Glass",
    desc: "Toughened 4mm anti-glare glass with 20-point IR touch and palm-erase — crystal clear even in sunlit classrooms.",
    ry: -0.22,
    rx: 0.04,
    z: 9.2,
  },
  {
    id: 1,
    num: "02",
    label: "Android 15 AI & Ports",
    desc: "8GB RAM, 128GB storage, front USB-C/HDMI ports, dual 15W speakers, and built-in Ask AI & Circle-to-Search tools.",
    ry: 0.36,
    rx: 0.08,
    z: 8.6,
  },
  {
    id: 2,
    num: "03",
    label: "Metallic Body & VESA",
    desc: "Precision-machined aluminum frame with rear cooling vents, VESA wall-mount bracket, and 3-year warranty.",
    ry: Math.PI - 0.38,
    rx: 0.06,
    z: 9.6,
  },
];

const SCREEN_MODES = [
  { id: "ai", label: "AI Board" },
  { id: "whiteboard", label: "Whiteboard" },
  { id: "analytics", label: "Analytics" },
];

function drawStudioScreen(ctx, mode, W, H) {
  const rr = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  const FONT = "'Roboto','Segoe UI',Arial,sans-serif";

  if (mode === "whiteboard") {
    ctx.fillStyle = "#fbfaf6";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#d9e2ee";
    for (let x = 32; x < W; x += 40) {
      for (let y = 32; y < H; y += 40) ctx.fillRect(x, y, 2.5, 2.5);
    }
    // Floating left toolbar
    rr(28, 170, 68, 360, 34);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#d6dfec";
    ctx.lineWidth = 2;
    ctx.stroke();
    ["#144272", "#e41c24", "#0272c6", "#f8de7e"].forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(62, 224 + i * 74, 16, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    ctx.textAlign = "left";
    ctx.fillStyle = "#144272";
    ctx.font = `900 72px ${FONT}`;
    ctx.fillText("Araanto Live Whiteboard", 140, 170);
    ctx.fillStyle = "#e41c24";
    ctx.fillRect(140, 192, 420, 6);
    ctx.fillStyle = "#144272";
    ctx.font = `700 46px ${FONT}`;
    ctx.fillText("20-Point Multi-Touch  ·  Zero Lag Ink", 140, 290);
    // Geometry sketch
    ctx.strokeStyle = "#0272c6";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(180, 560);
    ctx.lineTo(420, 380);
    ctx.lineTo(540, 560);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "rgba(248,222,126,0.35)";
    ctx.fill();
    // Circle fraction diagram
    ctx.save();
    ctx.translate(920, 460);
    const cols = ["#144272", "#0272c6", "#f8de7e", "#e41c24"];
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 130, -Math.PI / 2 + (i * Math.PI) / 2, -Math.PI / 2 + ((i + 1) * Math.PI) / 2);
      ctx.closePath();
      ctx.fillStyle = cols[i];
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (mode === "analytics") {
    ctx.fillStyle = "#f4f7fb";
    ctx.fillRect(0, 0, W, H);
    rr(24, 24, 224, 672, 22);
    ctx.fillStyle = "#144272";
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = `900 28px ${FONT}`;
    ctx.fillText("ARAANTO", 52, 82);
    ctx.fillStyle = "#f8de7e";
    ctx.font = `700 13px ${FONT}`;
    ctx.fillText("SMART CAMPUS OS", 52, 106);
    ["Overview", "Live Class", "Analytics", "Devices", "Security"].forEach((m, i) => {
      const y = 160 + i * 60;
      if (i === 2) {
        rr(40, y - 30, 192, 46, 12);
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.fill();
      }
      ctx.fillStyle = i === 2 ? "#fff" : "rgba(255,255,255,0.72)";
      ctx.font = `600 20px ${FONT}`;
      ctx.fillText(m, 58, y);
    });
    [
      ["425+", "Cities Delivered", "#144272"],
      ["4.5L+", "Happy Clients", "#0272c6"],
      ["98%", "Engagement", "#e41c24"],
    ].forEach((k, i) => {
      const x = 276 + i * 328;
      rr(x, 24, 304, 138, 20);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.strokeStyle = "#e1e8f2";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#4f5d6e";
      ctx.font = `600 19px ${FONT}`;
      ctx.fillText(k[1], x + 24, 62);
      ctx.fillStyle = k[2];
      ctx.font = `900 48px ${FONT}`;
      ctx.fillText(k[0], x + 24, 124);
    });
    rr(276, 186, 960, 510, 24);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.strokeStyle = "#e1e8f2";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#144272";
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText("Classroom Adoption & Participation", 312, 240);
    [0.42, 0.58, 0.52, 0.78, 0.66, 0.92, 0.84, 0.96].forEach((b, i) => {
      const bx = 340 + i * 108;
      const bh = 320 * b;
      rr(bx, 626 - bh, 56, bh, 14);
      ctx.fillStyle = i === 7 ? "#e41c24" : i % 2 === 0 ? "#144272" : "#0272c6";
      ctx.fill();
    });
    return;
  }

  // Default: AI Digital Board hero
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#061326");
  g.addColorStop(0.5, "#0d2a4d");
  g.addColorStop(1, "#040d1a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#0272c6";
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.bezierCurveTo(360, 60, 720, 340, W, 120);
  ctx.lineTo(W, 420);
  ctx.bezierCurveTo(780, 540, 340, 260, 0, 460);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = "#144272";
  ctx.beginPath();
  ctx.moveTo(0, 480);
  ctx.bezierCurveTo(420, 320, 860, 620, W, 360);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const timeStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.textAlign = "right";
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText(`${timeStr} IST`, W - 36, 46);

  ctx.textAlign = "center";
  ctx.fillStyle = "#f8de7e";
  ctx.font = `800 24px ${FONT}`;
  ctx.fillText("#ONE OF THE BEST", 640, 102);

  rr(218, 130, 88, 72, 14);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = `800 38px ${FONT}`;
  ctx.fillText("AI", 262, 180);
  ctx.textAlign = "left";
  ctx.font = `900 76px ${FONT}`;
  ctx.fillText("DIGITAL BOARD", 328, 192);
  ctx.textAlign = "center";
  ctx.font = `700 26px ${FONT}`;
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.fillText("I N   I N D I A", 640, 246);

  [
    ["AI Based", "Features"],
    ["Hand Writing", "Recognition"],
    ["Android 15", "Latest Version"],
    ["3 Year", "Warranty"],
    ["8GB / 128GB", "RAM & Storage"],
    ["Metallic", "Body"],
  ].forEach((sp, i) => {
    const x = 145 + i * 198;
    ctx.fillStyle = "#fff";
    ctx.font = `800 23px ${FONT}`;
    ctx.fillText(sp[0], x, 330);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = `500 17px ${FONT}`;
    ctx.fillText(sp[1], x, 358);
    if (i < 5) {
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(x + 98, 306, 1.5, 58);
    }
  });

  rr(72, 428, 548, 174, 18);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#f8de7e";
  ctx.font = `800 18px ${FONT}`;
  ctx.fillText("SPECIAL AI", 100, 502);
  ctx.fillStyle = "#fff";
  ctx.fillText("FEATURES", 100, 528);
  [
    ["Circle & Go", "#0272c6", "◎"],
    ["Calc Pro", "#144272", "±"],
    ["Ask AI", "#e41c24", "✦"],
  ].forEach((f, i) => {
    const fx = 264 + i * 116;
    rr(fx, 460, 82, 82, 16);
    ctx.fillStyle = f[1];
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = `700 32px ${FONT}`;
    ctx.fillText(f[2], fx + 41, 512);
    ctx.font = `500 13px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.84)";
    ctx.fillText(f[0], fx + 41, 566);
  });

  rr(652, 428, 556, 174, 18);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();
  [
    ["Folder", "#f8de7e", "F"],
    ["Notes", "#0272c6", "N"],
    ["Browser", "#144272", "B"],
    ["Share", "#e41c24", "S"],
    ["Crop", "#0ea5e9", "C"],
  ].forEach((a, i) => {
    const ax = 688 + i * 102;
    rr(ax, 460, 74, 74, 16);
    ctx.fillStyle = a[1];
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = a[1] === "#f8de7e" ? "#144272" : "#fff";
    ctx.font = `900 32px ${FONT}`;
    ctx.fillText(a[2], ax + 37, 508);
    ctx.font = `500 14px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.fillText(a[0], ax + 37, 562);
  });
}

export default function StudioInspector() {
  const [open, setOpen] = useState(false);
  const [chapter, setChapter] = useState("board"); // board | lock
  const [screenMode, setScreenMode] = useState("ai");
  const [hotspot, setHotspot] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [lockHotspot, setLockHotspot] = useState(0);
  const [lockModelIdx, setLockModelIdx] = useState(0);
  const [lockState, setLockState] = useState("idle"); // idle | scanning | unlocked | error
  const [pinInput, setPinInput] = useState("");
  const [addedMsg, setAddedMsg] = useState("");
  const hostRef = useRef(null);
  const targetRef = useRef({ ry: -0.22, rx: 0.04, z: 9.2 });
  const lockTargetRef = useRef({ ry: -0.25, rx: 0.04, z: 8.2 });
  const modeRef = useRef("ai");
  const redrawRef = useRef(null);
  const lockTimerRef = useRef(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onOpenLock = () => { setChapter("lock"); setOpen(true); };
    window.addEventListener("open-3d-studio", onOpen);
    window.addEventListener("open-3d-lock", onOpenLock);
    return () => {
      window.removeEventListener("open-3d-studio", onOpen);
      window.removeEventListener("open-3d-lock", onOpenLock);
      clearTimeout(lockTimerRef.current);
    };
  }, []);

  useEffect(() => {
    modeRef.current = screenMode;
    if (redrawRef.current) redrawRef.current();
  }, [screenMode]);

  useEffect(() => {
    if (!open || chapter !== "board") return;
    document.body.style.overflow = "hidden";
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = createRichEnvironment(renderer, "studio");
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.15, 9.2);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc7d7e9, 0.92));
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(5, 7, 9);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x0272c6, 0.62);
    rim.position.set(-7, 3, -6);
    scene.add(rim);
    const warm = new THREE.DirectionalLight(0xf8de7e, 0.44);
    warm.position.set(6, -2, -5);
    scene.add(warm);

    // Live 4K canvas screen texture
    const SW = 1280, SH = 720;
    const sc = document.createElement("canvas");
    sc.width = SW;
    sc.height = SH;
    const ctx = sc.getContext("2d");
    drawStudioScreen(ctx, modeRef.current, SW, SH);
    const tex = new THREE.CanvasTexture(sc);
    tex.anisotropy = 8;

    const { group: board } = buildSculptedBoard({ screenTexture: tex, withStand: false });
    scene.add(board);

    redrawRef.current = () => {
      drawStudioScreen(ctx, modeRef.current, SW, SH);
      tex.needsUpdate = true;
    };

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.8, 1.9),
      new THREE.MeshBasicMaterial({ map: createContactShadowTexture(0.32, "18,38,66"), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -2.55, 0);
    scene.add(shadow);

    // Drag to rotate
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRef.current.ry += dx * 0.008;
      targetRef.current.rx = Math.max(-0.45, Math.min(0.45, targetRef.current.rx + dy * 0.005));
    };
    const onUp = () => {
      dragging = false;
    };
    const onWheel = (e) => {
      targetRef.current.z = Math.max(6.8, Math.min(12.5, targetRef.current.z + e.deltaY * 0.003));
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: true });

    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let curRy = targetRef.current.ry;
    let curRx = targetRef.current.rx;
    let curZ = targetRef.current.z;
    const t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      curRy += (targetRef.current.ry - curRy) * 0.09;
      curRx += (targetRef.current.rx - curRx) * 0.09;
      curZ += (targetRef.current.z - curZ) * 0.09;
      board.rotation.y = curRy;
      board.rotation.x = curRx;
      board.position.y = Math.sin(t * 1.1) * 0.04;
      camera.position.z = curZ;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      document.body.style.overflow = "";
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("wheel", onWheel);
      redrawRef.current = null;
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          [].concat(o.material).forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [open, chapter]);

  const activeHotspot = HOTSPOTS[hotspot];
  const activeSize = SIZES[sizeIdx];
  const activeLockHotspot = LOCK_HOTSPOTS[lockHotspot];
  const activeLockModel = LOCK_MODELS[lockModelIdx];

  function selectHotspot(i) {
    setHotspot(i);
    const h = HOTSPOTS[i];
    targetRef.current = { ry: h.ry, rx: h.rx, z: h.z };
  }

  function selectLockHotspot(i) {
    setLockHotspot(i);
    const h = LOCK_HOTSPOTS[i];
    lockTargetRef.current = { ry: h.ry, rx: h.rx, z: h.z };
  }

  function triggerUnlock() {
    clearTimeout(lockTimerRef.current);
    setLockState("unlocked");
    lockTimerRef.current = setTimeout(() => setLockState("idle"), 3200);
  }

  function handleFingerprintScan() {
    clearTimeout(lockTimerRef.current);
    setLockState("scanning");
    lockTimerRef.current = setTimeout(() => triggerUnlock(), 850);
  }

  function handlePinUnlock(e) {
    e.preventDefault();
    clearTimeout(lockTimerRef.current);
    if (pinInput.trim() === "1234") {
      setPinInput("");
      triggerUnlock();
    } else {
      setLockState("error");
      lockTimerRef.current = setTimeout(() => setLockState("idle"), 1600);
    }
  }

  function handleAdd() {
    if (chapter === "lock") {
      addToCart(
        {
          _id: activeLockModel.id,
          slug: activeLockModel.id,
          title: `Araanto ${activeLockModel.label}`,
          category: "Smart Lock",
          price: activeLockModel.price,
          images: [activeLockModel.image],
        },
        1
      );
      setAddedMsg(`Added ${activeLockModel.label} to cart`);
      setTimeout(() => setAddedMsg(""), 2200);
      return;
    }
    addToCart(
      {
        _id: activeSize.id,
        slug: activeSize.id,
        title: `Araanto AI Digital Board ${activeSize.label} 4K`,
        category: "Interactive Panel",
        price: activeSize.price,
        images: ["/solutions/sol-1.jpg"],
      },
      1
    );
    setAddedMsg(`Added ${activeSize.label} Board to cart`);
    setTimeout(() => setAddedMsg(""), 2200);
  }

  return (
    <>
      <button
        type="button"
        className="studio-fab"
        onClick={() => setOpen(true)}
        aria-label="Open 3D Studio"
      >
        <i aria-hidden="true">✦</i>
        <span>3D Studio</span>
      </button>

      {open && (
        <div className="studio-overlay" role="dialog" aria-modal="true" aria-label="Araanto 3D Studio">
          <div className="studio-top">
            <div className="studio-brand">
              <img src="/araanto-logo.png" alt="Araanto" height="32" />
              <div className="studio-chapters" role="tablist" aria-label="Chapters">
                <button
                  type="button"
                  role="tab"
                  aria-selected={chapter === "board"}
                  className={chapter === "board" ? "on" : ""}
                  onClick={() => setChapter("board")}
                >
                  01 · AI Board
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={chapter === "lock"}
                  className={chapter === "lock" ? "on" : ""}
                  onClick={() => setChapter("lock")}
                >
                  02 · Smart Lock
                </button>
              </div>
            </div>

            {chapter === "board" ? (
              <div className="studio-modes" role="tablist" aria-label="Screen mode">
                {SCREEN_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={screenMode === m.id}
                    className={screenMode === m.id ? "on" : ""}
                    onClick={() => setScreenMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="studio-lock-demo">
                <button type="button" className="lock-scan-btn" onClick={handleFingerprintScan}>
                  {lockState === "scanning" ? "Scanning..." : lockState === "unlocked" ? "Unlocked ✓" : "Scan Fingerprint"}
                </button>
                <form className="lock-pin-form" onSubmit={handlePinUnlock}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="PIN: 1234"
                    aria-label="Enter 4-digit demo PIN"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                  />
                  <button type="submit">Unlock</button>
                </form>
              </div>
            )}

            <button type="button" className="studio-close" onClick={() => setOpen(false)}>
              CLOSE <span>×</span>
            </button>
          </div>

          {chapter === "board" ? (
            <div className="studio-canvas" ref={hostRef}>
              <div className="studio-drag">DRAG TO ROTATE 360°</div>
            </div>
          ) : (
            <SmartLockStudio
              lockState={lockState}
              modelId={activeLockModel.id}
              targetRef={lockTargetRef}
            />
          )}

          {chapter === "board" ? (
            <div className="studio-bottom">
              <div className="studio-hotspots">
                <div className="studio-hs-pills">
                  {HOTSPOTS.map((h, i) => (
                    <button
                      key={h.id}
                      type="button"
                      className={hotspot === i ? "on" : ""}
                      onClick={() => selectHotspot(i)}
                    >
                      <b>{h.num}</b> {h.label}
                    </button>
                  ))}
                </div>
                <p className="studio-hs-desc">{activeHotspot.desc}</p>
              </div>

              <div className="studio-buy">
                <div className="studio-sizes">
                  {SIZES.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      className={sizeIdx === i ? "on" : ""}
                      onClick={() => setSizeIdx(i)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="studio-price">
                  <b>₹{activeSize.price.toLocaleString("en-IN")}</b>
                  <s>₹{activeSize.compare.toLocaleString("en-IN")}</s>
                </div>
                <button type="button" className="pill studio-cart-btn" onClick={handleAdd}>
                  {addedMsg || "Add to Cart"}
                </button>
              </div>
            </div>
          ) : (
            <div className="studio-bottom">
              <div className="studio-hotspots">
                <div className="studio-hs-pills">
                  {LOCK_HOTSPOTS.map((h, i) => (
                    <button
                      key={h.id}
                      type="button"
                      className={lockHotspot === i ? "on" : ""}
                      onClick={() => selectLockHotspot(i)}
                    >
                      <b>{h.num}</b> {h.label}
                    </button>
                  ))}
                </div>
                <p className="studio-hs-desc">{activeLockHotspot.desc}</p>
              </div>

              <div className="studio-buy">
                <div className="studio-sizes">
                  {LOCK_MODELS.map((m, i) => (
                    <button
                      key={m.id}
                      type="button"
                      className={lockModelIdx === i ? "on" : ""}
                      onClick={() => setLockModelIdx(i)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="studio-price">
                  <b>₹{activeLockModel.price.toLocaleString("en-IN")}</b>
                  <s>₹{activeLockModel.compare.toLocaleString("en-IN")}</s>
                </div>
                <button type="button" className="pill studio-cart-btn" onClick={handleAdd}>
                  {addedMsg || "Add to Cart"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
