"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const SWEEP_GLYPHS = ["$", ">", "{", "}", "[", "]", "|", "~", "#"] as const;

interface SweepRequestDetail {
  targetTheme?: "light" | "dark";
  logoX?: number;
  logoY?: number;
}

function commitTheme(theme: "light" | "dark") {
  const root = document.documentElement;
  root.dataset.theme = theme;
  try {
    localStorage.setItem("thinkai_theme", theme);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent("thinkai:theme-changed", { detail: { theme } }));
}

export function ThemeSweepOverlay() {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeSweepRef = useRef<number | null>(null);
  const [isSweeping, setIsSweeping] = useState(false);

  useEffect(() => {
    const onSweepStart = (e: Event) => {
      const detail = (e as CustomEvent<SweepRequestDetail>).detail;
      const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      const targetTheme = detail?.targetTheme ?? (current === "dark" ? "light" : "dark");
      if (targetTheme === current) return;

      if (prefersReduced) {
        commitTheme(targetTheme);
        return;
      }

      if (activeSweepRef.current !== null) {
        cancelAnimationFrame(activeSweepRef.current);
        activeSweepRef.current = null;
      }

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const logoX = typeof detail?.logoX === "number" ? detail.logoX : vw < 640 ? 28 : 56;
      const logoY = typeof detail?.logoY === "number" ? detail.logoY : vh < 640 ? 28 : 38;

      setIsSweeping(true);
      window.dispatchEvent(
        new CustomEvent("thinkai:theme-sweep-state", {
          detail: { active: true, phase: "move", targetTheme, logoX, logoY },
        })
      );

      let themeCommitted = false;
      let lastPhase = "move";
      const start = performance.now();
      const totalMs = 1380;

      const step = (now: number) => {
        const elapsed = now - start;
        const p = Math.min(1, elapsed / totalMs);

        let phase = "move";
        if (elapsed >= 420 && elapsed < 620) phase = "charge";
        else if (elapsed >= 620 && elapsed < 840) phase = "sweep-h";
        else if (elapsed >= 840 && elapsed < 1220) phase = "sweep-diag";
        else if (elapsed >= 1220) phase = "return";

        if (phase !== lastPhase) {
          lastPhase = phase;
          window.dispatchEvent(
            new CustomEvent("thinkai:theme-sweep-state", {
              detail: { active: true, phase, targetTheme, logoX, logoY },
            })
          );
        }

        if (!themeCommitted && elapsed >= 980) {
          themeCommitted = true;
          commitTheme(targetTheme);
        }

        const canvas = canvasRef.current;
        if (canvas) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (canvas.width !== Math.floor(vw * dpr) || canvas.height !== Math.floor(vh * dpr)) {
            canvas.width = Math.floor(vw * dpr);
            canvas.height = Math.floor(vh * dpr);
          }
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.clearRect(0, 0, vw, vh);

            const cell = 8;
            const beamCol = targetTheme === "light" ? "#dc2626" : "#38bdf8";
            const coreCol = targetTheme === "light" ? "#fee2e2" : "#f4faff";

            ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            // Phase 3: Tight converging 4px micro-pixel sparks around satellite at (logoX, logoY)
            if (elapsed >= 400 && elapsed < 640) {
              const ct = Math.min(1, (elapsed - 400) / 220);
              const r = (1 - ct * ct) * 38 + 6;
              for (let a = 0; a < 14; a++) {
                const ang = (a / 14) * Math.PI * 2 + ct * 4.2;
                const gx = Math.round((logoX + Math.cos(ang) * r) / 4) * 4;
                const gy = Math.round((logoY + Math.sin(ang) * r) / 4) * 4;
                ctx.fillStyle = a % 2 === 0 ? beamCol : coreCol;
                ctx.fillRect(gx, gy, 4, 4);
              }
            }

            // Phase 4a: Razor-sharp horizontal laser left -> right with trailing micro-sparks
            if (elapsed >= 620 && elapsed < 840) {
              const ht = Math.min(1, (elapsed - 620) / 220);
              const easeH = 1 - Math.pow(1 - ht, 3);
              const tipX = logoX + (vw - logoX) * easeH;
              const segs = Math.max(12, Math.floor((tipX - logoX) / 10));

              ctx.fillStyle = beamCol;
              ctx.fillRect(logoX, logoY - 2, tipX - logoX, 4);
              ctx.fillStyle = coreCol;
              ctx.fillRect(logoX, logoY - 1, tipX - logoX, 2);

              for (let i = 0; i <= segs; i += 2) {
                const bx = Math.round((logoX + ((tipX - logoX) * i) / segs) / cell) * cell;
                const jitterY = Math.round(Math.sin(i * 1.7 + ht * 16) * 8);
                ctx.fillStyle = i % 4 === 0 ? coreCol : beamCol;
                ctx.fillRect(bx, logoY + jitterY, 4, 4);
                if (i % 6 === 0) {
                  ctx.fillStyle = beamCol;
                  ctx.fillText(
                    SWEEP_GLYPHS[(i + Math.floor(ht * 10)) % SWEEP_GLYPHS.length],
                    bx + 3,
                    logoY + jitterY + 9
                  );
                }
              }
            }

            // Phase 4b: Silky diagonal micro-pixel ribbon sweeping (vw, logoY) -> (0, vh)
            if (elapsed >= 840 && elapsed < 1260) {
              const dt = Math.min(1, (elapsed - 840) / 380);
              const ease = dt < 0.5 ? 4 * dt * dt * dt : 1 - Math.pow(-2 * dt + 2, 3) / 2;
              const fadeAfter = elapsed > 1160 ? Math.max(0, 1 - (elapsed - 1160) / 100) : 1;

              const endX = vw * (1 - ease);
              const endY = logoY + (vh - logoY) * ease;
              const front = ease * 1.12;
              const bandWidth = 0.048;

              ctx.globalAlpha = fadeAfter;

              // Only iterate narrow diagonal ribbon window (O(perimeter) instead of O(W*H)) -> silky 60fps
              const rows = Math.ceil(vh / cell);
              const cols = Math.ceil(vw / cell);
              for (let r = 0; r < rows; r++) {
                const nv = r / Math.max(1, rows);
                const uMin = Math.max(0, (0.55 * nv - (front - 0.45)) / 0.45);
                const uMax = Math.min(1, (0.55 * nv - (front - bandWidth - 0.45)) / 0.45);
                if (uMax < 0 || uMin > 1) continue;
                const cStart = Math.max(0, Math.floor(uMin * cols));
                const cEnd = Math.min(cols - 1, Math.ceil(uMax * cols));
                const py = r * cell;

                for (let c = cStart; c <= cEnd; c++) {
                  const nu = c / Math.max(1, cols);
                  const waveCoord = (1 - nu) * 0.45 + nv * 0.55;
                  const delta = front - waveCoord;
                  if (delta < 0 || delta > bandWidth) continue;

                  const seed = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453) % 1;
                  if (seed < 0.36 && delta > 0.015) continue;

                  const px = c * cell;
                  if (delta < 0.014) {
                    ctx.fillStyle = coreCol;
                    ctx.fillRect(px, py, 5, 5);
                  } else if (delta < 0.032) {
                    ctx.fillStyle = beamCol;
                    ctx.fillRect(px, py, 4, 4);
                  } else if ((c + r) % 5 === 0) {
                    ctx.fillStyle = beamCol;
                    ctx.fillText(
                      SWEEP_GLYPHS[(c + r + Math.floor(dt * 14)) % SWEEP_GLYPHS.length],
                      px + 4,
                      py + 4
                    );
                  }
                }
              }

              // Crisp razor shaft from satellite (logoX, logoY) -> (endX, endY)
              if (elapsed < 1200) {
                ctx.strokeStyle = beamCol;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(logoX, logoY);
                ctx.lineTo(endX, endY);
                ctx.stroke();

                ctx.strokeStyle = coreCol;
                ctx.lineWidth = 1.25;
                ctx.beginPath();
                ctx.moveTo(logoX, logoY);
                ctx.lineTo(endX, endY);
                ctx.stroke();
              }
              ctx.globalAlpha = 1;
            }

            ctx.restore();
          }
        }

        if (p < 1) {
          activeSweepRef.current = requestAnimationFrame(step);
        } else {
          activeSweepRef.current = null;
          setIsSweeping(false);
          window.dispatchEvent(
            new CustomEvent("thinkai:theme-sweep-state", {
              detail: { active: false, phase: "idle", targetTheme, logoX, logoY },
            })
          );
        }
      };

      activeSweepRef.current = requestAnimationFrame(step);
    };

    window.addEventListener("thinkai:theme-sweep-start", onSweepStart);
    return () => {
      window.removeEventListener("thinkai:theme-sweep-start", onSweepStart);
      if (activeSweepRef.current !== null) {
        cancelAnimationFrame(activeSweepRef.current);
      }
    };
  }, [prefersReduced]);

  if (!isSweeping) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="theme-sweep-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-[99990] pointer-events-none"
    />
  );
}
