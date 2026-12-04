"use client";

/*
  ThinkAI Topographic Contours — Dark Native Procedural GLSL (MIT License)
*/

import React, { useEffect, useRef, useState } from "react";
import { createShaderPlayer, type ShaderPieceConfig, type ShaderPlayer } from "./webgl2-engine";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const CONTOURS_STOPS = ["#010103", "#0c1824", "#38bdf8", "#e8f6ff"] as const;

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
  stops: [...CONTOURS_STOPS],
  grain: 0.025,
  glsl: CONTOURS_GLSL,
};

export function ThinkAiTopographicContours({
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
    const p = createShaderPlayer(canvas, CONTOURS_PIECE, {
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
      stops: [...CONTOURS_STOPS],
    });
  }, [animate]);

  return (
    <DemoWebsiteShell
      slug="thinkai-topographic-contours"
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
