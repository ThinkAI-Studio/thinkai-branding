"use client";

/*
  ThinkAI Orbital Radar — adapted from PixilUI "Radar" (MIT License)
  Upstream: https://pixilui.com/backgrounds/radar
  Copyright (c) 2026 Designpixil. Original shader and WebGL2 engine by Anant Jain.
  ThinkAI v2 Transformation:
    - Obsidian & Light Paper dual-theme OKLab ramps
    - Minimal monospace HUD framing without blur slop
*/

import React, { useEffect, useRef, useState } from "react";
import { createShaderPlayer, useDocumentTheme, type ShaderPieceConfig, type ShaderPlayer } from "./webgl2-engine";

const RADAR_STOPS = {
  dark: ["#010103", "#070c14", "#0e1b2a", "#1c4a6b", "#38bdf8", "#e8f6ff"],
  light: ["#f4f5f7", "#e2e8f0", "#cbd5e1", "#94a3b8", "#dc2626", "#0f172a"],
} as const;

const RADAR_GLSL = `
vec3 scene(vec2 p) {
  float W = S.x, H = S.y, mob = step(S.x, 700.);
  const float px = 6.;
  vec2 ctr = mix(vec2(W * .9, H * .98), vec2(W * .7, H * 1.05), mob);
  float R = mix(max(W * .55, 700.), H * .55, mob);
  vec2 v = p - ctr;
  float r = length(v), a = atan(v.y, v.x);
  float vis = mix(smoothstep(max(W * .44, 640.), max(W * .56, 780.), p.x), smoothstep(H * .6, H * .7, p.y), mob)
    * smoothstep(R * 1.02, R * .95, r)
    * mix(smoothstep(100., 170., p.y), 1., mob);
  vec3 c = stop(0);
  float rings = iso(r / (R / 5.), 1.) * step(.5, fract(a * r / 18.));
  float bear = iso(a / (TAU / 24.), 1.) * step(.5, fract(r / 9.));
  c = mix(c, stop(3), max(rings, bear * .5) * vis * .55);
  float sw = mod(-T * TAU / 9. - a, TAU) / TAU;
  float glow = exp(-sw * 4.);
  vec2 cell = floor(p / px), cc = (cell + .5) * px;
  float e = fbm(cc / 260. + vec2(4., 1.)) + .35 * fbm(cc / 90. + 2.) - .1;
  float lvl = floor(sat(e * 1.6) * 5.) / 5.;
  float echo = step(.2, lvl) * vis;
  vec3 ec = lvl > .79 ? stop(5) : lvl > .59 ? stop(4) : lvl > .39 ? stop(3) : stop(2);
  c = mix(c, ec, echo * (.45 + .55 * glow));
  c = mix(c, stop(4), vis * (1. - smoothstep(0., .006, sw)) * .85);
  c = mix(c, stop(2), vis * glow * .12);
  return c;
}`;

const RADAR_PIECE: ShaderPieceConfig = {
  id: "thinkai-orbital-radar",
  stops: RADAR_STOPS.dark,
  grain: 0.025,
  glsl: RADAR_GLSL,
};

export function ThinkAiOrbitalRadar({ animate = true, speed = 1 }: { animate?: boolean; speed?: number }) {
  const theme = useDocumentTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<ShaderPlayer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const p = createShaderPlayer(canvas, RADAR_PIECE, {
      animate,
      speed,
      onFail: () => setFailed(true),
    });
    playerRef.current = p;
    return () => {
      p.destroy();
      playerRef.current = null;
    };
    // Initial player allocation mounts once; theme & motion updates flow via player.set()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    playerRef.current?.set({
      animate,
      speed,
      stops: RADAR_STOPS[theme],
    });
  }, [animate, speed, theme]);

  return (
    <div
      data-vault-specimen-view="thinkai-orbital-radar"
      data-tone={theme}
      className={`relative w-full min-h-[460px] sm:min-h-[540px] rounded-2xl overflow-hidden border transition-colors ${
        theme === "light"
          ? "bg-[#f4f5f7] border-slate-900/15 text-slate-900"
          : "bg-[#010103] border-white/[0.1] text-[#ededed]"
      }`}
    >
      {!failed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full block pointer-events-none"
        />
      )}

      {/* ThinkAI v2 Monospace Telemetry Stage Overlay */}
      <div className="relative z-10 h-full min-h-[460px] sm:min-h-[540px] p-7 sm:p-10 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
          <span
            className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border ${
              theme === "light"
                ? "bg-white/90 border-slate-900/15 text-slate-800"
                : "bg-[#05070a]/90 border-white/[0.12] text-[#7dd3fc]"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${theme === "light" ? "bg-[#dc2626]" : "bg-[#38bdf8]"}`} />
            <span>THINKAI · ORBITAL RADAR SHADER</span>
          </span>
          <span className={theme === "light" ? "text-slate-600" : "text-neutral-400"}>
            WEBGL2 · OKLAB · 0 EXT ASSETS
          </span>
        </div>

        <div className="max-w-lg space-y-4">
          <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.04em] leading-[1.04]">
            Stepped orbital telemetry on pure OKLab ramps.
          </h2>
          <p className={`text-sm leading-relaxed ${theme === "light" ? "text-slate-600" : "text-neutral-300"}`}>
            Quantized polar echoes rendered per device pixel with automatic reduced-motion snapshotting and dark Obsidian / Light Paper polarity shifts.
          </p>
          <div className="flex flex-wrap gap-2 font-mono text-[11px]">
            <span
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                theme === "light" ? "bg-slate-900 text-white" : "bg-[#ededed] text-[#05070a]"
              }`}
            >
              6px Quantized Echo Grid
            </span>
            <span
              className={`px-3 py-1.5 rounded-lg border ${
                theme === "light"
                  ? "bg-white/90 border-slate-900/15 text-slate-700"
                  : "bg-[#090b10]/90 border-white/[0.12] text-neutral-300"
              }`}
            >
              9.0s Orbital Sweep
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
