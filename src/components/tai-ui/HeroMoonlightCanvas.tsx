"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

interface HeroMoonlightCanvasProps {
  className?: string;
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/**
 * Concept A - Moonlight Glitter Path (dither-laser-dark-mode restraint):
 * Lightweight 2D ordered-dither canvas rendering a Lunar Seafoam (#e8f6ff)
 * vertical reflection pillar over a Deep Adriatic (#061a2c) horizon on #030305 Obsidian.
 * Auto-pauses when scrolled past the Hero via IntersectionObserver.
 */
export function HeroMoonlightCanvas({ className = "" }: HeroMoonlightCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let rafId = 0;
    let isVisible = true;
    let targetShiftX = 0;
    let currentShiftX = 0;
    let width = 0;
    let height = 0;
    const cell = 6; // CSS px ordered dither cell

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId) {
          rafId = window.requestAnimationFrame(draw);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      targetShiftX = (e.clientX / window.innerWidth - 0.5) * 42;
    };
    if (finePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const start = performance.now();
    const draw = (now: number) => {
      rafId = 0;
      if (!isVisible) return;

      const t = (now - start) * 0.001;
      currentShiftX += (targetShiftX - currentShiftX) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5 + currentShiftX;
      const horizonY = height * 0.84;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);

      for (let r = 0; r < rows; r++) {
        const y = r * cell;
        const ny = y / height;
        // Subtle wave shimmer along vertical axis
        const wave = Math.sin(ny * 18 - t * 1.35) * 10 + Math.sin(ny * 34 + t * 0.85) * 4;
        const distHorizon = Math.abs(y - horizonY);
        const horizonBand = Math.exp(-(distHorizon * distHorizon) / (2 * (height * 0.08) ** 2));

        // Vertical beam narrows toward top, fans out at ocean horizon
        const beamSigma = (16 + ny * 38 + horizonBand * 220);

        for (let c = 0; c < cols; c++) {
          const x = c * cell;
          const dx = x - (centerX + wave * (0.25 + ny * 0.75));
          const pillar = Math.exp(-(dx * dx) / (2 * beamSigma * beamSigma));
          const horizonGlow = horizonBand * Math.exp(-(dx * dx) / (2 * (width * 0.28) ** 2)) * 0.72;
          const intensity = Math.min(1, pillar * (0.35 + ny * 0.65) + horizonGlow);

          if (intensity < 0.07) continue;

          const threshold = (BAYER_4X4[r & 3][c & 3] + 0.5) / 16;
          if (intensity > threshold) {
            if (intensity > 0.78) {
              ctx.fillStyle = "rgba(232, 246, 255, 0.72)"; // Lunar Seafoam #e8f6ff
            } else if (intensity > 0.42) {
              ctx.fillStyle = "rgba(56, 189, 248, 0.42)"; // Glacier Cyan #38bdf8
            } else {
              ctx.fillStyle = "rgba(41, 133, 184, 0.28)"; // Venice Sapphire #2985b8
            }
            ctx.fillRect(x, y, cell - 2, cell - 2);
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      if (finePointer) window.removeEventListener("pointermove", onPointerMove);
    };
  }, [prefersReduced]);

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {/* Static Obsidian + Venice Sapphire ambient anchor (also serves reduced-motion) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 52% at 50% 84%, rgba(41, 133, 184, 0.22), rgba(6, 26, 44, 0.14) 48%, transparent 78%), radial-gradient(12% 65% at 50% 42%, rgba(232, 246, 255, 0.08), transparent 72%)",
        }}
      />
      {!prefersReduced && <canvas ref={canvasRef} className="block w-full h-full opacity-90" />}
      {/* Top & bottom obsidian fade so Hero blends seamlessly into adjacent compartments */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(3,3,5,0.65) 0%, transparent 22%, transparent 78%, #030305 100%)",
        }}
      />
    </div>
  );
}
