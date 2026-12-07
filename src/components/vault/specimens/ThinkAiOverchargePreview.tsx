"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Gauge } from "@/components/tai-ui/icons";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const EMBER_GLYPHS = ["$", ">", "{", "}", "[", "]", "|", "#", "~", "*"] as const;

export function ThinkAiOverchargePreview({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const prefersReduced = useReducedMotion() === true;
  const shouldAnimate = animate && !prefersReduced;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [speedMode, setSpeedMode] = useState<"steady" | "turbo">("steady");
  const speedRef = useRef(1.0);

  useEffect(() => {
    speedRef.current = speedMode === "turbo" ? 1.85 : 1.0;
  }, [speedMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let viewW = 1280;
    let viewH = 800;

    const syncSize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      viewW = w;
      viewH = h;
    };

    syncSize();
    window.addEventListener("resize", syncSize, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const start = performance.now();

    const draw = (now: number) => {
      if (disposed) return;
      const t = shouldAnimate ? Math.max(0, (now - start) * 0.001) : 1.8;
      const flowSpeed = speedRef.current;

      ctx.fillStyle = "#040305";
      ctx.fillRect(0, 0, viewW, viewH);

      const cell = 8;
      const cols = Math.ceil(viewW / cell);
      const rows = Math.ceil(viewH / cell);
      const tick = Math.floor(t * 7 * flowSpeed);

      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let r = 0; r < rows; r++) {
        const y = r * cell;
        const ny = (y + cell * 0.5) / viewH;

        // Two continuous horizontal flame bands gliding cleanly along the lower ~44% of the screen,
        // leaving the upper sky deep obsidian so the centered editorial hero reads cleanly.
        if (ny < 0.48) continue;
        const mainCenter = 0.84 + 0.035 * Math.sin(t * 1.15 - r * 0.025);
        const upperCenter = 0.69 + 0.03 * Math.cos(t * 0.95 + r * 0.02);
        const bandPrimary = Math.exp(-Math.pow((ny - mainCenter) / 0.14, 2));
        const bandSecondary = Math.exp(-Math.pow((ny - upperCenter) / 0.095, 2)) * 0.62;
        const topFade = Math.max(0, Math.min(1, (ny - 0.50) / 0.14));
        const verticalEnv =
          Math.min(1, bandPrimary + bandSecondary + Math.max(0, ny - 0.82) * 0.8) * topFade;

        if (verticalEnv < 0.05) continue;

        for (let c = 0; c < cols; c++) {
          const x = c * cell;
          const wx = c * 0.16 - t * 3.8 * flowSpeed;

          const waveA = Math.sin(wx + r * 0.18 + Math.sin(wx * 0.35) * 1.4);
          const waveB = Math.sin(wx * 2.15 - r * 0.41 + t * 1.7 * flowSpeed);
          const waveC = Math.cos(wx * 4.05 + r * 0.68 - t * 2.4 * flowSpeed);

          const turbulence = 0.5 + 0.28 * waveA + 0.15 * waveB + 0.07 * waveC;

          // Subtle aerodynamic pointer wake turbulence
          const distP = Math.hypot(x - pointerX, y - pointerY);
          const wake = distP < 170 ? Math.exp(-distP / 78) * 0.34 : 0;

          const heat = Math.max(
            0,
            Math.min(1, verticalEnv * (0.40 + turbulence * 0.86) + wake - 0.10)
          );
          if (heat < 0.14) continue;

          // Deterministic sparse ember glyph overlay surfing rightward
          const cellHash = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453) % 1;
          const isSpark = heat > 0.78 && cellHash > 0.975;

          if (isSpark) {
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(x, y, cell - 1, cell - 1);
            continue;
          }

          if (cellHash > 0.935 && heat > 0.24 && heat < 0.72) {
            const glyph = EMBER_GLYPHS[(c + r * 3 + tick) % EMBER_GLYPHS.length];
            ctx.fillStyle = heat > 0.52 ? "rgba(254, 215, 170, 0.85)" : "rgba(251, 146, 60, 0.70)";
            ctx.fillText(glyph, x + cell * 0.5, y + cell * 0.5);
            continue;
          }

          if (heat > 0.90) {
            ctx.fillStyle = "#fff7ed";
          } else if (heat > 0.76) {
            ctx.fillStyle = "#fde68a";
          } else if (heat > 0.58) {
            ctx.fillStyle = "#f97316";
          } else if (heat > 0.40) {
            ctx.fillStyle = "#ea580c";
          } else if (heat > 0.24) {
            ctx.fillStyle = "#9a3412";
          } else {
            ctx.fillStyle = "#431407";
          }

          ctx.fillRect(x, y, cell - 1, cell - 1);
        }
      }

      if (shouldAnimate && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      } else if (shouldAnimate) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (shouldAnimate) {
      rafId = window.requestAnimationFrame(draw);
    } else {
      draw(start);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncSize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [shouldAnimate]);

  return (
    <DemoWebsiteShell
      slug="thinkai-overcharge-ignition"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="w-full h-full block pointer-events-none"
        />
      }
      interactiveControls={
        <button
          type="button"
          onClick={() => setSpeedMode((s) => (s === "steady" ? "turbo" : "steady"))}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
            speedMode === "turbo"
              ? "bg-[#f97316]/25 border-[#f97316] text-[#fed7aa]"
              : "bg-[#07090f]/90 border-white/[0.16] text-neutral-200 hover:border-white/30"
          }`}
        >
          <Gauge className="w-3.5 h-3.5 text-[#f97316]" />
          <span>{speedMode === "turbo" ? "Turbo 1.85x" : "Steady Flow"}</span>
        </button>
      }
    />
  );
}
