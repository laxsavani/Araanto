"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

function buildEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf2f6fb);
  const geo = new THREE.PlaneGeometry(18, 10);
  const top = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
  top.position.set(0, 10, 0);
  top.rotation.x = Math.PI / 2;
  envScene.add(top);
  const left = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xdbeafe, side: THREE.DoubleSide }));
  left.position.set(-12, 2, 4);
  left.rotation.y = Math.PI / 2;
  envScene.add(left);
  const right = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xfef3c7, side: THREE.DoubleSide }));
  right.position.set(12, 3, -2);
  right.rotation.y = -Math.PI / 2;
  envScene.add(right);
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export default function GlbViewer({ modelUrl, targetSize = 5.2, onMissing }) {
  const hostRef = useRef(null);
  const [status, setStatus] = useState("loading"); // loading | ready | missing

  useEffect(() => {
    if (!modelUrl) {
      setStatus("missing");
      if (onMissing) onMissing();
      return;
    }

    const host = hostRef.current;
    if (!host) return;
    let alive = true;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = buildEnv(renderer);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.2, 8.8);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc7d7e9, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(5, 7, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x0272c6, 0.55);
    rim.position.set(-7, 3, -6);
    scene.add(rim);

    const pivot = new THREE.Group();
    scene.add(pivot);

    // Contact shadow
    const shw = document.createElement("canvas");
    shw.width = 256;
    shw.height = 64;
    const swx = shw.getContext("2d");
    const swg = swx.createRadialGradient(128, 32, 6, 128, 32, 122);
    swg.addColorStop(0, "rgba(20,66,114,0.22)");
    swg.addColorStop(0.6, "rgba(20,66,114,0.08)");
    swg.addColorStop(1, "rgba(20,66,114,0)");
    swx.fillStyle = swg;
    swx.fillRect(0, 0, 256, 64);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(targetSize * 1.35, targetSize * 0.36),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shw), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -targetSize * 0.42, 0);
    scene.add(shadow);

    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (!alive) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = targetSize / maxDim;
        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));
        pivot.add(root);
        setStatus("ready");
      },
      undefined,
      () => {
        if (!alive) return;
        setStatus("missing");
        if (onMissing) onMissing();
      }
    );

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRy = -0.25;
    let targetRx = 0.05;
    let targetZ = 8.8;
    const onDown = (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; };
    const onMove = (e) => {
      if (!dragging) return;
      targetRy += (e.clientX - lastX) * 0.008;
      targetRx = Math.max(-0.5, Math.min(0.5, targetRx + (e.clientY - lastY) * 0.005));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => { dragging = false; };
    const onWheel = (e) => { targetZ = Math.max(5.5, Math.min(13, targetZ + e.deltaY * 0.003)); };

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
    let curRy = targetRy;
    let curRx = targetRx;
    let curZ = targetZ;
    const tick = () => {
      curRy += (targetRy - curRy) * 0.09;
      curRx += (targetRx - curRx) * 0.09;
      curZ += (targetZ - curZ) * 0.09;
      pivot.rotation.y = curRy;
      pivot.rotation.x = curRx;
      camera.position.z = curZ;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("wheel", onWheel);
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [modelUrl, targetSize, onMissing]);

  return (
    <div className="studio-canvas" ref={hostRef}>
      {status === "loading" && <div className="studio-drag">LOADING 3D MODEL...</div>}
      {status === "ready" && <div className="studio-drag">DRAG TO ROTATE 360°</div>}
    </div>
  );
}
