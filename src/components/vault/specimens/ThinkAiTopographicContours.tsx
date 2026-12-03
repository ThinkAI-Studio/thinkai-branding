"use client";

/*
  ThinkAI Topographic Contours — adapted from PixilUI "Contours" (MIT License)
  Upstream: https://pixilui.com/backgrounds/contours
  Copyright (c) 2026 Designpixil. Original shader and WebGL2 engine by Anant Jain.
  ThinkAI v2 Transformation:
    - Obsidian & Light Paper dual-theme OKLab contour bands
    - Analytic derivative iso-lines sized cleanly to DPR
*/

import React, { useEffect, useRef, useState } from "react";
import { createShaderPlayer, useDocumentTheme, type ShaderPieceConfig, type ShaderPlayer } from "./webgl2-engine";

const CONTOURS_STOPS = {
  dark: ["#010103", "#0c1824", "#38bdf8", "#e8f6ff"],
  light: ["#f4f5f7", "#cbd5e1", "#dc2626", "#0f172a"],
} as const;

const CONTOURS_GLSL = `
vec3 scene(vec2 p) {
  float W = S.x, H = S.y;
  float mob = step(S.x, 700.);
  vec2 m = (p - mix(vec2(W * .84, H * .6), vec2(W * .72, H * .92), mob))
    / mix(vec2(max(W * .36, 380.), max(H * .55, 420.)), vec2(W * .62, H * .26), mob);
  float ridge = exp(-dot(m, m) * 1.5);
  float h = fbm(p / 460. + vec2(3.1, 7.7)) * .55 + ridge * 1.7 + T * .006;
  float lv = h * 10., e = smoothstep(.15, 1.1, ridge);
  vec3 field = mix(stop(0), mix(stop(0), stop(1), .4), .5 * e);
  vec3 ink = mix(stop(1), stop(2), e);
  vec3 c = mix(field, ink, iso(lv, 1.) * mix(.16, .6, e));
  return mix(c, mix(ink, stop(3), e * .5), iso(lv / 5., 1.6) * mix(.22, .85, e));
}`;

const CONTOURS_PIECE: ShaderPieceConfig = {
  id: "thinkai-topographic-contours",
  stops: CONTOURS_STOPS.dark,
  grain: 0.025,
  glsl: CONTOURS_GLSL,
};

export function ThinkAiTopographicContours({ animate = true, speed = 1 }: { animate?: boolean; speed?: number }) {
  const theme = useDocumentTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<ShaderPlayer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const p = createShaderPlayer(canvas, CONTOURS_PIECE, {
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
      stops: CONTOURS_STOPS[theme],
    });
  }, [animate, speed, theme]);

  return (
    <div
      data-vault-specimen-view="thinkai-topographic-contours"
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
            <span>THINKAI · TOPOGRAPHIC CONTOURS</span>
          </span>
          <span className={theme === "light" ? "text-slate-600" : "text-neutral-400"}>
            FBM RIDGE · FWIDTH ISO
          </span>
        </div>

        <div className="max-w-lg space-y-4">
          <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.04em] leading-[1.04]">
            Sub-pixel elevation contours at zero bitmap weight.
          </h2>
          <p className={`text-sm leading-relaxed ${theme === "light" ? "text-slate-600" : "text-neutral-300"}`}>
            Five-octave simplex noise ridge shaded with fwidth() anti-aliased contour lines, automatically pausing off-screen via IntersectionObserver.
          </p>
          <div className="flex flex-wrap gap-2 font-mono text-[11px]">
            <span
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                theme === "light" ? "bg-slate-900 text-white" : "bg-[#ededed] text-[#05070a]"
              }`}
            >
              Major + Minor Iso-Lines
            </span>
            <span
              className={`px-3 py-1.5 rounded-lg border ${
                theme === "light"
                  ? "bg-white/90 border-slate-900/15 text-slate-700"
                  : "bg-[#090b10]/90 border-white/[0.12] text-neutral-300"
              }`}
            >
              DPR-Aware Hairlines
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
