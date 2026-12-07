"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { Gauge, Waves } from "@/components/tai-ui/icons";
import {
  ALPINE_RIBBON_FRAGMENT_SHADER,
  ALPINE_RIBBON_VERTEX_SHADER,
  buildAlpineRibbonGeometry,
} from "@/components/tai-ui/ocean-shaders";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

export function ThinkAiAlpinePeaksPreview({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const prefersReduced = useReducedMotion() === true;
  const shouldAnimate = animate && !prefersReduced;
  const containerRef = useRef<HTMLDivElement>(null);

  const [calderaOn, setCalderaOn] = useState(false);
  const pulseRef = useRef(0.18);
  const calderaRef = useRef(0.0);

  useEffect(() => {
    calderaRef.current = calderaOn ? 0.65 : 0.0;
  }, [calderaOn]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;

    try {
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
      camera.position.set(0, 2.35, 9.8);
      camera.lookAt(0, -0.15, -0.5);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      geometry = buildAlpineRibbonGeometry(64, 180);
      const uniforms = {
        u_time: { value: 0 },
        u_footer_reveal: { value: 1.0 },
        u_impact_progress: { value: 0.12 },
        u_stir: { value: 0 },
        u_light_mode: { value: 0 },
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
      mesh.position.set(0, -1.25, 0);
      scene.add(mesh);

      let targetCamX = 0;
      let targetStir = 0;
      let lastTs = performance.now();

      const onPointerMove = (e: PointerEvent) => {
        if (!shouldAnimate) return;
        const normX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        targetCamX = Math.max(-0.55, Math.min(0.55, normX * 1.1));
        targetStir = 0.42;
      };

      const onPointerLeave = () => {
        targetCamX = 0;
        targetStir = 0;
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave, { passive: true });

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

      const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        if (!document.hidden) {
          if (shouldAnimate) {
            uniforms.u_time.value += dt;
            if (pulseRef.current > 0.001) {
              uniforms.u_impact_progress.value = Math.max(
                calderaRef.current,
                Math.min(1, uniforms.u_impact_progress.value + dt * 0.52)
              );
              if (uniforms.u_impact_progress.value >= 0.99) {
                pulseRef.current = 0;
              }
            } else {
              uniforms.u_impact_progress.value +=
                (calderaRef.current - uniforms.u_impact_progress.value) * Math.min(1, dt * 4);
            }
            uniforms.u_stir.value += (targetStir - uniforms.u_stir.value) * Math.min(1, dt * 5);
            camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 5);
            camera.lookAt(0, -0.15, -0.5);
          }
          renderer?.render(scene, camera);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(rafId);
        resizeObserver?.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
        geometry?.dispose();
        material?.dispose();
        if (renderer) {
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
      };
    } catch {
      return () => {};
    }
  }, [shouldAnimate]);

  return (
    <DemoWebsiteShell
      slug="thinkai-alpine-3d-peaks"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={<div ref={containerRef} aria-hidden="true" className="w-full h-full bg-[#010103]" />}
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              pulseRef.current = 1.0;
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-semibold cursor-pointer transition-colors bg-[#07090f]/90 hover:bg-white/[0.12] border-white/[0.14] text-white"
          >
            <Waves className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Seismic Wave Pulse</span>
          </button>

          <button
            type="button"
            onClick={() => setCalderaOn((prev) => !prev)}
            aria-pressed={calderaOn}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-semibold cursor-pointer transition-colors ${
              calderaOn
                ? "bg-[#f97316]/25 border-[#f97316]/70 text-[#fdba74]"
                : "bg-[#07090f]/90 border-white/[0.14] text-neutral-300 hover:text-white"
            }`}
          >
            <Gauge className="w-3.5 h-3.5 text-[#f97316]" />
            <span>Caldera Heat: {calderaOn ? "65%" : "0%"}</span>
          </button>
        </div>
      }
    />
  );
}
