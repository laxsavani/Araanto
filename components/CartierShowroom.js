"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import StudioInspector from "./StudioInspector";
import FullscreenMenu from "./FullscreenMenu";
import InteractiveBuyStage from "./InteractiveBuyStage";
import { addToCart, getCart } from "../lib/cart";
import {
  buildSculptedBoard,
  buildSculptedSmartLock,
  createContactShadowTexture,
  createPlasterTextures,
  createRichEnvironment,
  createStoneFloorTextures,
} from "../lib/pbr3d";

const BOARD_SIZES = [
  { id: "ip-65", label: '65"', sub: "4K · Classroom", price: 89999, compare: 109999 },
  { id: "ip-75", label: '75"', sub: "4K · Hall", price: 124999, compare: 149999 },
  { id: "ip-86", label: '86"', sub: "4K · Auditorium", price: 169999, compare: 199999 },
];

const LOCK_MODELS = [
  { id: "sl-bio", label: "Biometric Pro", sub: "Fingerprint · PIN", price: 14999, compare: 18999 },
  { id: "sl-bell", label: "Video Bell Lock", sub: "HD Cam · Intercom", price: 11499, compare: 14500 },
];

const SHOWROOM_FAQS = [
  { q: "What sizes are available for Araanto AI Digital Boards?", a: 'We offer 65", 75", and 86" 4K UHD anti-glare interactive panels with Android 15, 8GB RAM, 128GB storage, and a precision-machined metallic body.' },
  { q: "How does the Araanto Smart Lock work?", a: "It unlocks in 0.3 seconds via semiconductor fingerprint, anti-peep touch PIN, RFID/NFC card, or mechanical emergency key — secured by a 3-bolt stainless steel mortise." },
  { q: "Do you provide installation & training across India?", a: "Yes — we deliver and install across 425+ cities with hands-on staff training and 3-year warranty support." },
  { q: "Can schools & offices request a live demo before buying?", a: "Yes! Rotate both 3D products right here on this page, test the Smart Lock fingerprint/PIN demo live, or email sales@araanto.com for an on-site visit." },
];

/* Real extruded plaster wall with semicircular arch hole punched out */
function createArchWallGeometry(wallW, wallH, archW, archH, depth) {
  const s = new THREE.Shape();
  s.moveTo(-wallW / 2, 0);
  s.lineTo(wallW / 2, 0);
  s.lineTo(wallW / 2, wallH);
  s.lineTo(-wallW / 2, wallH);
  s.closePath();

  const r = archW / 2;
  const springY = archH - r;
  const hole = new THREE.Path();
  hole.moveTo(-r, 0);
  hole.lineTo(r, 0);
  hole.lineTo(r, springY);
  hole.absarc(0, springY, r, 0, Math.PI, false);
  hole.closePath();
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 40,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function makeGalleryBoardTexture() {
  const W = 1280, H = 720;
  const sc = document.createElement("canvas");
  sc.width = W; sc.height = H;
  const c = sc.getContext("2d");
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#051122");
  g.addColorStop(0.55, "#0d2a4d");
  g.addColorStop(1, "#040c18");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.save();
  c.globalAlpha = 0.22;
  c.fillStyle = "#0272c6";
  c.beginPath();
  c.moveTo(0, 180);
  c.bezierCurveTo(360, 40, 760, 340, W, 110);
  c.lineTo(W, 440);
  c.bezierCurveTo(780, 560, 320, 260, 0, 460);
  c.closePath();
  c.fill();
  c.restore();

  c.textAlign = "center";
  c.fillStyle = "#f8de7e";
  c.font = "800 24px Roboto,Arial,sans-serif";
  c.fillText("ARAANTO  ·  CHAPTER 01", W / 2, 165);
  c.fillStyle = "#ffffff";
  c.font = "900 88px Roboto,Arial,sans-serif";
  c.fillText("AI DIGITAL BOARD", W / 2, 285);
  c.font = "500 28px Roboto,Arial,sans-serif";
  c.fillStyle = "rgba(255,255,255,0.78)";
  c.fillText("4K Anti-Glare  ·  Android 15  ·  8GB / 128GB  ·  Metallic Body", W / 2, 358);
  c.strokeStyle = "rgba(248,222,126,0.58)";
  c.lineWidth = 3;
  c.strokeRect(W / 2 - 220, 430, 440, 78);
  c.fillStyle = "#f8de7e";
  c.font = "700 25px Roboto,Arial,sans-serif";
  c.fillText("20-POINT MULTI-TOUCH", W / 2, 478);
  return new THREE.CanvasTexture(sc);
}

function makeGlassWingTexture(kicker, title, lines, accent) {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 640;
  const x = cv.getContext("2d");
  const g = x.createLinearGradient(0, 0, 512, 640);
  g.addColorStop(0, "rgba(18,52,92,0.82)");
  g.addColorStop(1, "rgba(6,16,32,0.88)");
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 640);
  x.strokeStyle = accent;
  x.lineWidth = 5;
  x.strokeRect(20, 20, 472, 600);
  x.fillStyle = accent;
  x.font = "700 20px Roboto,Arial,sans-serif";
  x.fillText(kicker, 50, 92);
  x.fillStyle = "#fff";
  x.font = "900 50px Roboto,Arial,sans-serif";
  x.fillText(title, 50, 210);
  x.fillStyle = "rgba(255,255,255,0.82)";
  x.font = "400 26px Roboto,Arial,sans-serif";
  lines.forEach((l, i) => x.fillText(l, 50, 285 + i * 44));
  return new THREE.CanvasTexture(cv);
}

export default function CartierShowroom() {
  const hostRef = useRef(null);
  const heroZoneRef = useRef(null);
  const [chapter, setChapter] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [buyMode, setBuyMode] = useState("board"); // board | lock
  const [sizeIdx, setSizeIdx] = useState(1);
  const [lockModelIdx, setLockModelIdx] = useState(0);
  const [lockState, setLockState] = useState("idle");
  const [pinInput, setPinInput] = useState("");
  const [addedMsg, setAddedMsg] = useState("");
  const [faqOpen, setFaqOpen] = useState(0);
  const [istTime, setIstTime] = useState("12:00");
  const [istDate, setIstDate] = useState("India Standard Time");
  const lockTimerRef = useRef(null);
  const pageRef = useRef(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const targets = root.querySelectorAll("[data-sr]");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-in");
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const syncCart = () => setCartCount(getCart().reduce((s, i) => s + i.quantity, 0));
    syncCart();
    window.addEventListener("araanto-cart", syncCart);
    return () => {
      window.removeEventListener("araanto-cart", syncCart);
      clearTimeout(lockTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setIstTime(new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }).format(now));
      setIstDate(new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(now));
    };
    updateClock();
    const id = setInterval(updateClock, 10000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf2f6fb);
    scene.fog = new THREE.FogExp2(0xf2f6fb, 0.02);
    scene.environment = createRichEnvironment(renderer, "gallery");

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 140);
    camera.position.set(0, 2.5, 22);

    // Subtle luxury bloom on emissive halos, backlit arches & fingerprint ring
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.24, 0.5, 0.85);
    composer.addPass(bloomPass);

    // Crisp Araanto Daylight + Blue/Gold Architectural Rim Lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8cce0, 0.96));
    const sun = new THREE.DirectionalLight(0xffffff, 1.38);
    sun.position.set(8, 13, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 65;
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 14;
    sun.shadow.camera.bottom = -4;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const cool = new THREE.DirectionalLight(0x0272c6, 0.65);
    cool.position.set(-10, 5, -6);
    scene.add(cool);

    const accentRed = new THREE.DirectionalLight(0xe41c24, 0.22);
    accentRed.position.set(11, 2, -10);
    scene.add(accentRed);

    const backGlow = new THREE.PointLight(0xeaf4ff, 1.65, 36);
    backGlow.position.set(0, 6.2, -16);
    scene.add(backGlow);

    // PBR Architectural Materials in Araanto Crisp Porcelain + Navy + Gold Palette
    const plaster = createPlasterTextures("#eef3f9", 2, 2);
    const plasterMat = new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.022,
      roughness: 0.9,
      metalness: 0.03,
    });
    const navyTrimMat = new THREE.MeshStandardMaterial({
      color: 0x144272,
      metalness: 0.62,
      roughness: 0.3,
    });
    const stone = createStoneFloorTextures();
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7fc,
      map: stone.map,
      roughnessMap: stone.roughnessMap,
      bumpMap: stone.bumpMap,
      bumpScale: 0.015,
      roughness: 0.44,
      metalness: 0.1,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf0cc62,
      metalness: 0.92,
      roughness: 0.18,
    });

    // Honed Travertine/Marble Floor & Vaulted Ceiling
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(56, 86), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -6);
    floor.receiveShadow = true;
    scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(56, 86), plasterMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 11.4, -6);
    scene.add(ceiling);

    // Side Gallery Walls with Real Navy Architectural Baseboard Plinths
    [-11.2, 11.2].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 11.6, 72), plasterMat);
      w.position.set(wx, 5.8, -6);
      w.receiveShadow = true;
      scene.add(w);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 72), navyTrimMat);
      base.position.set(wx, 0.18, -6);
      scene.add(base);
      const goldLine = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.05, 72), goldTrimMat);
      goldLine.position.set(wx, 0.38, -6);
      scene.add(goldLine);
    });

    // 3 REAL Extruded Porcelain Archway Portal Walls with Navy + Gold Trim
    const archWallGeo = createArchWallGeometry(22.6, 11.5, 11.2, 9.4, 0.85);
    [13.5, 3.0, -7.5].forEach((z, idx) => {
      const wall = new THREE.Mesh(archWallGeo, plasterMat);
      wall.position.set(0, 0, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      scene.add(wall);

      const glowArch = new THREE.Mesh(
        new THREE.TorusGeometry(5.68, 0.052, 14, 56, Math.PI),
        idx === 1 ? new THREE.MeshBasicMaterial({ color: 0xf8de7e }) : goldTrimMat
      );
      glowArch.position.set(0, 3.8, z + 0.45);
      scene.add(glowArch);

      const blueStrip = new THREE.Mesh(
        new THREE.TorusGeometry(5.84, 0.025, 12, 56, Math.PI),
        new THREE.MeshBasicMaterial({ color: idx === 2 ? 0x38bdf8 : 0x0272c6, transparent: true, opacity: 0.72 })
      );
      blueStrip.position.set(0, 3.8, z + 0.42);
      scene.add(blueStrip);
    });

    // Illuminated Triple Back Alcove Sanctuary
    const backWall = new THREE.Mesh(createArchWallGeometry(22.6, 11.5, 5.4, 8.2, 0.9), plasterMat);
    backWall.position.set(0, 0, -18.5);
    backWall.receiveShadow = true;
    scene.add(backWall);
    const sunlitBack = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff8eb })
    );
    sunlitBack.position.set(0, 4.8, -20.2);
    scene.add(sunlitBack);

    // Subtle Architectural Dust Motes drifting through sunlight
    const moteCount = 140;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 18;
      motePos[i * 3 + 1] = 0.8 + Math.random() * 8.5;
      motePos[i * 3 + 2] = -18 + Math.random() * 38;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0xffe8a8, size: 0.075, transparent: true, opacity: 0.55 })
    );
    scene.add(motes);

    // ---- CHAPTER 01: Real Sculpted AI Digital Board + Pedestal + Curved Glass Wings ----
    const boardStage = new THREE.Group();
    boardStage.position.set(0, 0, 5.8);
    scene.add(boardStage);

    const bPed = new THREE.Mesh(new RoundedBoxGeometry(6.8, 0.42, 2.2, 4, 0.08), plasterMat);
    bPed.position.set(0, 0.21, 0);
    bPed.receiveShadow = true;
    bPed.castShadow = true;
    boardStage.add(bPed);

    const bTex = makeGalleryBoardTexture();
    bTex.anisotropy = 8;
    const { group: sculptedBoard } = buildSculptedBoard({ screenTexture: bTex, withStand: false });
    sculptedBoard.scale.setScalar(0.84);
    sculptedBoard.position.set(0, 3.1, 0);
    boardStage.add(sculptedBoard);

    const bShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 1.8),
      new THREE.MeshBasicMaterial({ map: createContactShadowTexture(0.38, "28,22,16"), transparent: true, depthWrite: false })
    );
    bShadow.rotation.x = -Math.PI / 2;
    bShadow.position.set(0, 0.43, 0);
    boardStage.add(bShadow);

    // Floating curved frosted architectural glass spec wings
    const wingL = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 3.8, 2.25, 36, 1, true, -0.34, 0.68),
      new THREE.MeshBasicMaterial({
        map: makeGlassWingTexture("SPECIFICATION", "ANDROID 15", ["8GB RAM · 128GB", "Ask AI & Circle-Go", "3-Year Warranty"], "#f8de7e"),
        side: THREE.DoubleSide,
        transparent: true,
      })
    );
    wingL.position.set(-4.35, 3.2, 1.1);
    wingL.rotation.set(0, Math.PI * 0.44, 0.06);
    boardStage.add(wingL);

    const wingR = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 3.8, 2.25, 36, 1, true, -0.34, 0.68),
      new THREE.MeshBasicMaterial({
        map: makeGlassWingTexture("HARDWARE", "4K GLASS", ["Anti-Glare 4mm", "20-Point IR Touch", "Metallic Unibody"], "#38bdf8"),
        side: THREE.DoubleSide,
        transparent: true,
      })
    );
    wingR.position.set(4.35, 3.0, 1.1);
    wingR.rotation.set(0, -Math.PI * 0.44, -0.06);
    boardStage.add(wingR);

    // ---- CHAPTER 02: Real Sculpted Biometric Smart Lock on Pedestal ----
    const lockStage = new THREE.Group();
    lockStage.position.set(0, 0, -11.5);
    scene.add(lockStage);

    const lPed = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.72, 48), plasterMat);
    lPed.position.set(0, 0.36, 0);
    lPed.receiveShadow = true;
    lPed.castShadow = true;
    lockStage.add(lPed);

    const lRim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.025, 12, 64), goldTrimMat);
    lRim.rotation.x = Math.PI / 2;
    lRim.position.set(0, 0.72, 0);
    lockStage.add(lRim);

    const { group: sculptedLock, fpRing } = buildSculptedSmartLock({ initialState: "idle", modelId: "sl-bio" });
    sculptedLock.scale.setScalar(0.86);
    sculptedLock.position.set(0, 3.15, 0);
    lockStage.add(sculptedLock);

    const lockHalo = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.028, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xf8de7e, transparent: true, opacity: 0.75 })
    );
    lockHalo.position.set(0, 3.15, -1.1);
    lockStage.add(lockHalo);

    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0, curP = 0, mx = 0, my = 0;
    const onMove = (e) => { mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2; };
    window.addEventListener("pointermove", onMove);

    const t0 = performance.now();
    const bgGallery = new THREE.Color(0xf2f6fb);
    const bgPortal = new THREE.Color(0x061326);
    const bgBright = new THREE.Color(0xffffff);
    let smoothMx = 0, smoothMy = 0;

    const tick = (now) => {
      const t = (now - t0) / 1000;
      const heroH = heroZoneRef.current ? Math.max(1, heroZoneRef.current.offsetHeight - window.innerHeight) : 1;
      const targetP = Math.min(1, Math.max(0, window.scrollY / heroH));
      curP += (targetP - curP) * 0.068;
      smoothMx += (mx - smoothMx) * 0.05;
      smoothMy += (my - smoothMy) * 0.05;

      const ch = window.scrollY > heroH + window.innerHeight * 0.15 ? 4 : curP < 0.22 ? 0 : curP < 0.54 ? 1 : curP < 0.76 ? 2 : 3;
      setChapter((prev) => (prev === ch ? prev : ch));

      // Cinematic camera glide + gentle banking tilt
      const camZ = 22.0 - curP * 26.8;
      const camY = 2.55 + Math.sin(curP * Math.PI) * 0.8 + Math.sin(t * 0.5) * 0.06;
      camera.position.set(smoothMx * 0.65, camY - smoothMy * 0.22, camZ);
      camera.lookAt(smoothMx * 0.18, 2.95, camZ - 10);
      camera.rotation.z += -smoothMx * 0.018;

      if (curP < 0.44) {
        scene.background.copy(bgGallery);
        scene.fog.color.copy(bgGallery);
        scene.fog.density = 0.02;
      } else if (curP < 0.74) {
        const k = Math.min(1, (curP - 0.44) / 0.16);
        scene.background.copy(bgGallery).lerp(bgPortal, k);
        scene.fog.color.copy(scene.background);
        scene.fog.density = 0.028;
      } else {
        const k = Math.min(1, (curP - 0.74) / 0.18);
        scene.background.copy(bgPortal).lerp(bgBright, k);
        scene.fog.color.copy(scene.background);
        scene.fog.density = 0.013;
      }

      // Dynamic wing spread tied smoothly to Chapter 01 scroll focus
      const boardFocus = Math.max(0, Math.min(1, 1 - Math.abs(curP - 0.36) * 4.5));
      sculptedBoard.rotation.y = Math.sin(t * 0.5) * 0.12 + smoothMx * 0.09;
      sculptedBoard.rotation.x = Math.cos(t * 0.4) * 0.025 - smoothMy * 0.04;
      sculptedBoard.position.y = 3.1 + Math.sin(t * 0.95) * 0.075;
      wingL.position.x = -3.85 - boardFocus * 0.75;
      wingR.position.x = 3.85 + boardFocus * 0.75;
      wingL.position.y = 3.2 + Math.sin(t * 0.7) * 0.1;
      wingR.position.y = 3.0 + Math.cos(t * 0.7) * 0.1;
      wingL.rotation.y = Math.PI * 0.44 + Math.sin(t * 0.5) * 0.08;
      wingR.rotation.y = -Math.PI * 0.44 - Math.sin(t * 0.5) * 0.08;

      // Dynamic Smart Lock showcase rotation (front keypad -> gold bevel -> rear steel bolts)
      const lockFocus = Math.max(0, Math.min(1, (curP - 0.65) / 0.35));
      sculptedLock.rotation.y = lockFocus * Math.PI * 1.15 + Math.sin(t * 0.6) * 0.28 + smoothMx * 0.18;
      sculptedLock.position.y = 3.15 + Math.sin(t * 1.15) * 0.075;
      fpRing.scale.setScalar(1 + Math.sin(t * 3.8) * 0.07);
      lockHalo.rotation.z = t * 0.24;
      motes.rotation.y = t * 0.022;
      motes.position.y = Math.sin(t * 0.35) * 0.25;

      composer.render();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  const activeList = buyMode === "board" ? BOARD_SIZES : LOCK_MODELS;
  const activeIdx = buyMode === "board" ? sizeIdx : lockModelIdx;
  const activeProduct = activeList[activeIdx] || activeList[0];

  const handleAdd = () => {
    addToCart({
      _id: activeProduct.id,
      slug: activeProduct.id,
      title: buyMode === "board" ? `Araanto AI Digital Board ${activeProduct.label} 4K` : `Araanto ${activeProduct.label}`,
      category: buyMode === "board" ? "Interactive Panel" : "Smart Lock",
      price: activeProduct.price,
      images: [buyMode === "board" ? "/solutions/sol-1.jpg" : "/solutions/sol-6.jpg"],
    }, 1);
    setAddedMsg(`Added ${activeProduct.label} to Cart ✓`);
    setTimeout(() => setAddedMsg(""), 2200);
  };

  const triggerUnlock = () => {
    clearTimeout(lockTimerRef.current);
    setLockState("unlocked");
    lockTimerRef.current = setTimeout(() => setLockState("idle"), 3200);
  };

  const handleScan = () => {
    clearTimeout(lockTimerRef.current);
    setLockState("scanning");
    lockTimerRef.current = setTimeout(triggerUnlock, 800);
  };

  const handlePin = (e) => {
    e.preventDefault();
    clearTimeout(lockTimerRef.current);
    if (pinInput.trim() === "1234") {
      setPinInput("");
      triggerUnlock();
    } else {
      setLockState("error");
      lockTimerRef.current = setTimeout(() => setLockState("idle"), 1500);
    }
  };

  return (
    <div className="combo-page" ref={pageRef}>
      <div className="csr-canvas" ref={hostRef} aria-hidden="true" />

      <header className="csr-top">
        <button type="button" className="csr-link" onClick={() => setMenuOpen(true)}>MENU ≡</button>
        <a href="/" className="csr-logo"><img src="/araanto-logo.png" alt="Araanto" height="32" /></a>
        <a href="/cart" className="csr-link">CART ({cartCount})</a>
      </header>

      <FullscreenMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* PART 1: sound.mkv Extruded 3D Arched Showroom Gallery */}
      <div className="csr-scroll" ref={heroZoneRef}>
        <section className="csr-step">
          <div className={`csr-title${chapter === 0 ? " on" : ""}`}>
            <p>ARAANTO INTERNATIONAL</p>
            <h1>SMART SPACES</h1>
            <span>SCROLL TO ENTER</span>
          </div>
        </section>

        <section className="csr-step">
          <div className={`csr-title bottom${chapter === 1 ? " on" : ""}`}>
            <p>CHAPTER 01</p>
            <h2>AI Digital Board</h2>
            <button type="button" className="csr-btn" onClick={() => window.dispatchEvent(new Event("open-3d-studio"))}>
              INSPECT 360° STUDIO
            </button>
          </div>
        </section>

        <section className="csr-step">
          <div className={`csr-title dark${chapter === 2 ? " on" : ""}`}>
            <p>TRANSITION</p>
            <h2>DISCOVER MORE</h2>
            <span>Biometric Security Awaits</span>
          </div>
        </section>

        <section className="csr-step">
          <div className={`csr-title bottom dark-ink${chapter === 3 ? " on" : ""}`}>
            <p>CHAPTER 02</p>
            <h2>Smart Lock</h2>
            <button type="button" className="csr-btn" onClick={() => window.dispatchEvent(new Event("open-3d-lock"))}>
              TEST &amp; BUY IN 3D
            </button>
          </div>
        </section>
      </div>

      {/* PART 2: konk.mkv Live IST Digital Clock Band */}
      <section className="konk-clock">
        <div className="sr-reveal" data-sr>
          <p>Live Campus Time · Asia/Kolkata</p>
          <h2>{istTime}</h2>
          <span>{istDate}</span>
        </div>
      </section>

      {/* PART 3: skye.mkv Numbered Editorial Split */}
      <section className="skye-story">
        <div className="wrap skye-split">
          <div className="skye-copy sr-left" data-sr>
            <small>01</small>
            <h2>BUILT FOR MODERN INDIA</h2>
            <p>
              From classrooms in Surat and Ahmedabad to corporate boardrooms across 425+ cities — Araanto delivers AI Digital Boards, Biometric Smart Locks, Kiosks, and turnkey smart-campus ecosystems engineered for daily reliability.
            </p>
            <div className="skye-pills">
              <span>19+ Years</span>
              <span>4.5L+ Clients</span>
              <span>425+ Cities</span>
            </div>
          </div>
          <div className="skye-photo sr-right" data-sr>
            <img src="/showcase/aditya-birla.jpg" alt="Aditya Birla Group & Araanto International" />
          </div>
        </div>
      </section>

      {/* PART 4: konk.mkv Split LIVE 3D Object + Bordered Minimal Buy Box */}
      <section className="konk-buy-sec">
        <div className="wrap konk-buy-grid">
          <div className="konk-buy-3d sr-left" data-sr>
            <div className="buy-mode-tabs">
              <button type="button" className={buyMode === "board" ? "on" : ""} onClick={() => setBuyMode("board")}>
                01 · AI Board 3D
              </button>
              <button type="button" className={buyMode === "lock" ? "on" : ""} onClick={() => setBuyMode("lock")}>
                02 · Smart Lock 3D
              </button>
            </div>
            <InteractiveBuyStage
              mode={buyMode}
              lockState={lockState}
              modelId={LOCK_MODELS[lockModelIdx].id}
            />
          </div>

          <div className="konk-buy-box sr-right" data-sr>
            <div className="konk-tags">
              <span>{buyMode === "board" ? "★ Android 15 AI" : "★ 0.3s Biometric"}</span>
              <span>✦ {buyMode === "board" ? "3-Year Warranty" : "3-Bolt Steel"}</span>
            </div>
            <h3>{buyMode === "board" ? "Araanto TouchPanel Pro" : "Araanto Smart Lock"}</h3>
            <p>
              {buyMode === "board"
                ? "4K UHD anti-glare interactive flat panel with 20-point touch, machined brushed-aluminum frame, stereo speakers, and dual-pen tray."
                : "Monolithic anodized aluminum & champagne-gold smart lock with curved black glass keypad, fingerprint sensor, RFID, and steel mortise."}
            </p>

            <div className="konk-bundles">
              {activeList.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={activeIdx === i ? "on" : ""}
                  onClick={() => (buyMode === "board" ? setSizeIdx(i) : setLockModelIdx(i))}
                >
                  <b>{item.label}</b>
                  <span>{item.sub}</span>
                </button>
              ))}
            </div>

            {buyMode === "lock" && (
              <div className="buy-lock-test">
                <button type="button" className="lock-scan-btn" onClick={handleScan}>
                  {lockState === "scanning" ? "Scanning..." : lockState === "unlocked" ? "Unlocked ✓" : "Scan Fingerprint"}
                </button>
                <form className="lock-pin-form" onSubmit={handlePin}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="PIN: 1234"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                  />
                  <button type="submit">Test</button>
                </form>
              </div>
            )}

            <div className="konk-price">
              <strong>₹{activeProduct.price.toLocaleString("en-IN")}</strong>
              <s>₹{activeProduct.compare.toLocaleString("en-IN")}</s>
            </div>

            <button type="button" className="konk-add-btn" onClick={handleAdd}>
              {addedMsg || "ADD TO CART"}
            </button>
            <button
              type="button"
              className="konk-lock-link"
              onClick={() => window.dispatchEvent(new Event(buyMode === "board" ? "open-3d-studio" : "open-3d-lock"))}
            >
              Open Fullscreen 360° Studio Inspector →
            </button>
          </div>
        </div>
      </section>

      {/* PART 5: konk.mkv Clean Bordered FAQ */}
      <section className="konk-faq">
        <div className="wrap sr-reveal" data-sr style={{ maxWidth: 860 }}>
          <h2>Frequently Asked Questions</h2>
          <p className="konk-faq-sub">Quick answers about Araanto AI Digital Boards, Smart Locks &amp; nationwide support.</p>
          <div className="konk-faq-list">
            {SHOWROOM_FAQS.map((f, i) => (
              <div key={i} className={`konk-faq-item${faqOpen === i ? " open" : ""}`}>
                <button type="button" onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}>
                  <span>{f.q}</span>
                  <i>{faqOpen === i ? "−" : "+"}</i>
                </button>
                {faqOpen === i && <p>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PART 6: konk.mkv Dark Closing CTA */}
      <section className="konk-end">
        <div className="sr-reveal" data-sr>
          <p>ARAANTO INTERNATIONAL</p>
          <h2>TIME TO<br />UPGRADE</h2>
          <div className="konk-end-btns">
            <a href="/shop" className="portal-btn primary">Explore Store →</a>
            <a href="/#contact" className="portal-btn ghost">Book a Demo</a>
          </div>
        </div>
      </section>

      <StudioInspector />
    </div>
  );
}
