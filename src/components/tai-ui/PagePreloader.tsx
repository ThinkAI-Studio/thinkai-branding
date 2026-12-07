"use client";

import React, { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { TAI_EASE } from "@/lib/motion";

const BRAND_CHARS = Array.from("THINKAI-STUDIO");
const ETCH_CHARS = Array.from("BUILD TO OWN");
const TOTAL_DURATION_MS = 3400;
const emptySubscribe = () => () => {};

type PreloaderPhase = "hold" | "burn" | "etch" | "reveal";

interface BeamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function getPhaseFromTime(t: number): PreloaderPhase {
  if (t < 0.18) return "hold";
  if (t < 0.56) return "burn";
  if (t < 0.80) return "etch";
  return "reveal";
}

export function PagePreloader() {
  const prefersReduced = useReducedMotion();
  const isReduced = prefersReduced === true;
  const [isDone, setIsDone] = useState(false);
  const [isLifting, setIsLifting] = useState(false);
  const [timelineT, setTimelineT] = useState(0);

  const handoffSentRef = useRef(false);
  const dismissedRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burnWordRef = useRef<HTMLDivElement>(null);
  const etchWordRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<BeamParticle[]>([]);

  const isLightTheme = useSyncExternalStore(
    emptySubscribe,
    () => document.documentElement.dataset.theme === "light",
    () => false
  );

  const emitHandoff = useCallback(() => {
    if (handoffSentRef.current) return;
    handoffSentRef.current = true;
    window.dispatchEvent(new CustomEvent("thinkai:intro-handoff"));
  }, []);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    emitHandoff();
    if (typeof window !== "undefined") {
      (window as Window & { __taiPreloaderDone?: boolean }).__taiPreloaderDone = true;
    }
    if (typeof document !== "undefined") {
      document.documentElement.dataset.preload = "done";
    }
    setIsDone(true);
    window.dispatchEvent(new CustomEvent("thinkai:intro-complete"));
  }, [emitHandoff]);

  useEffect(() => {
    const isActive =
      typeof document !== "undefined" &&
      document.documentElement.dataset.preload === "active";

    if (!isActive || isReduced) {
      if (typeof window !== "undefined") {
        (window as Window & { __taiPreloaderDone?: boolean }).__taiPreloaderDone = true;
      }
      if (typeof document !== "undefined") {
        document.documentElement.dataset.preload = "done";
      }
      emitHandoff();
      window.dispatchEvent(new CustomEvent("thinkai:intro-complete"));
      const doneTimer = window.setTimeout(() => setIsDone(true), 0);
      return () => window.clearTimeout(doneTimer);
    }

    const start = performance.now();
    let lastNow = start;
    let raf = 0;

    const drawBeamAndParticles = (
      now: number,
      dt: number,
      t: number,
      light: boolean
    ) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vpW = Math.max(1, window.innerWidth);
      const vpH = Math.max(1, window.innerHeight);
      const targetW = Math.round(vpW * dpr);
      const targetH = Math.round(vpH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vpW, vpH);

      const isBurnActive = t >= 0.18 && t < 0.50;
      const isEtchActive = t >= 0.56 && t < 0.80;

      // Synced exact Hero Beam palette (src/components/tai-ui/ocean-shaders.ts)
      const sheathCol = light ? "#dc2626" : "#38bdf8";
      const coreCol = light ? "#991b1b" : "#f4faff";
      const hotCenterCol = light ? "#fee2e2" : "#ffffff";
      const burnGlowCol = light ? "#c21f14" : "#f97316";
      const ashCol = light ? "#57534e" : "#52525b";

      let beamTargetX: number | null = null;
      let beamTargetY: number | null = null;
      let beamAlpha = 0;

      if (isBurnActive && burnWordRef.current) {
        const rect = burnWordRef.current.getBoundingClientRect();
        const u = clamp01((t - 0.18) / 0.32);
        beamTargetX = rect.left + rect.width * u;
        beamTargetY = rect.top + rect.height * 0.52;
        beamAlpha = Math.min(1, u * 10) * Math.min(1, (1 - u) * 10);

        const burstCount = 3;
        for (let i = 0; i < burstCount; i++) {
          const isAsh = Math.random() < 0.42;
          particlesRef.current.push({
            x: beamTargetX + (Math.random() - 0.5) * 6,
            y: beamTargetY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.65) * 2.4,
            vy: isAsh ? 0.5 + Math.random() * 1.6 : -1.2 + Math.random() * 2.8,
            life: 0,
            maxLife: isAsh ? 26 + Math.random() * 16 : 16 + Math.random() * 14,
            size: isAsh ? 1.4 + Math.random() * 1.4 : 1.6 + Math.random() * 1.8,
            color: isAsh ? ashCol : Math.random() < 0.35 ? hotCenterCol : burnGlowCol,
          });
        }
      } else if (isEtchActive && etchWordRef.current) {
        const rect = etchWordRef.current.getBoundingClientRect();
        const u = clamp01((t - 0.56) / 0.24);
        beamTargetX = rect.left + rect.width * u;
        beamTargetY = rect.top + rect.height * 0.5;
        beamAlpha = Math.min(1, u * 12) * Math.min(1, (1 - u) * 10);

        if (Math.random() < 0.85) {
          particlesRef.current.push({
            x: beamTargetX,
            y: beamTargetY + (Math.random() - 0.5) * 5,
            vx: (Math.random() - 0.7) * 1.8,
            vy: -0.9 + Math.random() * 2.0,
            life: 0,
            maxLife: 14 + Math.random() * 10,
            size: 1.3 + Math.random() * 1.2,
            color: Math.random() < 0.35 ? hotCenterCol : sheathCol,
          });
        }
      }

      if (beamTargetX !== null && beamTargetY !== null && beamAlpha > 0.02) {
        // Upper-left orbital axis matching Hero homeSatCenterX (~0.175)
        const originX = vpW * 0.175;
        const originY = -24;
        const flicker = 0.86 + 0.14 * Math.sin(now * 0.045);

        ctx.save();
        if (!light) {
          ctx.globalCompositeOperation = "screen";
        }

        const accentStroke = isBurnActive ? burnGlowCol : sheathCol;

        // Layer 1: Wide thermal/plasma halo
        ctx.globalAlpha = beamAlpha * (light ? 0.22 : 0.32) * flicker;
        ctx.strokeStyle = accentStroke;
        ctx.lineWidth = 22;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(beamTargetX, beamTargetY);
        ctx.stroke();

        // Layer 2: Primary ion sheath (Cyan #38bdf8 dark / Crimson #dc2626 light)
        ctx.globalAlpha = beamAlpha * (light ? 0.72 : 0.86) * flicker;
        ctx.strokeStyle = sheathCol;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(beamTargetX, beamTargetY);
        ctx.stroke();

        // Layer 3: Razor high-energy beam core + hairline center
        ctx.globalAlpha = beamAlpha * 0.96;
        ctx.strokeStyle = coreCol;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(beamTargetX, beamTargetY);
        ctx.stroke();

        ctx.globalAlpha = beamAlpha * 0.95;
        ctx.strokeStyle = hotCenterCol;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(beamTargetX, beamTargetY);
        ctx.stroke();

        // Focal ignition flare at exact contact character
        const flareR = isBurnActive ? 26 : 20;
        const flare = ctx.createRadialGradient(
          beamTargetX,
          beamTargetY,
          0,
          beamTargetX,
          beamTargetY,
          flareR
        );
        flare.addColorStop(0, hotCenterCol);
        flare.addColorStop(0.28, isBurnActive ? burnGlowCol : sheathCol);
        flare.addColorStop(
          1,
          isBurnActive
            ? light ? "rgba(194,31,20,0)" : "rgba(249,115,22,0)"
            : light ? "rgba(220,38,38,0)" : "rgba(56,189,248,0)"
        );
        ctx.globalAlpha = beamAlpha * 0.9;
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(beamTargetX, beamTargetY, flareR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Gravity-driven falling embers & ash shards
      const alive: BeamParticle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.vx *= 0.985;
        p.vy += 0.14 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const alpha = clamp01(1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        ctx.restore();
        alive.push(p);
      }
      particlesRef.current = alive;
    };

    const step = (now: number) => {
      const dt = Math.min((now - lastNow) / 16.67, 2);
      lastNow = now;
      const t = clamp01((now - start) / TOTAL_DURATION_MS);
      setTimelineT(t);
      drawBeamAndParticles(now, dt, t, document.documentElement.dataset.theme === "light");

      if (t >= 0.88) {
        setIsLifting(true);
        emitHandoff();
      }

      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        dismiss();
      }
    };

    raf = requestAnimationFrame(step);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      particlesRef.current = [];
    };
  }, [isReduced, dismiss, emitHandoff]);

  if (isDone || isReduced) return null;

  const progress = Math.round(timelineT * 100);
  const phase = getPhaseFromTime(timelineT);
  const burnProgress = clamp01((timelineT - 0.18) / 0.32);
  const etchProgress = clamp01((timelineT - 0.56) / 0.24);

  const restingInk = isLightTheme ? "#0f172a" : "#ededed";
  const burnHotInk = isLightTheme ? "#c21f14" : "#f97316";
  const burnFlashInk = isLightTheme ? "#991b1b" : "#f4faff";
  const burnCharAsh = isLightTheme ? "#44403c" : "#27272a";
  const etchAccentInk = isLightTheme ? "#dc2626" : "#38bdf8";

  const statusLabel =
    phase === "hold"
      ? "THINKAI-STUDIO"
      : phase === "burn"
        ? "THERMAL BURN"
        : phase === "etch"
          ? "LASER ETCH"
          : "BUILD TO OWN";

  return (
    <motion.div
      id="tai-preload-curtain"
      data-preloader-phase={phase}
      initial={false}
      animate={isLifting ? { opacity: 0, scale: 1.012 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: TAI_EASE.luxury }}
      role="presentation"
      className={`fixed inset-0 z-[99999] flex-col items-center justify-center select-none overflow-hidden ${
        isLightTheme ? "bg-[#f4f5f7] text-[#0f172a]" : "bg-[#010103] text-[#ededed]"
      }`}
    >
      {/* Hero-Synced 3-Layer Laser Beam & Falling Ember Particle Layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />

      {/* Minimal Center Wordmark Stage */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div className="relative inline-flex items-center justify-center min-h-[2.8rem] sm:min-h-[3.6rem]">
          {/* Line 1: Original THINKAI-STUDIO -> Thermal Burn Erosion */}
          <div
            ref={burnWordRef}
            aria-hidden={timelineT >= 0.56}
            className="flex items-center justify-center font-mono text-2xl sm:text-4xl font-extrabold tracking-[0.22em] whitespace-nowrap"
          >
            {BRAND_CHARS.map((ch, idx) => {
              const u = idx / Math.max(1, BRAND_CHARS.length - 1);
              let charColor = restingInk;
              let charOpacity = 1;
              let erodePct = 0;
              let slumpY = 0;
              let charShadow = "none";

              if (timelineT >= 0.52) {
                charOpacity = 0;
              } else if (timelineT >= 0.18) {
                const delta = burnProgress - u;
                if (delta >= -0.04) {
                  if (delta < 0.03) {
                    charColor = burnFlashInk;
                    charShadow = isLightTheme
                      ? "0 0 12px rgba(220,38,38,0.65)"
                      : "0 0 16px rgba(244,250,255,0.95)";
                  } else if (delta < 0.11) {
                    charColor = burnHotInk;
                    erodePct = Math.round(((delta - 0.03) / 0.08) * 58);
                    slumpY = (delta - 0.03) * 28;
                    charShadow = isLightTheme
                      ? "0 0 14px rgba(194,31,20,0.6)"
                      : "0 0 18px rgba(249,115,22,0.85)";
                  } else if (delta <= 0.18) {
                    const tail = clamp01((delta - 0.11) / 0.07);
                    charColor = burnCharAsh;
                    erodePct = Math.round(58 + tail * 42);
                    slumpY = 2.2 + tail * 3.5;
                    charOpacity = Math.max(0, 1 - tail);
                  } else {
                    charOpacity = 0;
                  }
                }
              }

              return (
                <span
                  key={idx}
                  style={{
                    color: charColor,
                    opacity: charOpacity,
                    textShadow: charShadow,
                    clipPath: erodePct > 0 ? `inset(${erodePct}% 0 0 0)` : undefined,
                    transform: slumpY > 0 ? `translateY(${slumpY.toFixed(1)}px)` : undefined,
                  }}
                  className="inline-block will-change-[transform,opacity]"
                >
                  {ch}
                </span>
              );
            })}
          </div>

          {/* Line 2: Beam-Etched BUILD TO OWN */}
          <div
            ref={etchWordRef}
            aria-hidden={timelineT < 0.56}
            className="absolute inset-0 flex items-center justify-center font-mono text-2xl sm:text-4xl font-extrabold tracking-[0.22em] whitespace-nowrap"
          >
            {ETCH_CHARS.map((ch, idx) => {
              const u = idx / Math.max(1, ETCH_CHARS.length - 1);
              let charOpacity = 0;
              let unrevealedPct = 100;
              let charColor = restingInk;
              let charShadow = "none";

              if (timelineT >= 0.56) {
                const revealRatio = clamp01((etchProgress - (u - 0.05)) / 0.10);
                if (revealRatio > 0) {
                  charOpacity = 1;
                  unrevealedPct = Math.round((1 - revealRatio) * 100);
                  const coolRatio = clamp01((etchProgress - (u + 0.03)) / 0.18);
                  if (coolRatio < 0.45) {
                    charColor = etchAccentInk;
                    charShadow = isLightTheme
                      ? "0 0 12px rgba(220,38,38,0.45)"
                      : "0 0 16px rgba(56,189,248,0.8)";
                  } else {
                    charColor = restingInk;
                    charShadow = "none";
                  }
                }
              }

              return (
                <span
                  key={idx}
                  style={{
                    color: charColor,
                    opacity: charOpacity,
                    textShadow: charShadow,
                    clipPath:
                      unrevealedPct > 0 ? `inset(0 ${unrevealedPct}% 0 0)` : undefined,
                  }}
                  className="inline-block whitespace-pre"
                >
                  {ch}
                </span>
              );
            })}
          </div>
        </div>

        {/* Minimal Synchronized 0->100% Progress Bar + Telemetry */}
        <div className="mt-7 w-56 sm:w-64 space-y-2.5">
          <div
            className={`relative w-full h-[2px] rounded-full overflow-hidden ${
              isLightTheme ? "bg-slate-900/15" : "bg-white/[0.12]"
            }`}
          >
            <div
              className={`absolute inset-y-0 left-0 ${
                isLightTheme
                  ? "bg-gradient-to-r from-[#dc2626] via-[#0f172a] to-[#0f172a]"
                  : "bg-gradient-to-r from-[#38bdf8] via-[#e0f2fe] to-[#ffffff]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div
            className={`flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] tai-tabular ${
              isLightTheme ? "text-slate-600" : "text-neutral-400"
            }`}
          >
            <span className={`font-bold ${isLightTheme ? "text-slate-900" : "text-[#ededed]"}`}>
              {String(progress).padStart(2, "0")}%
            </span>
            <span>{statusLabel}</span>
            <button
              type="button"
              onClick={dismiss}
              data-preloader-skip="true"
              className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                isLightTheme
                  ? "text-slate-600 border-slate-900/15 hover:text-slate-950 hover:border-slate-900/35"
                  : "text-neutral-400 border-white/[0.14] hover:text-white hover:border-white/35"
              }`}
            >
              SKIP
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
