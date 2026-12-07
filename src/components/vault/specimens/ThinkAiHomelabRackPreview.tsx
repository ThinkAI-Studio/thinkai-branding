"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { Cpu, HardDrive, Network, Power } from "@/components/tai-ui/icons";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

type HardwareModuleKey = "nuc" | "switch" | "nas" | "ups";

interface EnabledHardware {
  nuc: boolean;
  switch: boolean;
  nas: boolean;
  ups: boolean;
}

export function ThinkAiHomelabRackPreview({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const prefersReduced = useReducedMotion() === true;
  const shouldAnimate = animate && !prefersReduced;
  const containerRef = useRef<HTMLDivElement>(null);

  const [enabled, setEnabled] = useState<EnabledHardware>({
    nuc: true,
    switch: true,
    nas: true,
    ups: true,
  });
  const enabledRef = useRef<EnabledHardware>(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    try {
      const rect = container.getBoundingClientRect();
      const initW = Math.max(1, Math.round(rect.width || window.innerWidth));
      const initH = Math.max(1, Math.round(rect.height || window.innerHeight));

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x05070a, 0.065);

      const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 80);
      camera.position.set(1.6, 1.15, 6.2);
      camera.lookAt(-0.4, 0.1, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(initW, initH, false);
      renderer.setClearColor(0x05070a, 1);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0x94a3b8, 0x0f172a, 1.4));
      scene.add(new THREE.AmbientLight(0x334155, 1.6));
      const key = new THREE.DirectionalLight(0xf1f5f9, 3.6);
      key.position.set(4.5, 5.5, 5.0);
      scene.add(key);
      const vermilionRim = new THREE.PointLight(0xe5432c, 5.5, 16);
      vermilionRim.position.set(-2.5, 2.2, 3.2);
      scene.add(vermilionRim);
      const cyanFill = new THREE.PointLight(0x3388ff, 4.2, 16);
      cyanFill.position.set(2.8, -1.6, 3.5);
      scene.add(cyanFill);

      const grid = new THREE.GridHelper(18, 24, 0x1e293b, 0x0f172a);
      grid.position.y = -1.95;
      scene.add(grid);

      const steelDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0b1016, metalness: 0.78, roughness: 0.34 }));
      const chassisMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x141b24, metalness: 0.72, roughness: 0.38 }));
      const brushedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26313f, metalness: 0.85, roughness: 0.28 }));
      const greenLedMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x4dbb6d }));
      const redLedMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe5432c }));
      const blueLedMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x3388ff }));
      const fiberMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 }));

      const rackGroup = new THREE.Group();
      rackGroup.position.set(1.25, 0.05, 0);
      rackGroup.rotation.y = -0.34;
      scene.add(rackGroup);

      const postGeo = trackGeo(new THREE.BoxGeometry(0.11, 3.65, 0.11));
      const beamGeo = trackGeo(new THREE.BoxGeometry(2.15, 0.11, 1.55));
      for (const sx of [-1.02, 1.02]) {
        for (const sz of [-0.72, 0.72]) {
          const post = new THREE.Mesh(postGeo, steelDarkMat);
          post.position.set(sx, 0, sz);
          rackGroup.add(post);
        }
      }
      const topPlate = new THREE.Mesh(beamGeo, steelDarkMat);
      topPlate.position.y = 1.82;
      rackGroup.add(topPlate);
      const bottomPlate = new THREE.Mesh(beamGeo, steelDarkMat);
      bottomPlate.position.y = -1.82;
      rackGroup.add(bottomPlate);

      // 1) 1U NUC Cluster Tray
      const nucGroup = new THREE.Group();
      nucGroup.position.y = 1.32;
      const trayMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.90, 0.08, 1.32)), chassisMat);
      trayMesh.position.y = -0.14;
      nucGroup.add(trayMesh);
      const nucBoxGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.24, 0.48));
      const ledDotGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.03, 0.02));
      for (let i = 0; i < 3; i++) {
        const nuc = new THREE.Mesh(nucBoxGeo, brushedMat);
        nuc.position.set(-0.62 + i * 0.62, 0, 0.32);
        nucGroup.add(nuc);
        const led = new THREE.Mesh(ledDotGeo, greenLedMat);
        led.position.set(-0.62 + i * 0.62, 0.03, 0.57);
        nucGroup.add(led);
      }
      rackGroup.add(nucGroup);

      // 2) 1U Managed Fiber Switch + Packet Bead
      const switchGroup = new THREE.Group();
      switchGroup.position.y = 0.78;
      switchGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.30, 1.32)), chassisMat));
      const portGeo = trackGeo(new THREE.BoxGeometry(0.075, 0.06, 0.02));
      for (let p = 0; p < 12; p++) {
        const port = new THREE.Mesh(portGeo, p % 4 === 0 ? blueLedMat : greenLedMat);
        port.position.set(-0.78 + p * 0.14, 0, 0.67);
        switchGroup.add(port);
      }
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.68, 0, 0.72),
        new THREE.Vector3(-0.98, -0.32, 0.92),
        new THREE.Vector3(-0.72, -0.68, 0.74),
      ]);
      switchGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 24, 0.018, 8, false)), fiberMat));
      const packetBead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.038, 10, 10)), blueLedMat);
      switchGroup.add(packetBead);
      rackGroup.add(switchGroup);

      // 3) 2U Core Compute Server
      const coreGroup = new THREE.Group();
      coreGroup.position.y = 0.14;
      coreGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.56, 1.36)), chassisMat));
      const screenMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.28, 0.02)), blueLedMat);
      screenMesh.position.set(-0.56, 0.02, 0.69);
      coreGroup.add(screenMesh);
      const barGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.05, 0.02));
      for (let b = 0; b < 3; b++) {
        const bar = new THREE.Mesh(barGeo, b === 0 ? redLedMat : greenLedMat);
        bar.position.set(0.32, 0.12 - b * 0.11, 0.69);
        coreGroup.add(bar);
      }
      rackGroup.add(coreGroup);

      // 4) 2U NAS Bays
      const nasGroup = new THREE.Group();
      nasGroup.position.y = -0.58;
      nasGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.58, 1.38)), brushedMat));
      const bayGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.21, 0.04));
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 4; col++) {
          const bay = new THREE.Mesh(bayGeo, steelDarkMat);
          bay.position.set(-0.66 + col * 0.44, 0.12 - row * 0.25, 0.70);
          nasGroup.add(bay);
          const dLed = new THREE.Mesh(ledDotGeo, (row + col) % 3 === 0 ? blueLedMat : greenLedMat);
          dLed.position.set(-0.78 + col * 0.44, 0.15 - row * 0.25, 0.725);
          nasGroup.add(dLed);
        }
      }
      rackGroup.add(nasGroup);

      // 5) 2U Smart UPS & PDU
      const upsGroup = new THREE.Group();
      upsGroup.position.y = -1.32;
      upsGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.56, 1.38)), steelDarkMat));
      const rocker = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.22, 0.04)), redLedMat);
      rocker.position.set(0.68, 0, 0.70);
      upsGroup.add(rocker);
      const battBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.10, 0.03)), greenLedMat);
      battBar.position.set(-0.34, 0, 0.70);
      upsGroup.add(battBar);
      rackGroup.add(upsGroup);

      let targetMx = 0;
      let targetMy = 0;
      const onPointerMove = (e: PointerEvent) => {
        if (!shouldAnimate) return;
        targetMx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        targetMy = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || !renderer) return;
        const nw = Math.max(1, Math.round(entry.contentRect.width));
        const nh = Math.max(1, Math.round(entry.contentRect.height));
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
      });
      resizeObserver.observe(container);

      const start = performance.now();
      const tick = (now: number) => {
        if (disposed || !renderer) return;
        if (!document.hidden) {
          const cur = enabledRef.current;
          nucGroup.visible = cur.nuc;
          switchGroup.visible = cur.switch;
          nasGroup.visible = cur.nas;
          upsGroup.visible = cur.ups;

          if (shouldAnimate) {
            const t = Math.max(0, (now - start) * 0.001);
            rackGroup.rotation.y = -0.34 + Math.sin(t * 0.35) * 0.08 + targetMx * 0.35;
            rackGroup.rotation.x = targetMy * 0.12;
            const u = ((t * 0.45) % 1 + 1) % 1;
            packetBead.position.copy(curve.getPointAt(u));
          } else {
            packetBead.position.copy(curve.getPointAt(0.35));
          }
          renderer.render(scene, camera);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(rafId);
        resizeObserver?.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        if (renderer) {
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
      };
    } catch {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      return () => {};
    }
  }, [shouldAnimate]);

  const togglePart = (key: HardwareModuleKey) => {
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <DemoWebsiteShell
      slug="thinkai-homelab-3d-rack"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={<div ref={containerRef} aria-hidden="true" className="w-full h-full bg-[#05070a]" />}
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px]">
          {(
            [
              { key: "nuc", label: "NUC Cluster", icon: Cpu },
              { key: "switch", label: "Fiber Switch", icon: Network },
              { key: "nas", label: "2U NAS Bays", icon: HardDrive },
              { key: "ups", label: "UPS & PDU", icon: Power },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = enabled[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => togglePart(item.key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold cursor-pointer transition-colors ${
                  active
                    ? "bg-[#e5432c]/25 border-[#e5432c]/70 text-white"
                    : "bg-[#0a0f14]/90 border-white/[0.12] text-neutral-400 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#4dbb6d]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      }
    />
  );
}
