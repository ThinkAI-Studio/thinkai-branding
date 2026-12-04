"use client";

/*
  WebGL2 OKLab Shader Engine adapted under MIT License.
  Upstream Attribution:
    Hero backgrounds from https://pixilui.com/backgrounds (https://pixilui.com/backgrounds/files/LICENSE.txt)
    Copyright (c) 2026 Designpixil. Original WebGL2 shaders and engine by Anant Jain.
  ThinkAI v2 Refinements:
    - Strict TypeScript (zero `any`, zero `@ts-ignore`, zero `eslint-disable`)
    - Dynamic `setStops` uniform re-upload for instant Dark Obsidian / Light Paper switching
    - Zero external hotlinked poster URLs; fallback uses pure theme surface colors
*/

import { useSyncExternalStore } from "react";

export interface ShaderPieceConfig {
  id: string;
  stops: readonly string[];
  grain?: number;
  fps?: number;
  glsl: string;
}

export interface ShaderPlayer {
  set: (next: { animate?: boolean; speed?: number; stops?: readonly string[] }) => void;
  destroy: () => void;
}

export interface ShaderPlayerOptions {
  animate?: boolean;
  speed?: number;
  time?: number;
  dpr?: number;
  onFail?: (error?: unknown) => void;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.startsWith("#") ? hex.slice(1) : hex;
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function linearizeChannel(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function hexToOklab(hex: string): [number, number, number] {
  const [r, g, b] = parseHexRgb(hex).map(linearizeChannel) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const PRELUDE = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr, uT, uGrain;
uniform vec3 uLab[12];
uniform int uN;
out vec4 fragColor;
vec2 S;
float DPR, T;
const float PI = 3.14159265, TAU = 6.2831853;
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec3 mod289(vec3 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec2 mod289(vec2 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec3 permute(vec3 x) { return mod289(((x * 34.) + 1.) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(.211324865405187, .366025403784439, -.577350269189626, .024390243902439);
  vec2 i = floor(v + dot(v, C.yy)), x0 = v - i + dot(i, C.xx), i1 = (x0.x > x0.y) ? vec2(1, 0) : vec2(0, 1);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0, i1.y, 1)) + i.x + vec3(0, i1.x, 1)), m = max(.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.);
  m = m * m;
  m = m * m;
  vec3 x = 2. * fract(p * C.www) - 1., h = abs(x) - .5, ox = floor(x + .5), a0 = x - ox;
  m *= 1.79284291400159 - .85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130. * dot(m, g);
}
float fbm(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) {
    s += a * snoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= .5;
  }
  return s;
}
vec3 fromLab(vec3 c) {
  float l = c.x + .3963377774 * c.y + .2158037573 * c.z;
  float m = c.x - .1055613458 * c.y - .0638541728 * c.z;
  float s = c.x - .0894841775 * c.y - 1.291485548 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + .2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
    -.0041960863 * l - .7034186147 * m + 1.707614701 * s
  );
}
vec3 toSrgb(vec3 c) {
  c = clamp(c, 0., 1.);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
}
vec3 stop(int k) { return toSrgb(fromLab(uLab[k])); }
float iso(float f, float w) {
  float d = abs(fract(f - .5) - .5) / max(fwidth(f), 1e-6);
  return 1. - smoothstep(w * DPR * .5 - .5, w * DPR * .5 + .5, d);
}
float sat(float x) { return clamp(x, 0., 1.); }
`;

const VERT = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`;

const MAIN = `
void main() {
  S = uRes / uDpr;
  DPR = uDpr;
  T = uT;
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec3 c = scene(p);
  c += (hash12(gl_FragCoord.xy + 17.31) - .5) * uGrain;
  fragColor = vec4(clamp(c, 0., 1.), 1.);
}`;

interface MountedShader {
  draw: (t: number) => void;
  setStops: (stops: readonly string[]) => void;
  gl: WebGL2RenderingContext;
}

function mountShader(canvas: HTMLCanvasElement, piece: ShaderPieceConfig, dpr: number): MountedShader {
  const gl = canvas.getContext("webgl2", {
    preserveDrawingBuffer: false,
    antialias: false,
    premultipliedAlpha: false,
  });
  if (!gl) {
    throw new Error("WebGL2 context unavailable");
  }

  const compile = (type: number, source: string): WebGLShader => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Failed to allocate WebGL2 shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader) || "Shader compile failure";
      gl.deleteShader(shader);
      throw new Error(log);
    }
    return shader;
  };

  const prog = gl.createProgram();
  if (!prog) throw new Error("Failed to create WebGL2 program");
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, PRELUDE + piece.glsl + MAIN));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || "Shader link failure");
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(prog, name);
  const setStops = (stops: readonly string[]) => {
    const labs = stops.slice(0, 12).map(hexToOklab);
    gl.uniform3fv(uniform("uLab"), new Float32Array(labs.flat()));
    gl.uniform1i(uniform("uN"), labs.length);
  };

  setStops(piece.stops);
  gl.uniform1f(uniform("uGrain"), piece.grain ?? 0.025);

  const draw = (t: number) => {
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniform("uRes"), canvas.width, canvas.height);
    gl.uniform1f(uniform("uDpr"), dpr);
    gl.uniform1f(uniform("uT"), t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return { draw, setStops, gl };
}

export function createShaderPlayer(
  canvas: HTMLCanvasElement,
  piece: ShaderPieceConfig,
  options: ShaderPlayerOptions = {}
): ShaderPlayer {
  let animate = options.animate !== false;
  let speed = typeof options.speed === "number" ? options.speed : 1;
  let t = typeof options.time === "number" ? options.time : 8;
  const dpr = typeof options.dpr === "number" ? options.dpr : Math.min(2, window.devicePixelRatio || 1);

  let mounted: MountedShader | null = null;
  let raf = 0;
  let last = 0;
  let drawn = -1e9;
  let dead = false;
  let visible = true;
  const gap = 1000 / (piece.fps || 60) - 2;

  const reduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  const moving = () => animate && speed > 0 && !(reduce && reduce.matches) && visible && !document.hidden;

  const fail = (err?: unknown) => {
    if (dead) return;
    dead = true;
    cleanup();
    options.onFail?.(err);
  };

  const frame = (now: number) => {
    raf = 0;
    if (dead || !mounted) return;
    if (last) t += ((now - last) / 1000) * speed;
    if (!last || now - drawn >= gap) {
      drawn = now;
      try {
        mounted.draw(t);
      } catch (err) {
        fail(err);
        return;
      }
    }
    if (moving()) {
      last = now;
      raf = requestAnimationFrame(frame);
    } else {
      last = 0;
    }
  };

  const kick = () => {
    if (!raf && mounted && !dead) {
      raf = requestAnimationFrame(frame);
    }
  };

  const onLost = (e: Event) => {
    e.preventDefault();
    fail(new Error("WebGL context lost"));
  };

  let ro: ResizeObserver | null = null;
  let io: IntersectionObserver | null = null;

  function cleanup() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    ro?.disconnect();
    io?.disconnect();
    reduce?.removeEventListener("change", kick);
    document.removeEventListener("visibilitychange", kick);
    canvas.removeEventListener("webglcontextlost", onLost);
  }

  try {
    mounted = mountShader(canvas, piece, dpr);
    canvas.addEventListener("webglcontextlost", onLost);
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(kick);
      ro.observe(canvas);
    }
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver((entries) => {
        const lastEntry = entries[entries.length - 1];
        visible = lastEntry ? lastEntry.isIntersecting : true;
        if (visible) kick();
      });
      io.observe(canvas);
    }
    reduce?.addEventListener("change", kick);
    document.addEventListener("visibilitychange", kick);
    kick();
  } catch (err) {
    fail(err);
  }

  return {
    set(next) {
      if ("animate" in next) animate = next.animate !== false;
      if (typeof next.speed === "number") speed = next.speed;
      if (next.stops && mounted) mounted.setStops(next.stops);
      kick();
    },
    destroy() {
      if (dead) return;
      dead = true;
      cleanup();
      try {
        mounted?.gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        // Context already released
      }
      mounted = null;
    },
  };
}

function subscribeTheme(callback: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  window.addEventListener("thinkai:theme-changed", callback);
  return () => {
    observer.disconnect();
    window.removeEventListener("thinkai:theme-changed", callback);
  };
}

export function useDocumentTheme(): "dark" | "light" {
  return useSyncExternalStore(
    subscribeTheme,
    () => (document.documentElement.dataset.theme === "light" ? "light" : "dark"),
    () => "dark"
  );
}
