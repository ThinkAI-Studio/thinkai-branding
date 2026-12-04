"use client";

import React, { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;
const BRAND_CHARS = Array.from("THINKAI-STUDIO");
const PONYTAIL_GLYPHS = ["$", ">", "{", "}", "[", "]", "|", "~"] as const;
const emptySubscribe = () => () => {};

const SPARK_GLYPHS = [
  { char: "$", x: -164, y: -52, delay: 0.04 },
  { char: ">", x: -116, y: -82, delay: 0.08 },
  { char: "{", x: -68, y: -42, delay: 0.05 },
  { char: "|", x: -22, y: -90, delay: 0.11 },
  { char: "~", x: 22, y: -68, delay: 0.04 },
  { char: "}", x: 64, y: -96, delay: 0.09 },
  { char: "[", x: 112, y: -48, delay: 0.06 },
  { char: "#", x: 158, y: -74, delay: 0.12 },
] as const;

export function PagePreloader() {
  const prefersReduced = useReducedMotion();
  const isReduced = prefersReduced === true;
  const [isDone, setIsDone] = useState(false);
  const [isLifting, setIsLifting] = useState(false);
  const [progress, setProgress] = useState(0);
  const handoffSentRef = useRef(false);
  const dismissedRef = useRef(false);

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

    const totalDuration = 3100;
    const start = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / totalDuration) * 100));
      setProgress(pct);

      if (pct >= 84) {
        setIsLifting(true);
        emitHandoff();
      }

      if (pct < 100) {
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
    };
  }, [isReduced, dismiss, emitHandoff]);

  if (isDone || isReduced) return null;

  const chargeRatio = Math.min(1, progress / 48);
  const isLaserFiring = progress >= 48;
  const isBurning = progress >= 56;
  const beamStroke = isLightTheme ? "#0284c7" : "#f0f9ff";
  const glyphReadyColor = isLightTheme ? "#0f172a" : "#ededed";
  const glyphScrambleColor = isLightTheme ? "#0284c7" : "#38bdf8";

  return (
    <motion.div
      id="tai-preload-curtain"
      initial={false}
      animate={isLifting ? { opacity: 0, scale: 1.012 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: LUXURY_EASE }}
      role="presentation"
      className={`fixed inset-0 z-[99999] flex-col items-center justify-center select-none overflow-hidden ${
        isLightTheme ? "bg-[#f4f5f7] text-[#0f172a]" : "bg-[#000000] text-[#ededed]"
      }`}
    >
      {/* Synchronized Satellite Emitter -> Beam -> Wordmark Burn -> 0-100% Bar */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Top CALIPSO Satellite Emitter & Reticle (strictly centered on left-1/2 beam axis) */}
        <div className="relative mb-10 flex flex-col items-center">
          <div
            className={`font-mono text-[10px] uppercase tracking-[0.26em] mb-3 ${
              isLightTheme ? "text-[#0369a1]" : "text-[#7dd3fc]"
            }`}
          >
            $─ CALIPSO-01 · AZ 17.5° ─$
          </div>

          <div
            className={`relative w-32 h-20 flex items-center justify-center font-mono text-[11px] leading-tight ${
              isLightTheme ? "text-[#0284c7]" : "text-[#7dd3fc]"
            }`}
          >
            {/* Orbital Target Reticle Corners */}
            <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[#38bdf8]/75" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-[#38bdf8]/75" />
            <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-[#38bdf8]/75" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[#38bdf8]/75" />

            {/* Converging Charge Ring shrinking 1.85 -> 0.80 as progress 0->48% */}
            <span
              aria-hidden="true"
              className="absolute w-14 h-14 rounded-full border border-[#38bdf8]/75 transition-transform duration-100"
              style={{
                transform: `scale(${(1.85 - chargeRatio * 1.05).toFixed(2)})`,
                opacity: isLaserFiring ? 0.14 : 0.30 + chargeRatio * 0.70,
              }}
            />

            {/* Dev-Glyph Ponytail CALIPSO Silhouette */}
            <pre
              aria-hidden="true"
              className={`text-[10px] leading-[1.08] select-none ${
                isLightTheme ? "text-[#1e293b]" : "text-[#cbd5e1]"
              }`}
            >
{`   _{[$]}_
[==={|*}===]
   >[#]<`}
            </pre>

            {/* Glowing Aperture Core & Vertical Laser Beam aligned directly to aperture center */}
            <span
              aria-hidden="true"
              className="absolute bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: beamStroke,
                transform: `scale(${(0.45 + chargeRatio * 1.15).toFixed(2)})`,
                boxShadow: `0 0 ${Math.round(8 + chargeRatio * 26)}px rgba(56,189,248,0.95)`,
              }}
            />

            {/* Dead-straight Ion Beam discharging from aperture down through THINKAI-STUDIO */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleY: 0, opacity: 0 }}
              animate={
                isLaserFiring
                  ? { scaleY: 1, opacity: isLifting ? 0.18 : 1 }
                  : { scaleY: 0, opacity: 0 }
              }
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              style={{
                transformOrigin: "top center",
                backgroundColor: beamStroke,
                boxShadow: isLightTheme
                  ? "0 0 18px 3px rgba(2,132,199,0.55)"
                  : "0 0 24px 4px rgba(56,189,248,0.85), 0 0 54px 10px rgba(249,115,22,0.35)",
              }}
              className="pointer-events-none absolute top-[calc(100%-6px)] left-1/2 -translate-x-1/2 w-[2px] h-[65vh]"
            />
          </div>
        </div>

        {/* Center Wordmark Lock & Burn */}
        <div className="relative px-7 py-4">
          <span className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#38bdf8]/75" />
          <span className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#38bdf8]/75" />
          <span className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#38bdf8]/75" />
          <span className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#38bdf8]/75" />

          <div className="flex items-center justify-center font-mono text-2xl sm:text-4xl font-extrabold tracking-[0.22em]">
            {BRAND_CHARS.map((ch, idx) => {
              const lockThreshold = 10 + (idx / BRAND_CHARS.length) * 32;
              const isLocked = progress >= lockThreshold;
              const glyph = isLocked
                ? ch
                : PONYTAIL_GLYPHS[(idx + Math.floor(progress / 4)) % PONYTAIL_GLYPHS.length];
              const distFromCenter = Math.abs(idx - (BRAND_CHARS.length - 1) / 2);
              const burnDelay = distFromCenter * 0.032;

              return (
                <motion.span
                  key={idx}
                  initial={false}
                  animate={
                    isBurning
                      ? {
                          opacity: [1, 1, 0],
                          y: [0, -3, -16 - (idx % 3) * 5],
                          color: [glyphReadyColor, "#f97316", "#7f1d1d"],
                        }
                      : {
                          opacity: isLocked ? 1 : 0.5,
                          y: 0,
                          color: isLocked ? glyphReadyColor : glyphScrambleColor,
                        }
                  }
                  transition={{ duration: 0.65, delay: isBurning ? burnDelay : 0, ease: LUXURY_EASE }}
                  className="inline-block"
                >
                  {glyph}
                </motion.span>
              );
            })}
          </div>

          {/* Monospace Dev/SysOps Ponytail Spark Glyphs on Ignition */}
          {isBurning &&
            SPARK_GLYPHS.map((spark, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={{ opacity: 0, x: spark.x * 0.35, y: 0 }}
                animate={{ opacity: [0, 0.95, 0], x: spark.x, y: spark.y }}
                transition={{ duration: 0.72, delay: spark.delay, ease: "easeOut" }}
                className="pointer-events-none absolute left-1/2 top-1/2 font-mono text-xs text-[#f97316]"
              >
                {spark.char}
              </motion.span>
            ))}
        </div>

        {/* Bottom Synchronized 0->100% Progress Bar + Telemetry */}
        <div className="mt-7 w-64 sm:w-80 space-y-2.5">
          <div
            className={`relative w-full h-[2px] rounded-full overflow-hidden ${
              isLightTheme ? "bg-slate-900/15" : "bg-white/[0.12]"
            }`}
          >
            <div
              className={`absolute inset-y-0 left-0 ${
                isLightTheme
                  ? "bg-gradient-to-r from-[#0284c7] via-[#0f172a] to-[#0f172a]"
                  : "bg-gradient-to-r from-[#38bdf8] via-[#e0f2fe] to-[#ffffff]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div
            className={`flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] tai-tabular ${
              isLightTheme ? "text-slate-600" : "text-neutral-400"
            }`}
          >
            <span className={`font-bold ${isLightTheme ? "text-slate-900" : "text-[#ededed]"}`}>
              {String(progress).padStart(2, "0")}%
            </span>
            <span>
              {progress < 48
                ? "CHARGING APERTURE"
                : progress < 84
                  ? "BEAM DISCHARGE"
                  : "ORBITAL HANDOFF"}
            </span>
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
