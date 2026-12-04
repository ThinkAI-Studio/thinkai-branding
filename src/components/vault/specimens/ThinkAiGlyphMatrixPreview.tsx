"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const GLYPH_PRESETS = [
  { id: "terminal", label: "Terminal", glyphs: "$>{}[]~|#" },
  { id: "print", label: "Print Marks", glyphs: ".:+/=-" },
  { id: "binary", label: "Binary", glyphs: "01" },
  { id: "math", label: "Math Ops", glyphs: "∑∆∞≈≠±" },
] as const;

export function ThinkAiGlyphMatrixPreview({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const prefersReduced = useReducedMotion() === true;
  const shouldAnimate = animate && !prefersReduced;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [glyphInput, setGlyphInput] = useState("$>{}[]~|#");
  const glyphsRef = useRef(glyphInput);

  useEffect(() => {
    const clean = glyphInput.trim();
    glyphsRef.current = clean.length > 0 ? clean : "$>{}[]~|#";
  }, [glyphInput]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let pulseStart = -10;
    let pulseX = 0;
    let pulseY = 0;
    let viewW = 1280;
    let viewH = 800;
    const start = performance.now();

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
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    const onPointerLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };
    const onPointerDown = (e: PointerEvent) => {
      pulseX = e.clientX;
      pulseY = e.clientY;
      pulseStart = Math.max(0, (performance.now() - start) * 0.001);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    const draw = (now: number) => {
      if (disposed) return;
      const t = shouldAnimate ? Math.max(0, (now - start) * 0.001) : 0;

      ctx.fillStyle = "#010103";
      ctx.fillRect(0, 0, viewW, viewH);

      const charset = Array.from(glyphsRef.current);
      const cellW = 18;
      const cellH = 22;
      const cols = Math.ceil(viewW / cellW);
      const rows = Math.ceil(viewH / cellH);
      ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const tick = Math.floor(t * 5.2);

      for (let r = 0; r < rows; r++) {
        const py = r * cellH + cellH * 0.5;
        for (let c = 0; c < cols; c++) {
          const px = c * cellW + cellW * 0.5;
          const hash = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453) % 1;
          if (hash < 0.24) continue;

          const wave = 0.5 + 0.5 * Math.sin(c * 0.24 + r * 0.42 - t * 2.1);
          const distM = Math.hypot(px - mouseX, py - mouseY);
          const hoverBoost = Math.exp(-distM / 110);
          const pulseAge = t - pulseStart;
          const distP = Math.hypot(px - pulseX, py - pulseY);
          const pulseBand =
            pulseAge >= 0 && pulseAge < 1.6
              ? Math.exp(-Math.pow((distP - pulseAge * 340) / 55, 2)) * (1 - pulseAge / 1.6)
              : 0;

          const energy = Math.min(1, wave * 0.45 + hoverBoost * 0.85 + pulseBand * 0.95);
          if (energy < 0.14) continue;

          const idx = (c * 3 + r * 5 + Math.floor(hash * 17) + (wave > 0.65 ? tick : 0)) % charset.length;
          const ch = charset[Math.abs(idx)];

          if (hoverBoost + pulseBand > 0.42) {
            ctx.fillStyle = `rgba(56, 189, 248, ${(0.45 + energy * 0.55).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(148, 163, 184, ${(0.14 + energy * 0.34).toFixed(2)})`;
          }
          ctx.fillText(ch, px, py);
        }
      }

      if (shouldAnimate) {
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
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [shouldAnimate, glyphInput]);

  return (
    <DemoWebsiteShell
      slug="thinkai-glyph-matrix-canvas"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={<canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block pointer-events-none" />}
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px]">
          {GLYPH_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setGlyphInput(preset.glyphs)}
              className={`px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                glyphInput === preset.glyphs
                  ? "bg-white text-black border-white font-bold"
                  : "bg-[#07090f]/90 border-white/[0.12] text-neutral-300 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          ))}

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#050609]/95 border border-[#38bdf8]/45 text-xs">
            <span className="text-[#7dd3fc]">Chars:</span>
            <input
              type="text"
              aria-label="Custom glyph set"
              value={glyphInput}
              onChange={(e) => setGlyphInput(e.target.value)}
              className="w-28 bg-transparent text-white font-mono focus:outline-none"
            />
          </label>
        </div>
      }
    />
  );
}
