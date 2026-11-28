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
  varying float vWaveHeight;
  varying float vDisturbance;

  float gerstnerWave(vec2 xz, vec2 dir, float freq, float speed, float amp, float steepness, float t) {
    float phase = dot(xz, dir) * freq + t * speed;
    float s = sin(phase) * 0.5 + 0.5;
    return (pow(s, steepness) * 2.0 - 1.0) * amp;
  }

  float sampleOcean(vec2 xz, float t, out float disturbance) {
    // 6 rotated directional trochoidal swells for organic ocean movement
    float h = 0.0;
    h += gerstnerWave(xz, normalize(vec2(0.82, 0.57)),  0.34, 1.05, 0.24, 1.45, t);
    h += gerstnerWave(xz, normalize(vec2(-0.64, 0.77)), 0.46, 0.88, 0.17, 1.35, t);
    h += gerstnerWave(xz, normalize(vec2(0.35, -0.94)), 0.72, 1.32, 0.09, 1.25, t);
    h += gerstnerWave(xz, normalize(vec2(-0.91, -0.41)),1.08, 1.55, 0.055,1.20, t);
    h += gerstnerWave(xz, normalize(vec2(0.18, 0.98)),  1.62, 1.85, 0.028,1.15, t);
    h += gerstnerWave(xz, normalize(vec2(-0.48, 0.88)), 2.25, 2.20, 0.016,1.10, t);

    // Subtle pointer wake depression + trailing swell in 3D world space
    float mDist = length(xz - u_mouse3D);
    float wakeEnv = exp(-mDist * 0.48);
    float wake = wakeEnv * sin(mDist * 2.4 - t * 4.4) * 0.18 * u_mouseStrength;
    h += wake;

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
        float waveR = sin((d - front) * 2.6) * band * decay * rp.w * 0.26;
        rSum += waveR;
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

    // Finite-difference vertex normal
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

    // Fragment-level capillary normal perturbation for liquid water texture
    float eps = 0.08;
    float rc = rippleHeightField(xz, u_time);
    float rx = rippleHeightField(xz + vec2(eps, 0.0), u_time);
    float rz = rippleHeightField(xz + vec2(0.0, eps), u_time);
    vec3 microN = normalize(vec3(rc - rx, eps * 1.4, rc - rz));
    vec3 N = normalize(vNormal + vec3(microN.x * 0.72, 0.0, microN.z * 0.72));

    vec3 V = normalize(u_cameraPos - vWorldPos);
    vec3 L = normalize(vec3(0.08, 0.28, -0.95)); // Low moon above ocean horizon
    vec3 H = normalize(L + V);

    // Schlick Fresnel for realistic water reflection
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 4.5);

    // Beer-Lambert ocean depth palette
    vec3 abyssalTrough = vec3(0.008, 0.022, 0.042); // Deep night water
    vec3 oceanBody     = vec3(0.020, 0.098, 0.168); // Deep Adriatic
    vec3 sssTeal       = vec3(0.065, 0.345, 0.495); // Subsurface crest scatter
    vec3 nightSky      = vec3(0.055, 0.145, 0.235); // Horizon moonlit sky
    vec3 seafoam       = vec3(0.910, 0.965, 1.000); // #e8f6ff Lunar Seafoam
    vec3 moonSheen     = vec3(0.490, 0.827, 0.988); // #7dd3fc soft sheen

    float crestFactor = smoothstep(-0.22, 0.38, vWaveHeight);
    vec3 waterCol = mix(abyssalTrough, oceanBody, crestFactor * 0.85);

    // Subsurface scattering inside thin moonlit wave crests
    float sss = pow(max(dot(V, -L + N * 0.45), 0.0), 3.0) * smoothstep(0.02, 0.40, vWaveHeight);
    waterCol += sssTeal * (sss * 0.55 + vDisturbance * 0.14);

    // Fresnel night-sky reflection
    vec3 col = mix(waterCol, nightSky, clamp(fresnel * 0.82, 0.0, 0.88));

    // Dual-lobe moonlight glitter path broken by capillary ripples
    float NdotH = max(dot(N, H), 0.0);
    float crispGlitter = pow(NdotH, 220.0);
    float softGlitter  = pow(NdotH, 26.0);
    col += moonSheen * (softGlitter * (0.28 + vDisturbance * 0.16));
    col += seafoam   * (crispGlitter * 1.15);

    // Wispy seafoam on highest crests and subtle ripple edges (never neon)
    float foamNoise = waterFbm(xz * 1.35 + vec2(u_time * 0.12), u_time);
    float crestMask = smoothstep(0.24, 0.48, vWaveHeight + vDisturbance * 0.22);
    float foam = smoothstep(0.54, 0.84, foamNoise * (0.65 + crestMask * 0.85)) * crestMask;
    col = mix(col, seafoam, clamp(foam * 0.32, 0.0, 0.38));

    // Smooth atmospheric fog & left vignette blending seamlessly into #030305
    float dist = length(xz - vec2(0.0, 2.2));
    float horizonFade = smoothstep(23.5, 6.8, dist);
    float leftTextMask = smoothstep(-14.5, -1.5, vWorldPos.x);
    float alpha = clamp(horizonFade * (0.56 + 0.44 * leftTextMask), 0.0, 0.96);

    vec3 obsidian = vec3(0.012, 0.012, 0.020);
    col = mix(obsidian, col, horizonFade);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Photorealistic Moonlit 3D Ocean WebGL background for the ThinkAI Studio Hero.
 * Continuous liquid Gerstner swells, fragment-level capillary normal perturbation,
 * Schlick Fresnel + SSS, raycast pointer wake, and fluid shockwave ripples.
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

      const segs = isCoarse ? 64 : 128;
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

      const raycaster = new THREE.Raycaster();
      const waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const ndc = new THREE.Vector2();
      const hitPoint = new THREE.Vector3();

      let targetCamX = 0;
      let targetCamY = 3.8;
      let targetMouseStrength = 0;
      let isPointerDown = false;
      let lastDragRipple = 0;
      const startTime = performance.now();

      const updateRaycast = (clientX: number, clientY: number) => {
        const bounds = container.getBoundingClientRect();
        if (bounds.width <= 0 || bounds.height <= 0) return false;
        ndc.x = ((clientX - bounds.left) / bounds.width) * 2 - 1;
        ndc.y = -((clientY - bounds.top) / bounds.height) * 2 + 1;
        targetCamX = ndc.x * 1.25;
        targetCamY = 3.8 + ndc.y * 0.36;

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
          if (now - lastDragRipple > 140) {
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
        targetCamY = 3.8;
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
            "radial-gradient(52% 48% at 58% 68%, rgba(41, 133, 184, 0.22), rgba(6, 26, 44, 0.14) 52%, transparent 80%), radial-gradient(24% 48% at 62% 24%, rgba(232, 246, 255, 0.08), transparent 75%)",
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
