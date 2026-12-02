"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const BRAILLE_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"] as const;
const PIXEL_GLYPHS = ["$", ">", "{", "}", "[", "]", "|", "~"] as const;
const SPIN_PONYTAIL_GLYPHS = ["$", ">", "{", "}", "[", "]", "<", "|", "~", "#", ";", "_"] as const;

/**
 * Interactive text primitive with vertical flip on hover/focus and
 * continuous rotating Ponytail ASCII spin when hovered/held past `holdMs`.
 * Uses a permanent invisible layout anchor so hover/spin produces 0.0px frame jitter.
 */
export function PonytailFlipText({
  text,
  className = "",
  holdMs = 550,
}: {
  text: string;
  className?: string;
  holdMs?: number;
}) {
  const prefersReduced = useReducedMotion();
  const [isFlipped, setIsFlipped] = useState(false);
  const [spinTick, setSpinTick] = useState<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  const stopAll = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (spinTimerRef.current !== null) {
      window.clearInterval(spinTimerRef.current);
      spinTimerRef.current = null;
    }
    setIsFlipped(false);
    setSpinTick(null);
  };

  useEffect(() => stopAll, []);

  const startHoldSpin = () => {
    if (prefersReduced) return;
    setIsFlipped(true);
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      let tick = 0;
      setSpinTick(0);
      if (spinTimerRef.current !== null) window.clearInterval(spinTimerRef.current);
      spinTimerRef.current = window.setInterval(() => {
        tick += 1;
        setSpinTick(tick);
      }, 85);
    }, holdMs);
  };

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  const spunLabel =
    spinTick === null
      ? text
      : Array.from(text)
          .map((ch, idx) =>
            ch === " " ? " " : SPIN_PONYTAIL_GLYPHS[(idx * 3 + spinTick) % SPIN_PONYTAIL_GLYPHS.length]
          )
          .join("");

  return (
    <span
      onMouseEnter={startHoldSpin}
      onMouseLeave={stopAll}
      onPointerDown={startHoldSpin}
      onPointerUp={stopAll}
      onPointerCancel={stopAll}
      onBlur={stopAll}
      className={`relative inline-flex items-center justify-center overflow-hidden h-[1.18em] leading-none select-none ${className}`}
    >
      <span className="sr-only">{text}</span>
      {/* Permanent invisible layout anchor locks exact width/height to prevent any hover/spin jitter */}
      <span aria-hidden="true" className="invisible pointer-events-none whitespace-nowrap">
        {text}
      </span>

      {spinTick !== null ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center overflow-hidden whitespace-nowrap font-mono tracking-[0.02em] text-[#38bdf8]"
        >
          {spunLabel}
        </span>
      ) : (
        <>
          <span
            aria-hidden="true"
            className={`absolute inset-0 flex items-center justify-center whitespace-nowrap leading-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isFlipped ? "-translate-y-[130%]" : "translate-y-0"
            }`}
          >
            {text}
          </span>
          <span
            aria-hidden="true"
            className={`absolute inset-0 flex items-center justify-center whitespace-nowrap leading-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isFlipped ? "translate-y-0" : "translate-y-[130%]"
            }`}
          >
            {text}
          </span>
        </>
      )}
    </span>
  );
}

/**
 * Stepped rectangular cursor blinking via CSS steps(1, end).
 */
export function PixelCaret({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block w-[0.55em] h-[0.92em] bg-[#38bdf8] align-middle tai-pixel-blink ${className}`}
    />
  );
}

/**
 * Lightweight 120ms Braille status spinner for CLI telemetry.
 */
export function BrailleSpinner({ className = "" }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % BRAILLE_FRAMES.length);
    }, 120);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  return (
    <span aria-hidden="true" className={`inline-block font-mono leading-none ${className}`}>
      {prefersReduced ? "⣿" : BRAILLE_FRAMES[frame]}
    </span>
  );
}

/**
 * Stepped pixel/ASCII decode effect on hover.
 * Renders the exact canonical text on SSR and under reduced motion.
 */
export function PixelDecodeText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [decodeStep, setDecodeStep] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const triggerDecode = () => {
    if (prefersReduced) return;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);

    let step = 0;
    const totalSteps = 6;
    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= totalSteps) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setDecodeStep(null);
        return;
      }
      setDecodeStep(step);
    }, 34);
  };

  const display =
    decodeStep === null || prefersReduced
      ? text
      : Array.from(text)
          .map((ch, idx) => {
            if (ch === " " || ch === "·") return ch;
            if (idx / Math.max(1, text.length) < decodeStep / 6) return ch;
            return PIXEL_GLYPHS[(idx + decodeStep) % PIXEL_GLYPHS.length];
          })
          .join("");

  return (
    <span onMouseEnter={triggerDecode} className={className}>
      {display}
    </span>
  );
}

const THINKAI_BITMAP: Record<string, string[]> = {
  T: ["#####", "..#..", "..#..", "..#..", "..#.."],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
  K: ["#..#.", "#.#..", "##...", "#.#..", "#..#."],
  A: [".###.", "#...#", "#####", "#...#", "#...#"],
};

/**
 * Pure Ponytail ASCII character-matrix wordmark for CRT terminal header.
 */
export function PixelBitmapWord({
  word = "THINKAI",
  tone = "ocean",
  className = "",
}: {
  word?: string;
  tone?: "ocean" | "emerald";
  className?: string;
}) {
  const letters = Array.from(word.toUpperCase()).filter((c) => c in THINKAI_BITMAP);
  const textColor = tone === "emerald" ? "text-[#a7f3d0]" : "text-[#e8f6ff]";
  const accentColor = tone === "emerald" ? "text-[#4ade80]/55" : "text-[#38bdf8]/55";
  const rows = [0, 1, 2, 3, 4];

  return (
    <div
      aria-label={word}
      className={`inline-flex flex-col font-mono text-[9px] sm:text-[10px] leading-[1.08] tracking-[0.06em] select-none ${textColor} ${className}`}
    >
      {rows.map((rIdx) => (
        <div key={rIdx} aria-hidden="true" className="flex items-center gap-2 whitespace-pre">
          {letters.map((char, cIdx) => {
            const line = THINKAI_BITMAP[char][rIdx] ?? "";
            return (
              <span key={`${char}-${cIdx}`}>
                {Array.from(line).map((cell, xIdx) =>
                  cell === "#" ? (
                    <span key={xIdx}>#</span>
                  ) : (
                    <span key={xIdx} className={accentColor}>
                      ·
                    </span>
                  )
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
