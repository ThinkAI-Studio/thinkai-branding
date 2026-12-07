"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Check } from "@/components/tai-ui/icons";
import { useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";

const DETONATION_GLYPHS = ["$", ">", "{", "}", "[", "]", "|", "#", "~"] as const;

export function OceanStirZone() {
  const router = useRouter();
  const { language } = useLanguage();
  const prefersReduced = useReducedMotion();
  const t = copy[language];

  const [isHovered, setIsHovered] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isEquilibrium, setIsEquilibrium] = useState(false);
  const [isDetonating, setIsDetonating] = useState(false);

  const oceanZoneRef = useRef<HTMLDivElement>(null);
  const detonationCanvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);

  const rafIdRef = useRef<number | null>(null);
  const equilibriumTimerRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointerPosRef = useRef({ x: 0, y: 0 });

  const updateStirBridge = useCallback((stir: number, clientX?: number, clientY?: number) => {
    if (typeof window !== "undefined" && "__setOceanStir" in window) {
      const bridge = (window as Record<string, unknown>).__setOceanStir;
      if (typeof bridge === "function") {
        if (typeof clientX === "number" && typeof clientY === "number") {
          const nx = clientX / window.innerWidth;
          const ny = clientY / window.innerHeight;
          bridge(stir, nx, ny);
        } else {
          bridge(stir);
        }
      }
    }
  }, []);

  const updatePillPosition = (clientX: number, clientY: number, isTouch = false) => {
    if (!pillRef.current) return;
    const offsetX = isTouch ? -60 : 18;
    const offsetY = isTouch ? -50 : 18;
    pillRef.current.style.transform = `translate3d(${clientX + offsetX}px, ${clientY + offsetY}px, 0)`;
  };

  const stopHolding = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    activePointerIdRef.current = null;
    updateStirBridge(0.0);

    if (!isEquilibrium) {
      setIsHolding(false);
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = "56.54";
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = t.ocean.holdPrompt;
      }
    }
  }, [isEquilibrium, t.ocean.holdPrompt, updateStirBridge]);

  const startHolding = (clientX: number, clientY: number, pointerId: number, isTouch = false) => {
    activePointerIdRef.current = pointerId;
    lastPointerPosRef.current = { x: clientX, y: clientY };

    updatePillPosition(clientX, clientY, isTouch);
    updateStirBridge(0.25, clientX, clientY);

    setIsHolding(true);
    setIsEquilibrium(false);

    if (circleRef.current) {
      circleRef.current.style.strokeDashoffset = "56.54";
    }

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
    }

    const startTime = performance.now();
    const duration = 1200;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));

      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = `${56.54 - (56.54 * pct) / 100}`;
      }

      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${t.ocean.stirring} ${pct}%`;
      }

      updateStirBridge(0.25 + (pct / 100) * 0.5, lastPointerPosRef.current.x, lastPointerPosRef.current.y);

      if (pct < 100) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
        setIsEquilibrium(true);
        setIsDetonating(true);
        updateStirBridge(1.0, lastPointerPosRef.current.x, lastPointerPosRef.current.y);
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const isTouch = e.pointerType === "touch";
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture fails
    }
    setIsHovered(true);
    startHolding(e.clientX, e.clientY, e.pointerId, isTouch);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const isTouch = e.pointerType === "touch";
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
    updatePillPosition(e.clientX, e.clientY, isTouch);

    if (isHolding) {
      updateStirBridge(0.75, e.clientX, e.clientY);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    if (e.pointerType === "touch") {
      setIsHovered(false);
    }
    stopHolding();
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    if (e.pointerType === "touch") {
      setIsHovered(false);
    }
    stopHolding();
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") {
      setIsHovered(true);
      updatePillPosition(e.clientX, e.clientY, false);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") {
      setIsHovered(false);
      stopHolding();
    }
  };

  useEffect(() => {
    if (!isDetonating) return;

    const finishOvercharge = () => {
      try {
        sessionStorage.setItem("thinkai_overcharge_404", "1");
      } catch {
        // ignore
      }
      updateStirBridge(0.0);
      router.push("/orbital-overcharge-404");
    };

    if (prefersReduced) {
      const id = setTimeout(finishOvercharge, 140);
      return () => clearTimeout(id);
    }

    const canvas = detonationCanvasRef.current;
    if (!canvas) {
      const id = setTimeout(finishOvercharge, 180);
      return () => clearTimeout(id);
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      finishOvercharge();
      return;
    }

    ctx.scale(dpr, dpr);
    const cell = 8;
    const cols = Math.ceil(vw / cell);
    const rows = Math.ceil(vh / cell);
    const zoneRect = oceanZoneRef.current?.getBoundingClientRect();
    const originX = vw * 0.5;
    const originY = zoneRect ? Math.min(vh * 0.84, Math.max(vh * 0.35, zoneRect.top - 32)) : vh * 0.78;
    const maxDist = Math.hypot(Math.max(originX, vw - originX), Math.max(originY, vh - originY)) + 40;
    const voidFill = document.documentElement.dataset.theme === "light" ? "#f4f5f7" : "#010103";

    const duration = 620;
    const start = performance.now();
    let animId = 0;

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 2.2);
      const frontR = ease * maxDist * 1.15;
      const beamHalfW = ease * vw * 0.58;

      ctx.clearRect(0, 0, vw, vh);
      ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let r = 0; r < rows; r++) {
        const py = r * cell + cell * 0.5;
        for (let c = 0; c < cols; c++) {
          const px = c * cell + cell * 0.5;
          const seed = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453) % 1;
          const jitter = (seed - 0.5) * 30;

          const radialDist = Math.hypot(px - originX, (py - originY) * 0.92) + jitter;
          const beamDist = py <= originY ? Math.abs(px - originX) * 1.35 + jitter : maxDist;
          const hitRadial = frontR - radialDist;
          const hitBeam = beamHalfW - beamDist;
          const penetration = Math.max(hitRadial, hitBeam);

          if (penetration < 0) continue;

          if (penetration < 18) {
            ctx.fillStyle = "#fff7ed";
            ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
          } else if (penetration < 52) {
            ctx.fillStyle = seed > 0.45 ? "#f97316" : "#38bdf8";
            ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
            if (seed > 0.65 && (c + r) % 2 === 0) {
              ctx.fillStyle = "#010103";
              ctx.fillText(DETONATION_GLYPHS[(c + r + Math.floor(t * 16)) % DETONATION_GLYPHS.length], px, py);
            }
          } else if (penetration < 96 && seed > 0.35) {
            ctx.fillStyle = "rgba(1, 1, 3, 0.92)";
            ctx.fillRect(c * cell, r * cell, cell, cell);
            if (seed > 0.72) {
              ctx.fillStyle = seed > 0.85 ? "#f97316" : "#38bdf8";
              ctx.fillText(DETONATION_GLYPHS[(c * 3 + r) % DETONATION_GLYPHS.length], px, py);
            }
          } else {
            ctx.fillStyle = voidFill;
            ctx.fillRect(c * cell, r * cell, cell, cell);
          }
        }
      }

      if (t < 1) {
        animId = requestAnimationFrame(frame);
      } else {
        finishOvercharge();
      }
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [isDetonating, prefersReduced, router, updateStirBridge]);

  useEffect(() => {
    const eqTimer = equilibriumTimerRef.current;
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      clearTimeout(eqTimer);
      updateStirBridge(0.0);
    };
  }, [updateStirBridge]);

  return (
    <div
      id="interactive-ocean-zone"
      ref={oceanZoneRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className="tai-ocean-interactive-zone relative z-30 w-full h-[350px] sm:h-[400px] bg-transparent overflow-hidden select-none"
      style={{ touchAction: "pan-y" }}
    >
      {isDetonating && (
        <canvas
          ref={detonationCanvasRef}
          aria-hidden="true"
          className="fixed inset-0 z-[99998] pointer-events-none"
        />
      )}

      {/* Floating Indicator (Tracked with direct transform without React 60fps re-renders) */}
      <div
        ref={pillRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 9999,
          pointerEvents: "none",
          opacity: isHovered || isHolding ? 1 : 0,
          transition: "opacity 0.2s ease",
        }}
        className={`tai-hold-pill ${isHolding ? "is-holding" : ""}`}
      >
        <svg aria-hidden="true" className="tai-hold-ring" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="2.5" />
          <circle
            ref={circleRef}
            cx="12"
            cy="12"
            r="9"
            fill="none"
            strokeWidth="2.5"
            strokeDasharray={56.54}
            strokeDashoffset={56.54}
            strokeLinecap="round"
            className="tai-hold-ring-circle"
          />
        </svg>

        <span className="flex items-center gap-2 font-mono text-[11px] sm:text-xs">
          {isEquilibrium ? (
            <span key="eq" className="contents">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-emerald-300 font-bold tracking-wide">
                {t.ocean.equilibrium}
              </span>
            </span>
          ) : isHolding ? (
            <span key="hold" className="contents">
              <span className="w-2 h-2 rounded-full bg-[#f97316] shadow-[0_0_8px_rgba(249,115,22,0.9)] animate-pulse shrink-0" />
              <span ref={progressTextRef}>{`${t.ocean.stirring} 0%`}</span>
            </span>
          ) : (
            <span key="idle">{t.ocean.holdPrompt}</span>
          )}
        </span>
      </div>
    </div>
  );
}

export default OceanStirZone;
