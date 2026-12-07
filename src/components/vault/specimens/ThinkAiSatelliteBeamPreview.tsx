"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { Crosshair } from "@/components/tai-ui/icons";
import { buildRealisticOrbitalSatellite } from "@/components/tai-ui/orbital-satellite-model";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const PREVIEW_BEAM_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const PREVIEW_BEAM_FRAG = `
  uniform float u_time;
  uniform vec2 u_res;
  uniform float u_overcharge;
  uniform float u_burst;
  uniform sampler2D u_sat_tex;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = vec2(gl_FragCoord.x / max(1.0, u_res.x), 1.0 - gl_FragCoord.y / max(1.0, u_res.y));
    float aspect = u_res.x / max(1.0, u_res.y);

    vec3 bgCol = vec3(0.004, 0.004, 0.010);
    vec3 colCyan = vec3(0.220, 0.741, 0.973);
    vec3 colCore = vec3(0.955, 0.985, 1.000);
    vec3 colMagma = vec3(0.976, 0.451, 0.086);

    float satCx = 0.50;
    float satCy = 0.62;
    float satSizeY = 0.44;
    float satSizeX = satSizeY / max(0.5, aspect);
    float apY = satCy + satSizeY * 0.23;

    // Centered vertical scaled-up ion beam below collimator aperture
    float absDx = abs(uv.x - satCx);
    float beamOn = smoothstep(apY - 0.02, apY + 0.04, uv.y);
    float scaleW = 1.0 + u_overcharge * 0.65;
    float core = exp(-pow(absDx / (0.012 * scaleW), 2.0));
    float sheath = clamp((0.028 * scaleW) / (absDx + 0.015), 0.0, 1.0);
    float halo = exp(-pow(absDx / (0.12 + u_overcharge * 0.04), 2.0));

    float striation = 0.8 + 0.2 * sin(uv.y * 42.0 - u_time * 18.0 + hash21(floor(uv * 90.0)) * 3.14);
    vec3 beamTint = mix(colCyan, colMagma, u_overcharge * 0.65);

    vec2 apPos = vec2(satCx * aspect, apY);
    vec2 curPos = vec2(uv.x * aspect, uv.y);
    float dAp = distance(curPos, apPos);
    float muzzle = exp(-dAp * 9.5) * (0.45 + u_burst * 1.4);

    bgCol += beamTint * halo * 0.45 * beamOn * striation;
    bgCol += mix(colCyan, colCore, 0.35) * pow(sheath, 1.35) * 0.92 * beamOn * striation;
    bgCol += colCore * core * 1.28 * beamOn;
    bgCol += colCore * muzzle;

    // Crisp PBR Satellite compositing at center
    float rx = (uv.x - satCx) / satSizeX + 0.5;
    float ry = (uv.y - satCy) / satSizeY + 0.5;
    if (rx > 0.0 && rx < 1.0 && ry > 0.0 && ry < 1.0) {
      vec4 sat = texture2D(u_sat_tex, vec2(rx, 1.0 - ry));
      float a = smoothstep(0.06, 0.90, sat.a);
      if (a > 0.01) {
        vec3 hull = sat.rgb;
        float rim = smoothstep(0.06, 0.42, a) * (1.0 - smoothstep(0.55, 0.95, a));
        hull += colCyan * rim * 0.28;
        bgCol = mix(bgCol, hull, a);
      }
      vec2 bDist = abs(vec2(rx, ry) - 0.5);
      float inBracket = step(0.455, max(bDist.x, bDist.y)) * step(max(bDist.x, bDist.y), 0.470) * step(0.36, min(bDist.x, bDist.y));
      bgCol = mix(bgCol, colCyan, inBracket * 0.65);
    }

    gl_FragColor = vec4(bgCol, 1.0);
  }
`;

export function ThinkAiSatelliteBeamPreview({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const prefersReduced = useReducedMotion() === true;
  const shouldAnimate = animate && !prefersReduced;
  const containerRef = useRef<HTMLDivElement>(null);

  const [overchargeOn, setOverchargeOn] = useState(false);
  const overchargeRef = useRef(0);
  const burstRef = useRef(0.6);

  useEffect(() => {
    overchargeRef.current = overchargeOn ? 1.0 : 0.0;
  }, [overchargeOn]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let satRT: THREE.WebGLRenderTarget | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const satRig = buildRealisticOrbitalSatellite();

    try {
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      renderer = new THREE.WebGLRenderer({ alpha: false, antialias: false, powerPreference: "high-performance" });
      renderer.autoClear = false;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      satRT = new THREE.WebGLRenderTarget(768, 768, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        type: THREE.UnsignedByteType,
        depthBuffer: true,
        stencilBuffer: false,
        samples: renderer.capabilities.isWebGL2 ? 4 : 0,
      });

      const satScene = new THREE.Scene();
      const satCamera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
      satCamera.position.set(0, 0.44, 4.45);
      satCamera.lookAt(0, -0.06, 0);

      satScene.add(new THREE.HemisphereLight(0xcbd5e1, 0x0f172a, 1.65));
      const key = new THREE.DirectionalLight(0xfff4e0, 4.2);
      key.position.set(4.5, 5.5, 4.2);
      satScene.add(key);
      const frontFill = new THREE.DirectionalLight(0xbae6fd, 2.2);
      frontFill.position.set(-3.2, 2.2, 5.2);
      satScene.add(frontFill);
      const ionBounce = new THREE.DirectionalLight(0x38bdf8, 2.8);
      ionBounce.position.set(-1.5, -4.5, 3.0);
      satScene.add(ionBounce);
      const rim = new THREE.DirectionalLight(0xe0f2fe, 2.4);
      rim.position.set(-3.5, 3.0, -4.5);
      satScene.add(rim);

      const pivot = new THREE.Group();
      pivot.rotation.set(0.18, 0.0, 0.0);
      pivot.add(satRig.group);
      satScene.add(pivot);

      const quadScene = new THREE.Scene();
      const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const uniforms = {
        u_time: { value: 0 },
        u_res: { value: new THREE.Vector2(renderer.domElement.width, renderer.domElement.height) },
        u_overcharge: { value: 0 },
        u_burst: { value: 0.6 },
        u_sat_tex: { value: satRT.texture },
      };
      const quadGeo = new THREE.PlaneGeometry(2, 2);
      const quadMat = new THREE.ShaderMaterial({
        vertexShader: PREVIEW_BEAM_VERT,
        fragmentShader: PREVIEW_BEAM_FRAG,
        uniforms,
        depthTest: false,
        depthWrite: false,
      });
      quadScene.add(new THREE.Mesh(quadGeo, quadMat));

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
        renderer.setSize(nw, nh, false);
        uniforms.u_res.value.set(renderer.domElement.width, renderer.domElement.height);
      });
      resizeObserver.observe(container);

      let lastTs = performance.now();

      const tick = (now: number) => {
        if (disposed || !renderer || !satRT) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        if (!document.hidden) {
          if (shouldAnimate) {
            uniforms.u_time.value += dt;
            uniforms.u_overcharge.value +=
              (overchargeRef.current - uniforms.u_overcharge.value) * Math.min(1, dt * 6);
            burstRef.current = Math.max(0, burstRef.current - dt * 1.8);
            uniforms.u_burst.value = burstRef.current;

            pivot.rotation.y = Math.sin(uniforms.u_time.value * 0.4) * 0.22 + targetMx * 0.45;
            pivot.rotation.x = 0.18 + Math.cos(uniforms.u_time.value * 0.3) * 0.06 + targetMy * 0.16;
          }

          satRig.update(uniforms.u_time.value, 1.0, uniforms.u_overcharge.value, 0.0);

          renderer.setClearColor(0x000000, 0.0);
          renderer.setRenderTarget(satRT);
          renderer.clear();
          renderer.render(satScene, satCamera);

          renderer.setRenderTarget(null);
          renderer.setClearColor(0x010103, 1.0);
          renderer.clear();
          renderer.render(quadScene, orthoCam);
        }

        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(rafId);
        resizeObserver?.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        satRig.dispose();
        satRT?.dispose();
        quadGeo.dispose();
        quadMat.dispose();
        if (renderer) {
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
      };
    } catch {
      satRig.dispose();
      return () => {};
    }
  }, [shouldAnimate]);

  return (
    <DemoWebsiteShell
      slug="thinkai-orbital-satellite-beam"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={<div ref={containerRef} aria-hidden="true" className="w-full h-full bg-[#010103]" />}
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              burstRef.current = 1.0;
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-semibold cursor-pointer transition-colors bg-[#07090f]/90 hover:bg-white/[0.14] border-white/[0.16] text-white"
          >
            <Crosshair className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Pulse</span>
          </button>

          <button
            type="button"
            onClick={() => setOverchargeOn((prev) => !prev)}
            aria-pressed={overchargeOn}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-semibold cursor-pointer transition-colors ${
              overchargeOn
                ? "bg-[#f97316]/25 border-[#f97316]/70 text-[#fdba74]"
                : "bg-[#07090f]/90 border-white/[0.16] text-neutral-300 hover:text-white"
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-[#f97316]" />
            <span>Overcharge: {overchargeOn ? "ON" : "OFF"}</span>
          </button>
        </div>
      }
    />
  );
}
