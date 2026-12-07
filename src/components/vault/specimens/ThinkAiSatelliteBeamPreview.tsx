"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { Crosshair, Gauge } from "@/components/tai-ui/icons";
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

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm2(vec2 p) {
    return 0.65 * valueNoise(p) + 0.35 * valueNoise(p * 2.07 + vec2(4.3, 9.1));
  }

  void main() {
    vec2 uv = vec2(gl_FragCoord.x / max(1.0, u_res.x), 1.0 - gl_FragCoord.y / max(1.0, u_res.y));
    float aspect = u_res.x / max(1.0, u_res.y);
    vec2 curPos = vec2(uv.x * aspect, uv.y);

    // 1. LEO Deep Space + Crisp Pinpoint Stars + Curved Planetary Horizon Limb
    vec3 bgCol = mix(vec3(0.008, 0.012, 0.024), vec3(0.002, 0.003, 0.006), uv.y);
    vec3 colCyan = vec3(0.220, 0.741, 0.973);
    vec3 colCore = vec3(0.955, 0.985, 1.000);
    vec3 colMagma = vec3(0.976, 0.451, 0.086);

    // Subtle multi-scale pinpoint starfield in upper orbital hemisphere
    float starMaskHorizon = 1.0 - smoothstep(0.55, 0.92, uv.y);
    vec2 sGrid = floor(uv * vec2(aspect * 115.0, 115.0));
    vec2 sFrac = fract(uv * vec2(aspect * 115.0, 115.0)) - 0.5;
    float sRand = hash21(sGrid);
    if (sRand > 0.986) {
      float starDist = length(sFrac);
      float twinkle = 0.65 + 0.35 * sin(u_time * 1.4 + sRand * 48.0);
      float starDot = exp(-starDist * starDist * 42.0) * twinkle * starMaskHorizon;
      bgCol += mix(colCore, colCyan, fract(sRand * 21.7)) * starDot * 0.72;
    }

    // Subtle curved planetary limb glow along bottom edge
    float limbCurve = 0.96 + 0.14 * pow(abs(uv.x - 0.5) * 2.0, 2.0);
    float limbDist = abs(uv.y - limbCurve);
    float limbBand = exp(-limbDist * 26.0) * smoothstep(0.68, 0.98, uv.y);
    bgCol += vec3(0.032, 0.125, 0.228) * smoothstep(0.72, 1.0, uv.y);
    bgCol += colCyan * limbBand * 0.28;

    // 2. Spacecraft Placement anchored cleanly below hero CTAs
    float satCx = 0.50;
    float satCy = 0.70;
    float satSizeY = 0.36;
    float satSizeX = satSizeY / max(0.5, aspect);
    float apY = satCy + satSizeY * 0.19;

    // Subtle circular orbital telemetry rings around spacecraft center
    vec2 satPos = vec2(satCx * aspect, satCy);
    float dOrbit = distance(curPos, satPos);
    float ring1 = exp(-pow(abs(dOrbit - 0.22) * 260.0, 2.0));
    float ring2 = exp(-pow(abs(dOrbit - 0.31) * 320.0, 2.0));
    bgCol += colCyan * (ring1 * 0.12 + ring2 * 0.06);

    // 3. Silky Volumetric Ion Beam (continuous FBM striations, zero pixelated blocks)
    float absDx = abs(uv.x - satCx);
    float beamOn = smoothstep(apY - 0.015, apY + 0.035, uv.y);
    float scaleW = 1.0 + u_overcharge * 0.55;
    float core = exp(-pow(absDx / (0.0075 * scaleW), 2.0));
    float sheath = clamp((0.022 * scaleW) / (absDx + 0.014), 0.0, 1.0);
    float halo = exp(-pow(absDx / (0.095 + u_overcharge * 0.035), 2.0));

    float striation = 0.84 + 0.16 * fbm2(vec2(absDx * 44.0, uv.y * 10.0 - u_time * 5.2));
    vec3 beamTint = mix(colCyan, colMagma, u_overcharge * 0.65);

    vec2 apPos = vec2(satCx * aspect, apY);
    float dAp = distance(curPos, apPos);
    float muzzle = exp(-dAp * 11.5) * (0.42 + u_burst * 1.25);
    float burstRing = u_burst > 0.01
      ? exp(-pow((dAp - (1.0 - u_burst) * 0.42) * 65.0, 2.0)) * u_burst * 0.65
      : 0.0;

    bgCol += beamTint * halo * 0.42 * beamOn * striation;
    bgCol += mix(colCyan, colCore, 0.35) * pow(sheath, 1.45) * 0.88 * beamOn * striation;
    bgCol += colCore * core * 1.24 * beamOn;
    bgCol += mix(colCore, beamTint, 0.35) * muzzle;
    bgCol += colCyan * burstRing;

    // 4. Crisp PBR Satellite Compositing
    float rx = (uv.x - satCx) / satSizeX + 0.5;
    float ry = (uv.y - satCy) / satSizeY + 0.5;
    if (rx > 0.0 && rx < 1.0 && ry > 0.0 && ry < 1.0) {
      vec4 sat = texture2D(u_sat_tex, vec2(rx, 1.0 - ry));
      float a = smoothstep(0.06, 0.90, sat.a);
      if (a > 0.01) {
        vec3 hull = sat.rgb;
        float rim = smoothstep(0.06, 0.42, a) * (1.0 - smoothstep(0.55, 0.95, a));
        hull += colCyan * rim * 0.24;
        bgCol = mix(bgCol, hull, a);
      }
    }

    gl_FragColor = vec4(clamp(bgCol, 0.0, 1.0), 1.0);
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
  const burstRef = useRef(0.55);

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
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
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

      // Balanced studio orbital lighting (dish keeps highlight detail, Kapton gold gleams)
      satScene.add(new THREE.HemisphereLight(0xcbd5e1, 0x0b1628, 1.35));
      const key = new THREE.DirectionalLight(0xfff1d6, 2.3);
      key.position.set(4.2, 4.8, 3.8);
      satScene.add(key);
      const goldRim = new THREE.DirectionalLight(0xf5d47a, 1.8);
      goldRim.position.set(-3.8, 2.6, -3.5);
      satScene.add(goldRim);
      const frontFill = new THREE.DirectionalLight(0x93c5fd, 1.9);
      frontFill.position.set(-2.6, 1.8, 5.4);
      satScene.add(frontFill);
      const ionBounce = new THREE.DirectionalLight(0x38bdf8, 2.6);
      ionBounce.position.set(0.0, -4.2, 2.6);
      satScene.add(ionBounce);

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
        u_burst: { value: 0.55 },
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
            burstRef.current = Math.max(0, burstRef.current - dt * 1.45);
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
      background={<div ref={containerRef} aria-hidden="true" className="w-full h-full bg-[#02040a]" />}
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              burstRef.current = 1.0;
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#07090f]/92 hover:bg-[#121926] border border-white/[0.18] text-white font-semibold cursor-pointer transition-colors backdrop-blur-md"
          >
            <Crosshair className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Pulse</span>
          </button>
          <button
            type="button"
            onClick={() => setOverchargeOn((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-semibold cursor-pointer transition-colors backdrop-blur-md ${
              overchargeOn
                ? "bg-[#2a1207]/92 border-[#f97316]/65 text-orange-200"
                : "bg-[#07090f]/92 hover:bg-[#121926] border-white/[0.18] text-neutral-300 hover:text-white"
            }`}
          >
            <Gauge className="w-3.5 h-3.5 text-[#f97316]" />
            <span>Overcharge: {overchargeOn ? "ON" : "OFF"}</span>
          </button>
        </div>
      }
    />
  );
}
