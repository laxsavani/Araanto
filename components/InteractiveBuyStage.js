"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  buildSculptedBoard,
  buildSculptedSmartLock,
  createContactShadowTexture,
  createRichEnvironment,
} from "../lib/pbr3d";

function drawStageBoardTexture() {
  const W = 1280, H = 720;
  const sc = document.createElement("canvas");
  sc.width = W; sc.height = H;
  const c = sc.getContext("2d");
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#051020");
  g.addColorStop(0.5, "#0d2a4d");
  g.addColorStop(1, "#040b16");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.save();
  c.globalAlpha = 0.25;
  c.fillStyle = "#0272c6";
  c.beginPath();
  c.moveTo(0, 200);
  c.bezierCurveTo(360, 40, 740, 360, W, 120);
  c.lineTo(W, 440);
  c.bezierCurveTo(780, 560, 320, 240, 0, 480);
  c.closePath();
  c.fill();
  c.restore();
  c.textAlign = "center";
  c.fillStyle = "#f8de7e";
  c.font = "800 24px Roboto,Arial,sans-serif";
  c.fillText("#ONE OF THE BEST", W / 2, 130);
  c.fillStyle = "#ffffff";
  c.font = "900 84px Roboto,Arial,sans-serif";
  c.fillText("AI DIGITAL BOARD", W / 2, 248);
  c.font = "700 26px Roboto,Arial,sans-serif";
  c.fillStyle = "rgba(255,255,255,0.86)";
  c.fillText("ANDROID 15  ·  8GB / 128GB  ·  METALLIC BODY", W / 2, 320);
  [
    ["4K Anti-Glare", "20-Pt Touch", "#0272c6"],
    ["Ask AI Built-in", "Circle & Go", "#144272"],
    ["3 Yr Warranty", "Pan-India", "#e41c24"],
  ].forEach(([t1, t2, col], i) => {
    const x = 230 + i * 280;
    c.fillStyle = col;
    c.fillRect(x, 420, 248, 120);
    c.strokeStyle = "rgba(255,255,255,0.35)";
    c.lineWidth = 2;
    c.strokeRect(x, 420, 248, 120);
    c.fillStyle = "#fff";
    c.font = "800 26px Roboto,Arial,sans-serif";
    c.fillText(t1, x + 124, 474);
    c.font = "500 18px Roboto,Arial,sans-serif";
    c.fillStyle = "rgba(255,255,255,0.85)";
    c.fillText(t2, x + 124, 510);
  });
  return new THREE.CanvasTexture(sc);
}

export default function InteractiveBuyStage({ mode = "board", lockState = "idle", modelId = "sl-bio" }) {
  const hostRef = useRef(null);
  const lockRef = useRef(null);
  const stateRef = useRef({ lockState, modelId });

  useEffect(() => {
    stateRef.current = { lockState, modelId };
    if (lockRef.current?.redrawKeypad) {
      lockRef.current.redrawKeypad(lockState, modelId);
    }
  }, [lockState, modelId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = createRichEnvironment(renderer, "studio");

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.25, mode === "board" ? 10.6 : 7.6);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d7e6, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(5, 8, 9);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x0272c6, 0.65);
    rim.position.set(-7, 3, -6);
    scene.add(rim);
    const warm = new THREE.DirectionalLight(0xf8de7e, 0.5);
    warm.position.set(6, -2, -5);
    scene.add(warm);

    let obj = null;
    let shadowMesh = null;

    if (mode === "board") {
      const tex = drawStageBoardTexture();
      tex.anisotropy = 8;
      const built = buildSculptedBoard({ screenTexture: tex, withStand: true });
      obj = built.group;
      obj.position.y = 0.25;
      scene.add(obj);
      shadowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(8.6, 2.2),
        new THREE.MeshBasicMaterial({ map: createContactShadowTexture(0.32, "15,35,60"), transparent: true, depthWrite: false })
      );
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(0, -2.98, 0);
      scene.add(shadowMesh);
    } else {
      const built = buildSculptedSmartLock({ initialState: stateRef.current.lockState, modelId: stateRef.current.modelId });
      lockRef.current = built;
      obj = built.group;
      scene.add(obj);
      shadowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 1.6),
        new THREE.MeshBasicMaterial({ map: createContactShadowTexture(0.32, "15,35,60"), transparent: true, depthWrite: false })
      );
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(0, -2.55, 0);
      scene.add(shadowMesh);
    }

    let dragging = false, lx = 0, ly = 0;
    let tRy = mode === "board" ? -0.26 : -0.32;
    let tRx = 0.05;
    let cRy = tRy, cRx = tRx;
    const onDown = (e) => { dragging = true; lx = e.clientX; ly = e.clientY; };
    const onMove = (e) => {
      if (!dragging) return;
      tRy += (e.clientX - lx) * 0.008;
      tRx = Math.max(-0.42, Math.min(0.42, tRx + (e.clientY - ly) * 0.005));
      lx = e.clientX; ly = e.clientY;
    };
    const onUp = () => { dragging = false; };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = host.clientWidth || 500;
      const h = host.clientHeight || 420;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0, hAng = 0, bOff = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      if (!dragging) tRy += Math.sin(t * 0.45) * 0.0008;
      cRy += (tRy - cRy) * 0.09;
      cRx += (tRx - cRx) * 0.09;
      obj.rotation.y = cRy;
      obj.rotation.x = cRx;

      if (mode === "lock" && lockRef.current) {
        const st = stateRef.current.lockState;
        const th = st === "unlocked" ? -0.62 : 0;
        const tb = st === "unlocked" ? 0.38 : 0;
        hAng += (th - hAng) * 0.14;
        bOff += (tb - bOff) * 0.14;
        lockRef.current.handlePivot.rotation.z = hAng;
        lockRef.current.boltsGroup.position.z = bOff;
        if (st === "unlocked") { lockRef.current.ringMat.color.setHex(0x10b981); lockRef.current.fpRing.scale.setScalar(1); }
        else if (st === "error") { lockRef.current.ringMat.color.setHex(0xe41c24); lockRef.current.fpRing.scale.setScalar(1); }
        else if (st === "scanning") { lockRef.current.ringMat.color.setHex(0xf8de7e); lockRef.current.fpRing.scale.setScalar(1 + Math.sin(t * 14) * 0.08); }
        else { lockRef.current.ringMat.color.setHex(0x0272c6); lockRef.current.fpRing.scale.setScalar(1); }
      }

      camera.lookAt(0, mode === "board" ? -0.15 : 0, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      lockRef.current = null;
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      });
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mode]);

  return (
    <div className="buy-3d-host" ref={hostRef}>
      <span className="buy-3d-hint">DRAG TO ROTATE 360°</span>
    </div>
  );
}
