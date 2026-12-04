"use client";

/*
  ThinkAI Orbital Radar — Dark Native WebGL2 OKLab Shader (MIT License)
*/

import React, { useEffect, useRef, useState } from "react";
import { createShaderPlayer, type ShaderPieceConfig, type ShaderPlayer } from "./webgl2-engine";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const RADAR_STOPS = ["#010103", "#070c14", "#0e1b2a", "#1c4a6b", "#38bdf8", "#e8f6ff"] as const;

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
  stops: [...RADAR_STOPS],
  grain: 0.025,
  glsl: RADAR_GLSL,
};

export function ThinkAiOrbitalRadar({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<ShaderPlayer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const p = createShaderPlayer(canvas, RADAR_PIECE, {
      animate,
      speed: 1,
      onFail: () => setFailed(true),
    });
    playerRef.current = p;
    return () => {
      p.destroy();
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    playerRef.current?.set({
      animate,
      speed: 1,
      stops: [...RADAR_STOPS],
    });
  }, [animate]);

  return (
    <DemoWebsiteShell
      slug="thinkai-orbital-radar"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={
        !failed ? (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="w-full h-full block pointer-events-none"
          />
        ) : null
      }
    />
  );
}
