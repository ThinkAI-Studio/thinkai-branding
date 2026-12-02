"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import {
  ALPINE_RIBBON_FRAGMENT_SHADER,
  ALPINE_RIBBON_VERTEX_SHADER,
  buildAlpineRibbonGeometry,
} from "./ocean-shaders";

interface AlpineMountainBannerProps {
  className?: string;
}

/**
 * Reusable 3D stacked alpine ridge banner sharing the footer mountain shader.
 * Renders responsive monochrome peaks in Dark/Light modes with gentle hover parallax
 * and full WebGL resource cleanup on unmount.
 */
export function AlpineMountainBanner({ className = "" }: AlpineMountainBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let rafId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const getLightFlag = () =>
      typeof document !== "undefined" && document.documentElement.dataset.theme === "light" ? 1 : 0;

    try {
      const initialW = Math.max(1, container.clientWidth);
      const initialH = Math.max(1, container.clientHeight);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, initialW / initialH, 0.1, 100);
      camera.position.set(0, 2.3, 9.6);
      camera.lookAt(0, -0.05, -0.5);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(initialW, initialH, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      geometry = buildAlpineRibbonGeometry(52, 160);
      const uniforms = {
        u_time: { value: 0 },
        u_footer_reveal: { value: prefersReduced ? 1.0 : 0.15 },
        u_impact_progress: { value: 0.06 },
        u_stir: { value: 0 },
        u_light_mode: { value: getLightFlag() },
      };

      material = new THREE.ShaderMaterial({
        vertexShader: ALPINE_RIBBON_VERTEX_SHADER,
        fragmentShader: ALPINE_RIBBON_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: true,
        depthTest: true,
        side: THREE.DoubleSide,
        extensions: { derivatives: true } as unknown as THREE.ShaderMaterialParameters["extensions"],
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.95, 0);
      scene.add(mesh);

      let targetStir = 0;
      let targetCamX = 0;
      let lastTs = performance.now();

      const onPointerMove = (e: PointerEvent) => {
        if (prefersReduced) return;
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0) return;
        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        targetCamX = Math.max(-0.45, Math.min(0.45, normX * 0.9));
        targetStir = 0.35;
      };

      const onPointerLeave = () => {
        targetStir = 0;
        targetCamX = 0;
      };

      const onThemeChange = () => {
        uniforms.u_light_mode.value = getLightFlag();
      };

      container.addEventListener("pointermove", onPointerMove, { passive: true });
      container.addEventListener("pointerleave", onPointerLeave, { passive: true });
      window.addEventListener("thinkai:theme-changed", onThemeChange);

      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || !renderer) return;
        const w = Math.max(1, Math.round(entry.contentRect.width));
        const h = Math.max(1, Math.round(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      resizeObserver.observe(container);

      const renderFrame = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        if (!document.hidden) {
          if (!prefersReduced) {
            uniforms.u_time.value += dt;
            uniforms.u_footer_reveal.value = Math.min(
              1.0,
              uniforms.u_footer_reveal.value + dt * 1.35
            );
            uniforms.u_stir.value += (targetStir - uniforms.u_stir.value) * Math.min(1, dt * 6);
            camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 5);
            camera.lookAt(0, -0.05, -0.5);
          }
          renderer?.render(scene, camera);
        }

        rafId = window.requestAnimationFrame(renderFrame);
      };

      rafId = window.requestAnimationFrame(renderFrame);

      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        resizeObserver?.disconnect();
        container.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("thinkai:theme-changed", onThemeChange);
        geometry?.dispose();
        material?.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      // Graceful fallback when WebGL is unavailable
      return () => {};
    }
  }, [prefersReduced]);

  return (
    <div
      ref={containerRef}
      data-about-mountain="true"
      aria-hidden="true"
      className={`pointer-events-auto overflow-hidden ${className}`}
    />
  );
}
