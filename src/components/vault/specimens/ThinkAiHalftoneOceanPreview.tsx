"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Grid2x2, Waves } from "@/components/tai-ui/icons";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const MAX_RIPPLES = 6;
const DOT_PITCH_OPTIONS = [5.5, 7.5, 4.5] as const;

const OCEAN_2D_VERTEX_SHADER = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const OCEAN_2D_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_dpr;
uniform float u_pitch;
uniform vec2 u_mouse;
uniform float u_hover;
uniform float u_mouse_vel;
uniform vec4 u_ripples[6];

out vec4 fragColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec2 rotate2D(vec2 v, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c) * v;
}

void main() {
  vec2 st = gl_FragCoord.xy / max(u_resolution.xy, vec2(1.0));
  st.y = 1.0 - st.y;
  float aspect = u_resolution.x / max(1.0, u_resolution.y);
  vec2 p = vec2(st.x * aspect, st.y);

  float t = u_time * (0.28 + u_mouse_vel * 0.14);

  // Cursor directional wake
  vec2 mouseAspect = vec2(u_mouse.x * aspect, u_mouse.y);
  float distToMouse = distance(p, mouseAspect);
  float mouseWake = exp(-distToMouse * 4.2) * u_hover;
  vec2 dirToMouse = (p - mouseAspect) / max(0.05, distToMouse);
  vec2 pDistorted = p + dirToMouse * (mouseWake * (0.04 + u_mouse_vel * 0.06) * sin(distToMouse * 20.0 - u_time * 4.8));

  // 6-slot expanding concentric water ripples
  float rippleWave = 0.0;
  float rippleGlow = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 rp = u_ripples[i];
    if (rp.w > 0.001) {
      float age = max(0.0, u_time - rp.z);
      vec2 rpAspect = vec2(rp.x * aspect, rp.y);
      float d = distance(p, rpAspect);
      float front = age * 0.72;
      float band = exp(-pow(d - front, 2.0) * 70.0);
      float decay = exp(-age * 1.15) * exp(-d * 0.9);
      rippleWave += sin((d - front) * 42.0) * band * decay * rp.w;
      rippleGlow += band * decay * rp.w;
    }
  }

  // Flat 2D directional swells + dual-octave simplex caustics
  vec2 waveUv = rotate2D(pDistorted, 0.34);
  float w1 = sin(waveUv.x * 3.1 + waveUv.y * 1.4 + t * 1.1 + rippleWave * 0.28);
  float w2 = sin(waveUv.x * 6.2 - waveUv.y * 2.4 - t * 0.85);
  float w3 = sin(waveUv.y * 8.0 + t * 0.65) * 0.35;
  float swell = smoothstep(-0.55, 0.65, w1 * 0.52 + w2 * 0.34 + w3 * 0.14);

  vec2 cCoord = pDistorted * 3.6 + vec2(t * 0.24, t * 0.16) + rippleWave * 0.12;
  float c1 = abs(snoise(cCoord));
  float c2 = abs(snoise(cCoord * 1.85 - vec2(t * 0.22, -t * 0.15)));
  float caustics = pow(clamp(1.0 - (c1 * 0.62 + c2 * 0.38), 0.0, 1.0), 1.9);

  // Gentle 2D shoreline band in lower half
  float shoreY = 0.64 + sin(p.x * 2.6 + t * 0.7) * 0.032 + sin(p.x * 5.8 - t * 0.95) * 0.015;
  float shoreDist = abs(st.y - shoreY);
  float shoreFoam = exp(-(shoreDist * shoreDist) / 0.0042) * (0.55 + 0.45 * caustics);

  float energy = clamp(
    swell * 0.42 + caustics * 0.48 + shoreFoam * 0.52 + rippleGlow * 0.72 + mouseWake * (0.28 + u_mouse_vel * 0.28),
    0.0,
    1.0
  );

  vec3 abyssCol = vec3(0.012, 0.024, 0.047);     // #03060c
  vec3 deepOcean = vec3(0.051, 0.231, 0.400);    // #0d3b66
  vec3 sapphire = vec3(0.161, 0.522, 0.722);     // #2985b8
  vec3 skyCyan = vec3(0.220, 0.741, 0.973);      // #38bdf8
  vec3 seafoam = vec3(0.847, 0.953, 1.000);      // #d8f3ff

  vec3 fluidCol = mix(abyssCol, deepOcean, smoothstep(0.04, 0.46, energy));
  fluidCol = mix(fluidCol, sapphire, smoothstep(0.35, 0.72, energy));
  fluidCol = mix(fluidCol, skyCyan, smoothstep(0.62, 0.92, energy) * 0.85);
  fluidCol = mix(fluidCol, seafoam, smoothstep(0.84, 1.0, energy) * 0.65);

  // 45-degree rotated anti-aliased pixel-dot halftone overlay
  float pitchPx = u_pitch * u_dpr;
  vec2 rotPx = rotate2D(gl_FragCoord.xy, 0.785398);
  vec2 cell = fract(rotPx / pitchPx) - 0.5;
  float dist = length(cell);

  // Bright ocean wave regions expand crisp sky-cyan micro-dots; dark troughs shrink them cleanly
  float dotRadius = mix(0.17, 0.44, energy);
  float aa = max(1.15 / pitchPx, 0.035);
  float dotMask = 1.0 - smoothstep(dotRadius - aa, dotRadius + aa, dist);

  vec3 rasterVoid = mix(abyssCol, fluidCol * 0.48, 0.55);
  vec3 dotHighlight = mix(fluidCol * 1.18, skyCyan, smoothstep(0.45, 0.85, energy));
  dotHighlight = mix(dotHighlight, seafoam, smoothstep(0.82, 1.0, energy) * 0.75);

  vec3 outCol = mix(rasterVoid, dotHighlight, dotMask);

  // Soft perimeter darkening to frame center hero headline clarity
  float vig = 1.0 - smoothstep(0.48, 1.08, length((st - 0.5) * vec2(1.15, 1.0)));
  outCol *= mix(0.58, 1.0, vig);

  fragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
}
`;

export function ThinkAiHalftoneOceanPreview({
  animate,
  onToggleAnimate,
}: {
  animate: boolean;
  onToggleAnimate: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pulseTriggerRef = useRef<(() => void) | null>(null);
  const dotPitchRef = useRef<number>(DOT_PITCH_OPTIONS[0]);
  const [rippleCount, setRippleCount] = useState(0);
  const [pitchIdx, setPitchIdx] = useState(0);
  const prefersReduced = useReducedMotion();
  const shouldAnimate = animate && !prefersReduced;

  const activePitch = DOT_PITCH_OPTIONS[pitchIdx];

  useEffect(() => {
    dotPitchRef.current = activePitch;
  }, [activePitch]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    });

    if (!gl) {
      return () => {
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    }

    const compile = (type: number, src: string): WebGLShader => {
      const s = gl.createShader(type);
      if (!s) throw new Error("Shader allocation failed");
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s) || "Shader compile error";
        gl.deleteShader(s);
        throw new Error(log);
      }
      return s;
    };

    try {
      const vs = compile(gl.VERTEX_SHADER, OCEAN_2D_VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, OCEAN_2D_FRAGMENT_SHADER);
      const program = gl.createProgram();
      if (!program) throw new Error("Program allocation failed");
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || "Program link error");
      }
      gl.useProgram(program);

      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const posLoc = gl.getAttribLocation(program, "a_pos");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const uTime = gl.getUniformLocation(program, "u_time");
      const uRes = gl.getUniformLocation(program, "u_resolution");
      const uDpr = gl.getUniformLocation(program, "u_dpr");
      const uPitch = gl.getUniformLocation(program, "u_pitch");
      const uMouse = gl.getUniformLocation(program, "u_mouse");
      const uHover = gl.getUniformLocation(program, "u_hover");
      const uMouseVel = gl.getUniformLocation(program, "u_mouse_vel");
      const uRipples = gl.getUniformLocation(program, "u_ripples");

      const ripples = Array.from({ length: MAX_RIPPLES }, () => [0.5, 0.5, -100, 0]);
      // Seed one crisp showcase ring on initial load
      ripples[0] = [0.5, 0.58, 0.6, 0.9];
      let rippleCursor = 1;

      let mouseX = 0.5;
      let mouseY = 0.56;
      let targetMouseX = 0.5;
      let targetMouseY = 0.56;
      let hover = 0;
      let targetHover = 0;
      let mouseVel = 0;
      let targetVel = 0;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const startNow = performance.now();
      let currentTime = 1.6;

      const syncSize = () => {
        const w = Math.max(1, Math.round(container.clientWidth * dpr));
        const h = Math.max(1, Math.round(container.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      syncSize();

      const triggerRipple = (nx = 0.5, ny = 0.58, strength = 1.15) => {
        ripples[rippleCursor] = [nx, ny, currentTime, strength];
        rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
        setRippleCount((c) => c + 1);
      };
      pulseTriggerRef.current = () => triggerRipple(0.5, 0.58, 1.2);

      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        const dist = Math.hypot(nx - targetMouseX, ny - targetMouseY);
        targetMouseX = nx;
        targetMouseY = ny;
        targetHover = 1;
        targetVel = Math.max(targetVel, Math.min(1, dist * 16));
      };

      const onPointerDown = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        triggerRipple(nx, ny, 1.1);
      };

      const onPointerLeave = () => {
        targetHover = 0;
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        window.cancelAnimationFrame(rafId);
      };

      const ro = new ResizeObserver(() => {
        syncSize();
        drawFrame();
      });
      ro.observe(container);

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave, { passive: true });
      canvas.addEventListener("webglcontextlost", onContextLost);

      const drawFrame = () => {
        if (disposed) return;
        gl.uniform1f(uTime, currentTime);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uDpr, dpr);
        gl.uniform1f(uPitch, dotPitchRef.current);
        gl.uniform2f(uMouse, mouseX, mouseY);
        gl.uniform1f(uHover, hover);
        gl.uniform1f(uMouseVel, mouseVel);
        gl.uniform4fv(uRipples, new Float32Array(ripples.flat()));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const tick = (now: number) => {
        if (disposed) return;
        if (!document.hidden) {
          if (shouldAnimate) {
            currentTime = Math.max(0, (now - startNow) * 0.001) + 1.6;
          }
          mouseX += (targetMouseX - mouseX) * 0.1;
          mouseY += (targetMouseY - mouseY) * 0.1;
          hover += (targetHover - hover) * 0.08;
          mouseVel += (targetVel - mouseVel) * 0.12;
          targetVel *= 0.92;
          drawFrame();
        }
        if (shouldAnimate) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      drawFrame();
      if (shouldAnimate) {
        rafId = window.requestAnimationFrame(tick);
      }

      return () => {
        disposed = true;
        pulseTriggerRef.current = null;
        window.cancelAnimationFrame(rafId);
        ro.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerleave", onPointerLeave);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        gl.deleteBuffer(vbo);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    } catch {
      return () => {
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    }
  }, [shouldAnimate, activePitch]);

  return (
    <DemoWebsiteShell
      slug="thinkai-halftone-ocean-canvas"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={<div ref={containerRef} aria-hidden="true" className="w-full h-full bg-[#03060c]" />}
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => pulseTriggerRef.current?.()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#07090f]/92 hover:bg-[#121926] border border-white/[0.18] text-white font-semibold cursor-pointer transition-colors backdrop-blur-md"
          >
            <Waves className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Send Swell Ripple</span>
          </button>
          <button
            type="button"
            data-testid="ocean-dot-pitch-btn"
            onClick={() => setPitchIdx((prev) => (prev + 1) % DOT_PITCH_OPTIONS.length)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#07090f]/92 hover:bg-[#121926] border border-white/[0.18] text-[#e0f2fe] font-semibold cursor-pointer transition-colors tai-tabular backdrop-blur-md"
          >
            <Grid2x2 className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Dot Grid: {activePitch}px</span>
          </button>
          <span className="px-3 py-2 rounded-xl bg-[#07090f]/85 border border-white/[0.1] text-[#7dd3fc] tai-tabular">
            RIPPLES: {String(rippleCount).padStart(2, "0")}
          </span>
        </div>
      }
    />
  );
}
