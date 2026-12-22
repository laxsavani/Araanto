"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  buildSculptedSmartLock,
  createContactShadowTexture,
  createRichEnvironment,
} from "../lib/pbr3d";

export default function SmartLockStudio({ lockState, modelId, targetRef }) {
  const hostRef = useRef(null);
  const stateRef = useRef({ lockState, modelId });
  const builtRef = useRef(null);

  useEffect(() => {
    stateRef.current = { lockState, modelId };
    if (builtRef.current?.redrawKeypad) {
      builtRef.current.redrawKeypad(lockState, modelId);
    }
  }, [lockState, modelId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = createRichEnvironment(renderer, "studio");

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.1, 8.2);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc7d7e9, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(5, 7, 9);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x0272c6, 0.65);
    rim.position.set(-7, 3, -5);
    scene.add(rim);
    const warm = new THREE.DirectionalLight(0xf8de7e, 0.48);
    warm.position.set(6, -3, -4);
    scene.add(warm);

    const built = buildSculptedSmartLock({
      initialState: stateRef.current.lockState,
      modelId: stateRef.current.modelId,
    });
    builtRef.current = built;
    scene.add(built.group);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.5),
      new THREE.MeshBasicMaterial({
        map: createContactShadowTexture(0.32, "18,38,66"),
        transparent: true,
        depthWrite: false,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -2.65, 0);
    scene.add(shadow);

    let dragging = false, lastX = 0, lastY = 0;
    const onDown = (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; };
    const onMove = (e) => {
      if (!dragging) return;
      targetRef.current.ry += (e.clientX - lastX) * 0.009;
      targetRef.current.rx = Math.max(-0.45, Math.min(0.45, targetRef.current.rx + (e.clientY - lastY) * 0.005));
      lastX = e.clientX; lastY = e.clientY;
    };
    const onUp = () => { dragging = false; };
    const onWheel = (e) => {
      targetRef.current.z = Math.max(5.8, Math.min(11.5, targetRef.current.z + e.deltaY * 0.003));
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
    let curRy = targetRef.current.ry, curRx = targetRef.current.rx, curZ = targetRef.current.z;
    let handleAng = 0, boltOff = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      const st = stateRef.current.lockState;
      curRy += (targetRef.current.ry - curRy) * 0.09;
      curRx += (targetRef.current.rx - curRx) * 0.09;
      curZ += (targetRef.current.z - curZ) * 0.09;

      const targetHandle = st === "unlocked" ? -0.62 : 0;
      const targetBolt = st === "unlocked" ? 0.38 : 0;
      handleAng += (targetHandle - handleAng) * 0.14;
      boltOff += (targetBolt - boltOff) * 0.14;
      built.handlePivot.rotation.z = handleAng;
      built.boltsGroup.position.z = boltOff;

      if (st === "unlocked") { built.ringMat.color.setHex(0x10b981); built.fpRing.scale.setScalar(1); }
      else if (st === "error") { built.ringMat.color.setHex(0xe41c24); built.fpRing.scale.setScalar(1); }
      else if (st === "scanning") {
        built.ringMat.color.setHex(0xf8de7e);
        built.fpRing.scale.setScalar(1 + Math.sin(t * 14) * 0.08);
      } else {
        built.ringMat.color.setHex(0x0272c6);
        built.fpRing.scale.setScalar(1);
      }

      built.group.rotation.y = curRy;
      built.group.rotation.x = curRx;
      built.group.position.y = Math.sin(t * 1.1) * 0.04;
      camera.position.z = curZ;
      camera.lookAt(0, 0, 0);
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
      renderer.domElement.removeEventListener("wheel", onWheel);
      builtRef.current = null;
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      });
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [targetRef]);

  return (
    <div className="studio-canvas" ref={hostRef}>
      <div className="studio-drag">DRAG TO ROTATE 360°</div>
    </div>
  );
}
