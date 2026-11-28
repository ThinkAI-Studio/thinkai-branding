"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useReducedMotion } from "motion/react";

interface ThreeHalftoneCanvasProps {
  className?: string;
  mode?: "fixed" | "footer-band";
}

export function ThreeHalftoneCanvas({
  className = "",
  mode = "fixed",
}: ThreeHalftoneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let cleanupWebGL: (() => void) | null = null;
    let isIntersecting = mode === "fixed";

    const initWebGL = () => {
      if (disposed || cleanupWebGL) return;

      const isCoarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.0);

      const getSize = () => {
        if (mode === "footer-band") {
          const rect = container.getBoundingClientRect();
          return {
            w: Math.max(1, Math.round(rect.width)),
            h: Math.max(1, Math.round(rect.height)),
          };
        }
        return {
          w: Math.max(1, window.innerWidth),
          h: Math.max(1, window.innerHeight),
        };
      };

      const initial = getSize();
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance",
        alpha: false,
      });
      renderer.setPixelRatio(dpr);
      renderer.setSize(initial.w, initial.h, false);

      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      renderer.domElement.style.contain = "strict";
      renderer.domElement.style.transform = "translateZ(0)";
      container.appendChild(renderer.domElement);

      const uniforms = {
        u_time: { value: 0 },
        u_resolution: {
          value: new THREE.Vector2(renderer.domElement.width, renderer.domElement.height),
        },
        u_pixel_scale: {
          value: renderer.domElement.width / (initial.w || 1),
        },
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_target_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_scroll: { value: 0 },
        u_target_scroll: { value: 0 },
        u_stir: { value: 0.0 },
        u_target_stir: { value: 0.0 },
        u_stir_pos: { value: new THREE.Vector2(0.5, 0.5) },
      };

      const vertexShader = `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `;

      const fragmentShader = `
        uniform float u_time;
        uniform vec2 u_resolution;
        uniform float u_pixel_scale;
        uniform vec2 u_mouse;
        uniform float u_scroll;
        uniform float u_stir;
        uniform vec2 u_stir_pos;
        varying vec2 vUv;

        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

        float snoise(vec2 v) {
          const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
          vec2 i  = floor(v + dot(v, C.yy));
          vec2 x0 = v - i + dot(i, C.xx);
          vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
          vec4 x12 = x0.xyxy + C.xxzz;
          x12.xy -= i1;
          i = mod289(i);
          vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
          vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
          m = m * m;
          m = m * m;
          vec3 x = 2.0 * fract(p * C.www) - 1.0;
          vec3 h = abs(x) - 0.5;
          vec3 ox = floor(x + 0.5);
          vec3 a0 = x - ox;
          m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
          vec3 g;
          g.x  = a0.x  * x0.x  + h.x  * x0.y;
          g.yz = a0.yz * x12.xz + h.yz * x12.yw;
          return 130.0 * dot(m, g);
        }

        vec2 rotate2D(vec2 v, float angle) {
          float s = sin(angle);
          float c = cos(angle);
          return mat2(c, -s, s, c) * v;
        }

        void main() {
          vec2 st = gl_FragCoord.xy / u_resolution.xy;
          st.y = 1.0 - st.y;
          float aspect = u_resolution.x / max(1.0, u_resolution.y);
          vec2 p = st;
          p.x *= aspect;

          float scrollOffset = u_scroll * 1.5;
          float speed = 0.22 + u_stir * 0.12;
          float t = u_time * speed + scrollOffset * 0.2;

          vec2 stirOrigin = u_stir_pos;
          stirOrigin.x *= aspect;
          float distToStir = distance(p, stirOrigin);
          float stirWave = sin(distToStir * 40.0 - u_time * 6.5) * exp(-distToStir * 9.5) * u_stir * 0.14;

          vec2 waveUv = rotate2D(p, 0.38);
          float w1 = sin(waveUv.x * 2.6 + waveUv.y * 1.2 + t * 1.05 + stirWave);
          float w2 = sin(waveUv.x * 5.4 - waveUv.y * 2.2 - t * 0.85);
          float wave = w1 * 0.6 + w2 * 0.4;

          vec2 cCoord = p * 3.8 + vec2(t * 0.27, t * 0.18) + stirWave * 0.35;
          float c1 = abs(snoise(cCoord));
          float c2 = abs(snoise(cCoord * 1.8 - vec2(t * 0.21)));
          float caustics = pow(1.0 - (c1 * 0.6 + c2 * 0.4), 2.1);
          caustics += u_stir * exp(-distToStir * 10.0) * 0.28;

          float intensity = smoothstep(-0.35, 0.35, wave) * 0.4 + caustics * 0.6;

          // Deep Adriatic (#050a12) -> Venice Sapphire (#2985b8) caustic highlight
          vec3 baseCol = vec3(0.016, 0.028, 0.048);
          vec3 peakCol = vec3(0.11, 0.34, 0.56);

          float lift = pow(clamp(intensity, 0.0, 1.0), 2.3);
          vec3 col = mix(baseCol, peakCol, lift);

          float pitch = 4.4 * u_pixel_scale;
          vec2 rotCoord = rotate2D(gl_FragCoord.xy, 0.785398);
          vec2 cell = fract(rotCoord / pitch) - 0.5;
          float dist = length(cell);
          float mask = 1.0 - smoothstep(0.23 - 0.11, 0.23 + 0.11, dist);
          vec3 dotCol = vec3(0.010, 0.016, 0.025);
          col = mix(col, dotCol, mask * 0.45);

          gl_FragColor = vec4(col, 1.0);
        }
      `;

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        depthWrite: false,
        depthTest: false,
      });

      const geometry = new THREE.PlaneGeometry(2, 2);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const handleMouseMove = (e: MouseEvent) => {
        uniforms.u_target_mouse.value.set(
          e.clientX / (window.innerWidth || 1),
          e.clientY / (window.innerHeight || 1)
        );
      };

      const updateSize = (w: number, h: number) => {
        renderer.setSize(Math.max(1, w), Math.max(1, h), false);
        uniforms.u_resolution.value.set(renderer.domElement.width, renderer.domElement.height);
        uniforms.u_pixel_scale.value = renderer.domElement.width / Math.max(1, w);
      };

      let ro: ResizeObserver | null = null;
      if (mode === "footer-band") {
        ro = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry) return;
          updateSize(Math.round(entry.contentRect.width), Math.round(entry.contentRect.height));
        });
        ro.observe(container);
      }

      (window as unknown as { __setOceanStir?: (stir: number, x?: number, y?: number) => void }).__setOceanStir = (
        stir: number,
        x?: number,
        y?: number
      ) => {
        uniforms.u_target_stir.value = stir;
        if (typeof x === "number" && typeof y === "number") {
          uniforms.u_stir_pos.value.set(x, y);
        }
      };

      if (!isCoarse) {
        window.addEventListener("mousemove", handleMouseMove, { passive: true });
      }

      const clock = new THREE.Clock();
      renderer.render(scene, camera);

      const renderTick = () => {
        if (document.hidden || prefersReduced || !isIntersecting) return;
        const delta = clock.getDelta();
        uniforms.u_time.value += delta;
        uniforms.u_mouse.value.lerp(uniforms.u_target_mouse.value, 0.06);
        uniforms.u_stir.value += (uniforms.u_target_stir.value - uniforms.u_stir.value) * 0.12;
        renderer.render(scene, camera);
      };

      if (!prefersReduced) {
        gsap.ticker.add(renderTick);
      }

      cleanupWebGL = () => {
        gsap.ticker.remove(renderTick);
        ro?.disconnect();
        if (!isCoarse) {
          window.removeEventListener("mousemove", handleMouseMove);
        }
        delete (window as unknown as { __setOceanStir?: unknown }).__setOceanStir;
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    };

    if (mode === "footer-band") {
      // Lazy-init when footer approaches viewport and pause RAF when offscreen
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isIntersecting = entry.isIntersecting;
          if (entry.isIntersecting) {
            initWebGL();
          }
        },
        { rootMargin: "300px 0px" }
      );
      io.observe(container);

      return () => {
        disposed = true;
        io.disconnect();
        cleanupWebGL?.();
      };
    }

    initWebGL();
    return () => {
      disposed = true;
      cleanupWebGL?.();
    };
  }, [mode, prefersReduced]);

  if (mode === "footer-band") {
    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${className}`}
        style={{ contain: "strict" }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none ${className}`}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100lvh",
        zIndex: 0,
        contain: "strict",
        transform: "translateZ(0)",
      }}
    />
  );
}
