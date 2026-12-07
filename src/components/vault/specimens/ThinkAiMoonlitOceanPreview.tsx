"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { Waves } from "@/components/tai-ui/icons";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const MAX_RIPPLES = 6;

const OCEAN_VERTEX_SHADER = `
  uniform float u_time;
  uniform vec2 u_mouse3D;
  uniform float u_mouseStrength;
  uniform vec4 u_ripples[6];

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vWaveHeight;
  varying float vDisturbance;

  float gerstnerWave(vec2 xz, vec2 dir, float freq, float speed, float amp, float steepness, float t) {
    float phase = dot(xz, dir) * freq + t * speed;
    float s = sin(phase) * 0.5 + 0.5;
    return (pow(s, steepness) * 2.0 - 1.0) * amp;
  }

  float sampleOcean(vec2 xz, float t, out float disturbance) {
    float h = 0.0;
    h += gerstnerWave(xz, normalize(vec2(0.82, 0.57)),  0.34, 1.05, 0.24, 1.45, t);
    h += gerstnerWave(xz, normalize(vec2(-0.64, 0.77)), 0.46, 0.88, 0.17, 1.35, t);
    h += gerstnerWave(xz, normalize(vec2(0.35, -0.94)), 0.72, 1.32, 0.09, 1.25, t);
    h += gerstnerWave(xz, normalize(vec2(-0.91, -0.41)),1.08, 1.55, 0.055,1.20, t);
    h += gerstnerWave(xz, normalize(vec2(0.18, 0.98)),  1.62, 1.85, 0.028,1.15, t);
    h += gerstnerWave(xz, normalize(vec2(-0.48, 0.88)), 2.25, 2.20, 0.016,1.10, t);

    float mDist = length(xz - u_mouse3D);
    float wakeEnv = exp(-mDist * 0.48);
    h += wakeEnv * sin(mDist * 2.4 - t * 4.4) * 0.18 * u_mouseStrength;

    float rSum = 0.0;
    float rEnergy = wakeEnv * 0.55 * u_mouseStrength;
    for (int i = 0; i < 6; i++) {
      vec4 rp = u_ripples[i];
      if (rp.w > 0.001) {
        float age = max(0.0, t - rp.z);
        float d = length(xz - rp.xy);
        float front = age * 6.4;
        float band = exp(-pow(d - front, 2.0) * 0.22);
        float decay = exp(-age * 0.85) * exp(-d * 0.09);
        rSum += sin((d - front) * 2.6) * band * decay * rp.w * 0.26;
        rEnergy += band * decay * rp.w;
      }
    }

    disturbance = clamp(rEnergy, 0.0, 1.2);
    return h + rSum;
  }

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float disturbance = 0.0;
    float h = sampleOcean(world.xz, u_time, disturbance);

    float eps = 0.20;
    float unused = 0.0;
    float hx = sampleOcean(world.xz + vec2(eps, 0.0), u_time, unused);
    float hz = sampleOcean(world.xz + vec2(0.0, eps), u_time, unused);
    vec3 n = normalize(vec3(h - hx, eps, h - hz));

    world.y += h;
    vWorldPos = world.xyz;
    vNormal = n;
    vWaveHeight = h;
    vDisturbance = disturbance;

    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const OCEAN_FRAGMENT_SHADER = `
  uniform float u_time;
  uniform vec3 u_cameraPos;
  uniform vec2 u_mouse3D;
  uniform float u_mouseStrength;
  uniform vec4 u_ripples[6];

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vWaveHeight;
  varying float vDisturbance;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float waterFbm(vec2 p, float t) {
    float v = 0.0;
    v += 0.55 * valueNoise(p * 1.45 + vec2(t * 0.28, -t * 0.19));
    v += 0.30 * valueNoise(p * 3.10 + vec2(-t * 0.34, t * 0.25));
    v += 0.15 * valueNoise(p * 6.40 + vec2(t * 0.42, t * 0.31));
    return v;
  }

  float rippleHeightField(vec2 xz, float t) {
    float r = waterFbm(xz * 0.72, t) * 0.18;
    float mDist = length(xz - u_mouse3D);
    r += exp(-mDist * 0.52) * sin(mDist * 4.2 - t * 5.0) * 0.08 * u_mouseStrength;

    for (int i = 0; i < 6; i++) {
      vec4 rp = u_ripples[i];
      if (rp.w > 0.001) {
        float age = max(0.0, t - rp.z);
        float d = length(xz - rp.xy);
        float front = age * 6.4;
        float band = exp(-pow(d - front, 2.0) * 0.28);
        float decay = exp(-age * 0.9) * exp(-d * 0.09);
        r += sin((d - front) * 4.8) * band * decay * rp.w * 0.09;
      }
    }
    return r;
  }

  void main() {
    vec2 xz = vWorldPos.xz;
    float eps = 0.08;
    float rc = rippleHeightField(xz, u_time);
    float rx = rippleHeightField(xz + vec2(eps, 0.0), u_time);
    float rz = rippleHeightField(xz + vec2(0.0, eps), u_time);
    vec3 microN = normalize(vec3(rc - rx, eps * 1.4, rc - rz));
    vec3 N = normalize(vNormal + vec3(microN.x * 0.72, 0.0, microN.z * 0.72));

    vec3 V = normalize(u_cameraPos - vWorldPos);
    vec3 L = normalize(vec3(0.08, 0.28, -0.95));
    vec3 H = normalize(L + V);

    float NdotV = max(dot(N, V), 0.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 4.5);

    vec3 abyssalTrough = vec3(0.008, 0.022, 0.042);
    vec3 oceanBody     = vec3(0.020, 0.098, 0.168);
    vec3 sssTeal       = vec3(0.065, 0.345, 0.495);
    vec3 nightSky      = vec3(0.055, 0.145, 0.235);
    vec3 seafoam       = vec3(0.910, 0.965, 1.000);
    vec3 moonSheen     = vec3(0.490, 0.827, 0.988);

    float crestFactor = smoothstep(-0.22, 0.38, vWaveHeight);
    vec3 waterCol = mix(abyssalTrough, oceanBody, crestFactor * 0.85);

    float sss = pow(max(dot(V, -L + N * 0.45), 0.0), 3.0) * smoothstep(0.02, 0.40, vWaveHeight);
    waterCol += sssTeal * (sss * 0.55 + vDisturbance * 0.14);

    vec3 col = mix(waterCol, nightSky, clamp(fresnel * 0.82, 0.0, 0.88));

    float NdotH = max(dot(N, H), 0.0);
    float crispGlitter = pow(NdotH, 220.0);
    float softGlitter  = pow(NdotH, 26.0);
    col += moonSheen * (softGlitter * (0.28 + vDisturbance * 0.16));
    col += seafoam   * (crispGlitter * 1.15);

    float foamNoise = waterFbm(xz * 1.35 + vec2(u_time * 0.12), u_time);
    float crestMask = smoothstep(0.24, 0.48, vWaveHeight + vDisturbance * 0.22);
    float foam = smoothstep(0.54, 0.84, foamNoise * (0.65 + crestMask * 0.85)) * crestMask;
    col = mix(col, seafoam, clamp(foam * 0.32, 0.0, 0.38));

    float dist = length(xz - vec2(0.0, 2.2));
    float horizonFade = smoothstep(23.5, 6.8, dist);
    vec3 obsidian = vec3(0.012, 0.012, 0.020);
    col = mix(obsidian, col, horizonFade);

    gl_FragColor = vec4(col, clamp(horizonFade * 0.96, 0.0, 0.96));
  }
`;

export function ThinkAiMoonlitOceanPreview({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const prefersReduced = useReducedMotion() === true;
  const shouldAnimate = animate && !prefersReduced;
  const containerRef = useRef<HTMLDivElement>(null);
  const pulseTriggerRef = useRef<(() => void) | null>(null);
  const [rippleCount, setRippleCount] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let planeGeo: THREE.PlaneGeometry | null = null;
    let oceanMat: THREE.ShaderMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;

    try {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const rect = container.getBoundingClientRect();
      const initW = Math.max(1, Math.floor(rect.width || window.innerWidth));
      const initH = Math.max(1, Math.floor(rect.height || window.innerHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(46, initW / initH, 0.1, 120);
      camera.position.set(0, 3.8, 11.2);
      camera.lookAt(0, -0.45, -7.5);

      renderer = new THREE.WebGLRenderer({
        antialias: !isCoarse,
        powerPreference: "high-performance",
        alpha: true,
      });
      renderer.setPixelRatio(dpr);
      renderer.setSize(initW, initH, false);
      renderer.setClearColor(0x030305, 1);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      const rippleSlots = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0));
      let rippleIdx = 0;
      const uniforms = {
        u_time: { value: 1.2 },
        u_cameraPos: { value: camera.position.clone() },
        u_mouse3D: { value: new THREE.Vector2(0, 0) },
        u_mouseStrength: { value: 0 },
        u_ripples: { value: rippleSlots },
      };

      const segs = isCoarse ? 64 : 112;
      planeGeo = new THREE.PlaneGeometry(46, 46, segs, segs);
      planeGeo.rotateX(-Math.PI / 2);
      oceanMat = new THREE.ShaderMaterial({
        vertexShader: OCEAN_VERTEX_SHADER,
        fragmentShader: OCEAN_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: true,
      });
      scene.add(new THREE.Mesh(planeGeo, oceanMat));

      const raycaster = new THREE.Raycaster();
      const waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const ndc = new THREE.Vector2();
      const hitPoint = new THREE.Vector3();
      let targetCamX = 0;
      let targetCamY = 3.8;
      let targetMouseStrength = 0;
      const startTime = performance.now();

      const triggerCenterRipple = () => {
        const elapsed = shouldAnimate ? (performance.now() - startTime) * 0.001 + 1.2 : 1.2;
        rippleSlots[rippleIdx].set(0, -1.5, elapsed, 1.15);
        rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
        setRippleCount((c) => c + 1);
      };
      pulseTriggerRef.current = triggerCenterRipple;

      const onPointerMove = (e: PointerEvent) => {
        if (!shouldAnimate) return;
        const bw = Math.max(1, window.innerWidth);
        const bh = Math.max(1, window.innerHeight);
        ndc.x = (e.clientX / bw) * 2 - 1;
        ndc.y = -(e.clientY / bh) * 2 + 1;
        targetCamX = ndc.x * 1.25;
        targetCamY = 3.8 + ndc.y * 0.36;
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(waterPlane, hitPoint)) {
          uniforms.u_mouse3D.value.set(
            THREE.MathUtils.clamp(hitPoint.x, -22, 22),
            THREE.MathUtils.clamp(hitPoint.z, -22, 22)
          );
          targetMouseStrength = 1;
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        const bw = Math.max(1, window.innerWidth);
        const bh = Math.max(1, window.innerHeight);
        ndc.x = (e.clientX / bw) * 2 - 1;
        ndc.y = -(e.clientY / bh) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(waterPlane, hitPoint)) {
          const elapsed = (performance.now() - startTime) * 0.001 + 1.2;
          rippleSlots[rippleIdx].set(
            THREE.MathUtils.clamp(hitPoint.x, -22, 22),
            THREE.MathUtils.clamp(hitPoint.z, -22, 22),
            elapsed,
            1.1
          );
          rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
          setRippleCount((c) => c + 1);
        }
      };

      const onPointerLeave = () => {
        targetCamX = 0;
        targetCamY = 3.8;
        targetMouseStrength = 0;
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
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

      const renderFrame = (now: number) => {
        if (disposed || !renderer) return;
        if (!document.hidden) {
          if (shouldAnimate) {
            uniforms.u_time.value = Math.max(0, (now - startTime) * 0.001) + 1.2;
            camera.position.x += (targetCamX - camera.position.x) * 0.06;
            camera.position.y += (targetCamY - camera.position.y) * 0.06;
            camera.lookAt(0, -0.45, -7.5);
            uniforms.u_cameraPos.value.copy(camera.position);
            uniforms.u_mouseStrength.value += (targetMouseStrength - uniforms.u_mouseStrength.value) * 0.08;
            targetMouseStrength *= 0.96;
          }
          renderer.render(scene, camera);
        }
        rafId = window.requestAnimationFrame(renderFrame);
      };
      rafId = window.requestAnimationFrame(renderFrame);

      return () => {
        disposed = true;
        pulseTriggerRef.current = null;
        window.cancelAnimationFrame(rafId);
        resizeObserver?.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerleave", onPointerLeave);
        planeGeo?.dispose();
        oceanMat?.dispose();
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
      slug="thinkai-moonlit-3d-ocean"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={<div ref={containerRef} aria-hidden="true" className="w-full h-full bg-[#030305]" />}
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => pulseTriggerRef.current?.()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#07090f]/90 hover:bg-white/[0.14] border border-white/[0.14] text-white font-semibold cursor-pointer transition-colors"
          >
            <Waves className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Send Swell Ripple</span>
          </button>
          <span className="px-3 py-2 rounded-xl bg-[#07090f]/85 border border-white/[0.1] text-[#7dd3fc] tai-tabular">
            RIPPLES: {String(rippleCount).padStart(2, "0")}
          </span>
        </div>
      }
    />
  );
}
