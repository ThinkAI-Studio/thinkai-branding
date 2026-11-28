"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";

interface HeroOcean3DCanvasProps {
  className?: string;
  onRipple?: (count: number) => void;
}

const MAX_RIPPLES = 6;

const OCEAN_VERTEX_SHADER = `
  uniform float u_time;
  uniform vec2 u_mouse3D;
  uniform float u_mouseStrength;
  uniform vec4 u_ripples[6];

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying float vRippleEnergy;

  float sampleOcean(vec2 xz, float t, out float rippleEnergy) {
    // 4 directional Gerstner-like wave octaves
    float w1 = sin(xz.x * 0.42 + xz.y * 0.24 + t * 1.15) * 0.28;
    float w2 = sin(xz.x * -0.31 + xz.y * 0.56 - t * 0.92) * 0.19;
    float w3 = cos(xz.x * 0.85 + xz.y * 0.62 + t * 1.55) * 0.09;
    float w4 = sin(xz.x * 1.65 - xz.y * 1.25 - t * 2.10) * 0.045;
    float h = w1 + w2 + w3 + w4;

    // Real-time pointer wake in 3D world space
    float mDist = length(xz - u_mouse3D);
    float wake = exp(-mDist * 0.42) * sin(mDist * 2.8 - t * 5.2) * 0.34 * u_mouseStrength;
    h += wake;

    float rSum = 0.0;
    float rEnergy = abs(wake) * 1.4;
    for (int i = 0; i < 6; i++) {
      vec4 rp = u_ripples[i];
      if (rp.w > 0.001) {
        float age = max(0.0, t - rp.z);
        float d = length(xz - rp.xy);
        float front = age * 7.2;
        float band = exp(-pow(d - front, 2.0) * 0.45);
        float decay = exp(-age * 0.95) * exp(-d * 0.085);
        float waveR = sin((d - front) * 3.6) * band * decay * rp.w * 0.58;
        rSum += waveR;
        rEnergy += band * decay * rp.w;
      }
    }

    rippleEnergy = clamp(rEnergy, 0.0, 1.5);
    return h + rSum;
  }

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float rEnergy = 0.0;
    float h = sampleOcean(world.xz, u_time, rEnergy);

    // Finite-difference analytical normal for crisp moonlight specular
    float eps = 0.22;
    float unused = 0.0;
    float hx = sampleOcean(world.xz + vec2(eps, 0.0), u_time, unused);
    float hz = sampleOcean(world.xz + vec2(0.0, eps), u_time, unused);
    vec3 n = normalize(vec3(h - hx, eps, h - hz));

    world.y += h;
    vWorldPos = world.xyz;
    vNormal = n;
    vCrest = clamp((h + 0.35) * 0.85, 0.0, 1.0);
    vRippleEnergy = rEnergy;

    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const OCEAN_FRAGMENT_SHADER = `
  uniform vec3 u_cameraPos;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying float vRippleEnergy;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(u_cameraPos - vWorldPos);
    vec3 L = normalize(vec3(0.06, 0.34, -0.93)); // Low moon above ocean horizon
    vec3 H = normalize(L + V);

    // Fresnel + Beer-Lambert ocean depth palette
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    float spec = pow(max(dot(N, H), 0.0), 52.0);
    float broadSpec = pow(max(dot(N, H), 0.0), 12.0);

    vec3 obsidian = vec3(0.012, 0.012, 0.020);     // #030305
    vec3 adriatic = vec3(0.024, 0.095, 0.165);     // Deep Adriatic
    vec3 sapphire = vec3(0.161, 0.522, 0.722);     // #2985b8 Venice Sapphire
    vec3 cyan = vec3(0.220, 0.741, 0.973);         // #38bdf8 Glacier Cyan
    vec3 seafoam = vec3(0.910, 0.965, 1.000);      // #e8f6ff Lunar Seafoam

    // Bathymetric wireframe contour lines
    vec2 grid = abs(fract(vWorldPos.xz * 0.55 - 0.5) - 0.5) / fwidth(vWorldPos.xz * 0.55);
    float gridLine = 1.0 - min(min(grid.x, grid.y), 1.0);

    vec3 col = mix(obsidian, adriatic, clamp(vCrest * 0.72 + fresnel * 0.45, 0.0, 1.0));
    col += sapphire * (fresnel * 0.52 + broadSpec * 0.38);
    col += cyan * (gridLine * (0.06 + vCrest * 0.14 + vRippleEnergy * 0.32));
    col += cyan * (vRippleEnergy * 0.42);
    col += seafoam * (spec * 0.85 + pow(vRippleEnergy, 1.6) * 0.25);

    // Smooth radial + depth fog into #030305 so hero copy stays crisp
    float dist = length(vWorldPos.xz - vec2(0.0, 2.0));
    float horizonFade = smoothstep(23.0, 7.5, dist);
    float leftTextMask = smoothstep(-14.0, -2.5, vWorldPos.x);
    float alpha = clamp(horizonFade * (0.58 + 0.42 * leftTextMask), 0.0, 0.95);

    col = mix(obsidian, col, horizonFade);
    gl_FragColor = vec4(col, alpha);
  }
`;

const CREST_VERTEX_SHADER = `
  uniform float u_time;
  uniform vec2 u_mouse3D;
  uniform float u_mouseStrength;
  uniform vec4 u_ripples[6];
  varying float vGlow;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec2 xz = world.xz;

    float w1 = sin(xz.x * 0.42 + xz.y * 0.24 + u_time * 1.15) * 0.28;
    float w2 = sin(xz.x * -0.31 + xz.y * 0.56 - u_time * 0.92) * 0.19;
    float w3 = cos(xz.x * 0.85 + xz.y * 0.62 + u_time * 1.55) * 0.09;
    float h = w1 + w2 + w3;

    float mDist = length(xz - u_mouse3D);
    float wake = exp(-mDist * 0.42) * sin(mDist * 2.8 - u_time * 5.2) * 0.34 * u_mouseStrength;
    h += wake;

    float rEnergy = exp(-mDist * 0.5) * u_mouseStrength;
    for (int i = 0; i < 6; i++) {
      vec4 rp = u_ripples[i];
      if (rp.w > 0.001) {
        float age = max(0.0, u_time - rp.z);
        float d = length(xz - rp.xy);
        float front = age * 7.2;
        float band = exp(-pow(d - front, 2.0) * 0.45);
        float decay = exp(-age * 0.95) * exp(-d * 0.085);
        h += sin((d - front) * 3.6) * band * decay * rp.w * 0.58;
        rEnergy += band * decay * rp.w;
      }
    }

    world.y += h + 0.03;
    vGlow = clamp((h - 0.12) * 1.35 + rEnergy * 0.9, 0.0, 1.0);

    vec4 mvPos = viewMatrix * world;
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((16.0 / max(1.0, -mvPos.z)) * (0.7 + vGlow * 1.5), 1.5, 6.5);
  }
`;

const CREST_FRAGMENT_SHADER = `
  varying float vGlow;
  void main() {
    if (vGlow < 0.08) discard;
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r2 = dot(cxy, cxy);
    if (r2 > 1.0) discard;
    float alpha = (1.0 - r2) * vGlow * 0.72;
    vec3 col = mix(vec3(0.220, 0.741, 0.973), vec3(0.910, 0.965, 1.000), vGlow);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Interactive 3D Ocean WebGL background for the ThinkAI Studio Hero.
 * Features PerspectiveCamera depth, 4-octave Gerstner waves, raycast pointer wake,
 * click/drag shockwave ripple ring buffer, and GPU-safe IntersectionObserver auto-pause.
 */
export function HeroOcean3DCanvas({ className = "", onRipple }: HeroOcean3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onRippleRef = useRef(onRipple);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    onRippleRef.current = onRipple;
  }, [onRipple]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReduced) return;

    let disposed = false;
    let rafId = 0;
    let isVisible = true;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = container.getBoundingClientRect();
      const initW = Math.max(1, Math.floor(rect.width || window.innerWidth));
      const initH = Math.max(1, Math.floor(rect.height || window.innerHeight));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, initW / initH, 0.1, 120);
      camera.position.set(0, 4.2, 11.4);
      camera.lookAt(0, -0.45, -7.5);

      renderer = new THREE.WebGLRenderer({
        antialias: !isCoarse,
        powerPreference: "high-performance",
        alpha: true,
      });
      renderer.setPixelRatio(dpr);
      renderer.setSize(initW, initH, false);
      renderer.setClearColor(0x030305, 0);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      const rippleSlots = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0));
      let rippleIndex = 0;
      let rippleTotal = 0;

      const uniforms = {
        u_time: { value: 0 },
        u_cameraPos: { value: camera.position.clone() },
        u_mouse3D: { value: new THREE.Vector2(0, 0) },
        u_mouseStrength: { value: 0 },
        u_ripples: { value: rippleSlots },
      };

      const segs = isCoarse ? 64 : 120;
      const planeGeo = new THREE.PlaneGeometry(46, 46, segs, segs);
      planeGeo.rotateX(-Math.PI / 2);

      const oceanMat = new THREE.ShaderMaterial({
        vertexShader: OCEAN_VERTEX_SHADER,
        fragmentShader: OCEAN_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: true,
      });
      const oceanMesh = new THREE.Mesh(planeGeo, oceanMat);
      scene.add(oceanMesh);

      const ptSegs = isCoarse ? 24 : 42;
      const crestGeo = new THREE.PlaneGeometry(40, 38, ptSegs, ptSegs);
      crestGeo.rotateX(-Math.PI / 2);
      const crestMat = new THREE.ShaderMaterial({
        vertexShader: CREST_VERTEX_SHADER,
        fragmentShader: CREST_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const crestPoints = new THREE.Points(crestGeo, crestMat);
      scene.add(crestPoints);

      const raycaster = new THREE.Raycaster();
      const waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const ndc = new THREE.Vector2();
      const hitPoint = new THREE.Vector3();

      let targetCamX = 0;
      let targetCamY = 4.2;
      let targetMouseStrength = 0;
      let isPointerDown = false;
      let lastDragRipple = 0;
      const startTime = performance.now();

      const updateRaycast = (clientX: number, clientY: number) => {
        const bounds = container.getBoundingClientRect();
        if (bounds.width <= 0 || bounds.height <= 0) return false;
        ndc.x = ((clientX - bounds.left) / bounds.width) * 2 - 1;
        ndc.y = -((clientY - bounds.top) / bounds.height) * 2 + 1;
        targetCamX = ndc.x * 1.35;
        targetCamY = 4.2 + ndc.y * 0.42;

        raycaster.setFromCamera(ndc, camera);
        const hit = raycaster.ray.intersectPlane(waterPlane, hitPoint);
        if (hit) {
          uniforms.u_mouse3D.value.set(
            THREE.MathUtils.clamp(hit.x, -22, 22),
            THREE.MathUtils.clamp(hit.z, -22, 22)
          );
          targetMouseStrength = 1;
          return true;
        }
        return false;
      };

      const spawnRipple = (clientX: number, clientY: number, strength = 1.0) => {
        if (!updateRaycast(clientX, clientY)) return;
        const elapsed = (performance.now() - startTime) * 0.001;
        rippleSlots[rippleIndex].set(
          uniforms.u_mouse3D.value.x,
          uniforms.u_mouse3D.value.y,
          elapsed,
          strength
        );
        rippleIndex = (rippleIndex + 1) % MAX_RIPPLES;
        rippleTotal += 1;
        onRippleRef.current?.(rippleTotal);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!isVisible) return;
        updateRaycast(e.clientX, e.clientY);
        if (isPointerDown) {
          const now = performance.now();
          if (now - lastDragRipple > 160) {
            lastDragRipple = now;
            spawnRipple(e.clientX, e.clientY, 0.85);
          }
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        if (!isVisible) return;
        const bounds = container.getBoundingClientRect();
        if (e.clientY > bounds.bottom || e.clientY < bounds.top) return;
        isPointerDown = true;
        lastDragRipple = performance.now();
        spawnRipple(e.clientX, e.clientY, 1.0);
      };

      const onPointerUp = () => {
        isPointerDown = false;
      };

      const onPointerLeave = () => {
        isPointerDown = false;
        targetMouseStrength = 0;
        targetCamX = 0;
        targetCamY = 4.2;
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      document.addEventListener("mouseleave", onPointerLeave, { passive: true });

      const onResize = () => {
        if (!renderer) return;
        const r = container.getBoundingClientRect();
        const w = Math.max(1, Math.floor(r.width));
        const h = Math.max(1, Math.floor(r.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(container);

      const onVisibility = () => {
        if (document.hidden) {
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        } else if (isVisible && !rafId) {
          rafId = window.requestAnimationFrame(renderLoop);
        }
      };
      document.addEventListener("visibilitychange", onVisibility);

      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (!isVisible && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          } else if (isVisible && !document.hidden && !rafId) {
            rafId = window.requestAnimationFrame(renderLoop);
          }
        },
        { threshold: 0.01 }
      );
      io.observe(container);

      const onContextLost = (ev: Event) => {
        ev.preventDefault();
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);

      const renderLoop = (now: number) => {
        rafId = 0;
        if (disposed || !isVisible || document.hidden || !renderer) return;

        uniforms.u_time.value = (now - startTime) * 0.001;
        uniforms.u_mouseStrength.value += (targetMouseStrength - uniforms.u_mouseStrength.value) * 0.08;
        camera.position.x += (targetCamX - camera.position.x) * 0.05;
        camera.position.y += (targetCamY - camera.position.y) * 0.05;
        camera.lookAt(0, -0.45, -7.5);
        uniforms.u_cameraPos.value.copy(camera.position);

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(renderLoop);
      };

      rafId = window.requestAnimationFrame(renderLoop);

      return () => {
        disposed = true;
        if (rafId) window.cancelAnimationFrame(rafId);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerup", onPointerUp);
        document.removeEventListener("mouseleave", onPointerLeave);
        if (renderer) {
          renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
        planeGeo.dispose();
        oceanMat.dispose();
        crestGeo.dispose();
        crestMat.dispose();
      };
    } catch {
      return;
    }
  }, [prefersReduced]);

  return (
    <div
      ref={containerRef}
      data-testid="hero-ocean-3d-canvas"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Static Deep Ocean ambient fallback (serves reduced-motion & WebGL fallback) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(52% 48% at 58% 68%, rgba(41, 133, 184, 0.24), rgba(6, 26, 44, 0.14) 52%, transparent 80%), radial-gradient(24% 48% at 62% 24%, rgba(232, 246, 255, 0.08), transparent 75%)",
        }}
      />
      {/* Seamless Obsidian top/bottom fade into adjacent structural sections */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(3,3,5,0.58) 0%, transparent 22%, transparent 76%, #030305 100%)",
        }}
      />
    </div>
  );
}
