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

function createRackRailTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#161d28";
    ctx.fillRect(0, 0, 64, 512);
    ctx.fillStyle = "#080b11";
    for (let y = 10; y < 504; y += 16) {
      ctx.fillRect(24, y, 16, 7);
    }
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 510);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createNucFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1e2736";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 120);

    // Front honeycomb-style cooling grille slats
    ctx.fillStyle = "#090d14";
    for (let x = 22; x < 178; x += 10) {
      ctx.fillRect(x, 26, 6, 76);
    }

    // Dual front USB / Thunderbolt ports + crisp power ring
    ctx.fillStyle = "#070b11";
    ctx.fillRect(194, 42, 22, 12);
    ctx.fillRect(194, 66, 22, 12);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(228, 62, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.arc(228, 62, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSwitchFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, "#1c2432");
    grad.addColorStop(0.5, "#263142");
    grad.addColorStop(1, "#18202c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);

    // Subtle chassis trim line
    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.fillRect(14, 14, 484, 3);

    // 16 recessed RJ45 Ethernet ports
    for (let i = 0; i < 16; i++) {
      const px = 22 + i * 22;
      ctx.fillStyle = "#070a10";
      ctx.fillRect(px, 38, 16, 48);
      ctx.strokeStyle = "rgba(148,163,184,0.28)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, 38, 16, 48);

      // Micro link LED pin
      ctx.fillStyle = i % 3 === 0 ? "#38bdf8" : i % 2 === 0 ? "#4ade80" : "#334155";
      ctx.fillRect(px + 2, 28, 5, 5);
    }

    // 4 SFP+ 10GbE Optical Cages
    for (let s = 0; s < 4; s++) {
      const sx = 388 + s * 28;
      ctx.fillStyle = "#090d14";
      ctx.fillRect(sx, 36, 22, 52);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx, 36, 22, 52);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(sx + 8, 27, 6, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createComputeFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#151c27";
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 184);

    // Left OLED telemetry screen
    ctx.fillStyle = "#060b14";
    ctx.fillRect(20, 24, 196, 144);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 24, 196, 144);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 16px ui-monospace, Menlo, monospace";
    ctx.fillText("NODE-01 · ONLINE", 34, 52);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 14px ui-monospace, Menlo, monospace";
    ctx.fillText("CPU 34%  41°C", 34, 82);
    ctx.fillText("MEM 48 / 64G", 34, 106);

    // Crisp cyan sparkline
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const pts = [148, 142, 145, 132, 138, 128, 134, 122, 130, 126, 120, 128];
    pts.forEach((y, idx) => {
      const x = 34 + idx * 14.5;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Right vented perforated intake grille + brushed handles
    for (let gx = 236; gx < 474; gx += 12) {
      for (let gy = 26; gy < 166; gy += 12) {
        ctx.fillStyle = "#080b10";
        ctx.fillRect(gx, gy, 7, 7);
      }
    }

    // Micro status dot + power LED
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.arc(490, 44, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createNasBayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#171f2b";
    ctx.fillRect(0, 0, 512, 192);

    const cols = 4;
    const rows = 2;
    const padX = 16;
    const padY = 18;
    const w = (512 - padX * (cols + 1)) / cols;
    const h = (192 - padY * (rows + 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * (w + padX);
        const y = padY + r * (h + padY);
        ctx.fillStyle = "#0a0e15";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = "rgba(148,163,184,0.28)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        // Perforated drive airflow slots
        ctx.fillStyle = "#141b26";
        for (let s = 10; s < w - 26; s += 8) {
          ctx.fillRect(x + s, y + 14, 4, h - 28);
        }

        // Brushed metallic latch bar
        ctx.fillStyle = "#334155";
        ctx.fillRect(x + w - 20, y + 10, 10, h - 20);

        // Tiny pin LED (no chunky neon blocks)
        ctx.fillStyle = (r + c) % 3 === 0 ? "#38bdf8" : "#4ade80";
        ctx.fillRect(x + 8, y + 8, 5, 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createUpsFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f151f";
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 184);

    // Compact backlit UPS LCD telemetry readout
    ctx.fillStyle = "#06111c";
    ctx.fillRect(24, 34, 168, 124);
    ctx.strokeStyle = "rgba(74, 222, 128, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 34, 168, 124);

    ctx.fillStyle = "#4ade80";
    ctx.font = "700 18px ui-monospace, Menlo, monospace";
    ctx.fillText("230V · 98%", 38, 72);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 15px ui-monospace, Menlo, monospace";
    ctx.fillText("LOAD 142W", 38, 102);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("BAT OK", 38, 132);

    // 4 recessed IEC C13 PDU outlet outlines
    for (let i = 0; i < 4; i++) {
      const ox = 224 + i * 56;
      ctx.fillStyle = "#070a0f";
      ctx.fillRect(ox, 48, 42, 48);
      ctx.strokeStyle = "rgba(148,163,184,0.32)";
      ctx.lineWidth = 2;
      ctx.strokeRect(ox, 48, 42, 48);
      // Outlet prongs
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(ox + 9, 64, 5, 14);
      ctx.fillRect(ox + 28, 64, 5, 14);
      ctx.fillRect(ox + 18, 56, 6, 10);
    }

    // Lower perforated vents + slim rocker status ring
    ctx.fillStyle = "#070a0f";
    for (let vx = 224; vx < 448; vx += 14) {
      ctx.fillRect(vx, 118, 8, 36);
    }
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3;
    ctx.strokeRect(462, 72, 26, 48);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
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
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    try {
      const rect = container.getBoundingClientRect();
      const initW = Math.max(1, Math.round(rect.width || window.innerWidth));
      const initH = Math.max(1, Math.round(rect.height || window.innerHeight));

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x04070d, 0.058);

      const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 80);
      camera.position.set(1.35, 0.85, 6.7);
      camera.lookAt(0.32, -0.05, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false });
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(initW, initH, false);
      renderer.setClearColor(0x04070d, 1);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      // 3-point datacenter studio lighting
      scene.add(new THREE.HemisphereLight(0x94a3b8, 0x090d14, 1.25));
      const overheadKey = new THREE.DirectionalLight(0xf1f5f9, 2.6);
      overheadKey.position.set(4.0, 6.2, 5.2);
      scene.add(overheadKey);
      const cyanRim = new THREE.PointLight(0x38bdf8, 3.2, 18);
      cyanRim.position.set(-2.4, 2.4, 4.2);
      scene.add(cyanRim);
      const warmRearRim = new THREE.PointLight(0xf97316, 1.8, 16);
      warmRearRim.position.set(4.5, -1.2, -3.2);
      scene.add(warmRearRim);

      // Anodized floor + subtle receding grid
      const floorGeo = trackGeo(new THREE.PlaneGeometry(26, 26));
      const floorMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x05080f, metalness: 0.45, roughness: 0.72 }));
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -2.04;
      scene.add(floor);

      const grid = new THREE.GridHelper(18, 22, 0x1e293b, 0x0b1220);
      grid.position.y = -2.02;
      scene.add(grid);

      const railTex = trackTex(createRackRailTexture());
      const nucTex = trackTex(createNucFaceTexture());
      const switchTex = trackTex(createSwitchFaceTexture());
      const computeTex = trackTex(createComputeFaceTexture());
      const nasTex = trackTex(createNasBayTexture());
      const upsTex = trackTex(createUpsFaceTexture());

      const steelFrameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0d131d, metalness: 0.78, roughness: 0.36 }));
      const railMat = trackMat(new THREE.MeshStandardMaterial({ map: railTex, metalness: 0.74, roughness: 0.40 }));
      const chassisBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111822, metalness: 0.76, roughness: 0.34 }));
      const brushedBezelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x222c3b, metalness: 0.84, roughness: 0.28 }));
      const trimAccentMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 }));

      const nucFaceMat = trackMat(new THREE.MeshStandardMaterial({ map: nucTex, metalness: 0.55, roughness: 0.42 }));
      const switchFaceMat = trackMat(new THREE.MeshStandardMaterial({ map: switchTex, metalness: 0.62, roughness: 0.38 }));
      const computeFaceMat = trackMat(new THREE.MeshStandardMaterial({ map: computeTex, metalness: 0.45, roughness: 0.45, emissive: new THREE.Color(0x092438), emissiveMap: computeTex, emissiveIntensity: 0.45 }));
      const nasFaceMat = trackMat(new THREE.MeshStandardMaterial({ map: nasTex, metalness: 0.52, roughness: 0.46 }));
      const upsFaceMat = trackMat(new THREE.MeshStandardMaterial({ map: upsTex, metalness: 0.48, roughness: 0.50, emissive: new THREE.Color(0x0b261b), emissiveMap: upsTex, emissiveIntensity: 0.35 }));

      const fiberMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.58 }));
      const beadMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));

      // Right-anchored rack composition leaving hero center typography crisp & unobstructed
      const rackGroup = new THREE.Group();
      rackGroup.position.set(1.85, -0.06, 0);
      rackGroup.rotation.y = -0.38;
      scene.add(rackGroup);

      const postGeo = trackGeo(new THREE.BoxGeometry(0.12, 3.74, 0.12));
      const plateGeo = trackGeo(new THREE.BoxGeometry(2.18, 0.10, 1.56));
      for (const sx of [-1.02, 1.02]) {
        for (const sz of [-0.72, 0.72]) {
          const isFront = sz > 0;
          const post = new THREE.Mesh(postGeo, isFront ? railMat : steelFrameMat);
          post.position.set(sx, 0, sz);
          rackGroup.add(post);
        }
      }
      const topPlate = new THREE.Mesh(plateGeo, steelFrameMat);
      topPlate.position.y = 1.84;
      rackGroup.add(topPlate);
      const bottomPlate = new THREE.Mesh(plateGeo, steelFrameMat);
      bottomPlate.position.y = -1.84;
      rackGroup.add(bottomPlate);
      const topTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.14, 0.02, 0.02)), trimAccentMat);
      topTrim.position.set(0, 1.80, 0.78);
      rackGroup.add(topTrim);

      // 1) 1U NUC Cluster Tray
      const nucGroup = new THREE.Group();
      nucGroup.position.y = 1.34;
      const trayMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.90, 0.06, 1.32)), chassisBodyMat);
      trayMesh.position.y = -0.14;
      nucGroup.add(trayMesh);
      const nucBoxGeo = trackGeo(new THREE.BoxGeometry(0.50, 0.24, 0.50));
      const nucFaceGeo = trackGeo(new THREE.PlaneGeometry(0.47, 0.21));
      for (let i = 0; i < 3; i++) {
        const nuc = new THREE.Mesh(nucBoxGeo, brushedBezelMat);
        nuc.position.set(-0.60 + i * 0.60, 0, 0.34);
        nucGroup.add(nuc);
        const face = new THREE.Mesh(nucFaceGeo, nucFaceMat);
        face.position.set(-0.60 + i * 0.60, 0, 0.592);
        nucGroup.add(face);
      }
      rackGroup.add(nucGroup);

      // 2) 1U Managed Fiber Switch + Side-Routed Patch Cables
      const switchGroup = new THREE.Group();
      switchGroup.position.y = 0.80;
      switchGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.30, 1.34)), chassisBodyMat));
      const switchFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.86, 0.27)), switchFaceMat);
      switchFace.position.z = 0.672;
      switchGroup.add(switchFace);

      const curveA = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.56, 0, 0.68),
        new THREE.Vector3(0.92, -0.26, 0.86),
        new THREE.Vector3(0.96, -0.58, 0.78),
        new THREE.Vector3(0.68, -0.66, 0.69),
      ]);
      const curveB = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.66, 0, 0.68),
        new THREE.Vector3(0.95, -0.45, 0.88),
        new THREE.Vector3(0.96, -1.16, 0.80),
        new THREE.Vector3(0.66, -1.36, 0.69),
      ]);
      switchGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curveA, 28, 0.015, 8, false)), fiberMat));
      switchGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curveB, 32, 0.014, 8, false)), fiberMat));
      const beadA = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), beadMat);
      const beadB = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.030, 10, 10)), beadMat);
      switchGroup.add(beadA, beadB);
      rackGroup.add(switchGroup);

      // 3) 2U Core Compute Server with OLED Telemetry Faceplate
      const coreGroup = new THREE.Group();
      coreGroup.position.y = 0.14;
      coreGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.58, 1.38)), chassisBodyMat));
      const coreFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.86, 0.54)), computeFaceMat);
      coreFace.position.z = 0.692;
      coreGroup.add(coreFace);
      rackGroup.add(coreGroup);

      // 4) 2U 8-Bay NVMe / SATA NAS Caddies
      const nasGroup = new THREE.Group();
      nasGroup.position.y = -0.58;
      nasGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.60, 1.40)), brushedBezelMat));
      const nasFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.86, 0.56)), nasFaceMat);
      nasFace.position.z = 0.702;
      nasGroup.add(nasFace);
      rackGroup.add(nasGroup);

      // 5) 2U Smart UPS & IEC PDU
      const upsGroup = new THREE.Group();
      upsGroup.position.y = -1.32;
      upsGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.58, 1.40)), steelFrameMat));
      const upsFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.86, 0.54)), upsFaceMat);
      upsFace.position.z = 0.702;
      upsGroup.add(upsFace);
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
            rackGroup.rotation.y = -0.38 + Math.sin(t * 0.35) * 0.06 + targetMx * 0.28;
            rackGroup.rotation.x = targetMy * 0.10;
            const ua = ((t * 0.42) % 1 + 1) % 1;
            const ub = (((t * 0.34) + 0.5) % 1 + 1) % 1;
            beadA.position.copy(curveA.getPointAt(ua));
            beadB.position.copy(curveB.getPointAt(ub));
          } else {
            beadA.position.copy(curveA.getPointAt(0.35));
            beadB.position.copy(curveB.getPointAt(0.65));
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
        textures.forEach((t) => t.dispose());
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
      textures.forEach((t) => t.dispose());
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
      background={<div ref={containerRef} aria-hidden="true" className="w-full h-full bg-[#04070d]" />}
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
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold cursor-pointer transition-colors backdrop-blur-md ${
                  active
                    ? "bg-[#0c1a2a]/92 border-[#38bdf8]/60 text-white"
                    : "bg-[#07090f]/92 border-white/[0.14] text-neutral-400 hover:text-white"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-[#38bdf8]" : "text-neutral-500"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      }
    />
  );
}
