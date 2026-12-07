"use client";

import React, { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const PONYTAIL_GLYPHS = ["$", ">", "<", "{", "}", "[", "]", "|", "~", ";", "#", "_"] as const;
const SPIN_GLYPHS = ["{", "}", "[", "]"] as const;

const PONYTAIL_ROWS = [
  "$ > { _ } [ ~ ] | ; < # > { _ } [ ~ ] | ; $ > { _",
  "_   |   {   >   $   }   [   ~   ]   ;   <   #   _",
  "; { _ } $ > [ ~ ] | < # > { _ } $ > [ ~ ] | ; { _",
  "_   ~   [   #   ]   |   $   >   {   _   }   ;   _",
  "$ < { ~ } [ > ] | ; # _ $ < { ~ } [ > ] | ; # _ $",
] as const;

// Single shared module-level clock (160ms) so dozens of Ponytail boxes share 1 timer
let ponytailTick = 0;
let ponytailInterval: number | null = null;
const ponytailListeners = new Set<() => void>();

function ensurePonytailClock() {
  if (typeof window === "undefined") return;
  if (ponytailInterval !== null || ponytailListeners.size === 0) return;

  ponytailInterval = window.setInterval(() => {
    if (document.hidden) return;
    ponytailTick = (ponytailTick + 1) % 10000;
    ponytailListeners.forEach((cb) => cb());
  }, 160);
}

function subscribePonytailTick(listener: () => void) {
  ponytailListeners.add(listener);
  ensurePonytailClock();
  return () => {
    ponytailListeners.delete(listener);
    if (ponytailListeners.size === 0 && ponytailInterval !== null) {
      window.clearInterval(ponytailInterval);
      ponytailInterval = null;
    }
  };
}

function getPonytailSnapshot() {
  return ponytailTick;
}

function getPonytailServerSnapshot() {
  return 0;
}

function usePonytailTick(): number {
  const prefersReduced = useReducedMotion();
  const tick = useSyncExternalStore(
    subscribePonytailTick,
    getPonytailSnapshot,
    getPonytailServerSnapshot
  );
  return prefersReduced ? 0 : tick;
}

function animatePonytailRow(baseRow: string, rowIdx: number, tick: number): string {
  if (tick === 0) return baseRow;
  let out = "";
  for (let col = 0; col < baseRow.length; col++) {
    const ch = baseRow[col];
    if (ch === " ") {
      out += " ";
      continue;
    }
    const wave = Math.sin(col * 0.34 + rowIdx * 1.15 - tick * 0.55);
    if (wave > 0.32) {
      const glyphIdx = Math.abs(col + rowIdx * 2 + tick) % PONYTAIL_GLYPHS.length;
      out += PONYTAIL_GLYPHS[glyphIdx];
    } else {
      out += ch;
    }
  }
  return out;
}

function animatePunctuationInPlace(pattern: string, tick: number): string {
  if (tick === 0) return pattern;
  let out = "";
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    const isPonytailMark =
      ch === "." ||
      ch === ":" ||
      ch === "+" ||
      ch === "/" ||
      ch === "=" ||
      ch === "-" ||
      ch === "$" ||
      ch === ">" ||
      ch === "<" ||
      ch === "{" ||
      ch === "}" ||
      ch === "[" ||
      ch === "]" ||
      ch === "|" ||
      ch === "~" ||
      ch === ";" ||
      ch === "#" ||
      ch === "_";
    if (!isPonytailMark) {
      out += ch;
      continue;
    }
    const pulse = (i + tick) % 4;
    if (pulse === 0 || ch === "." || ch === ":" || ch === "+" || ch === "=" || ch === "-") {
      out += PONYTAIL_GLYPHS[(i + tick) % PONYTAIL_GLYPHS.length];
    } else {
      out += ch;
    }
  }
  return out;
}

interface PonytailCanvasFrameProps {
  code?: string;
  label?: string;
  heightClass?: string;
  rows?: number;
}

/**
 * Continuous zero-jitter Ponytail ASCII character specimen frame.
 * Uses monospace print marks (. : + / = -), strict layout containment,
 * and shared-clock diagonal wave motion without frame shake on hover.
 */
export function PonytailCanvasFrame({
  code = "SPEC-01",
  label = "STREAM STANDBY",
  heightClass = "h-28",
  rows = 4,
}: PonytailCanvasFrameProps) {
  const tick = usePonytailTick();
  const visibleRows = PONYTAIL_ROWS.slice(0, Math.min(PONYTAIL_ROWS.length, rows));
  const spinChar = SPIN_GLYPHS[tick % SPIN_GLYPHS.length];

  return (
    <div
      data-ponytail-canvas-frame=""
      aria-hidden="true"
      style={{ contain: "layout paint" }}
      className={`group/ponytail relative w-full ${heightClass} rounded-lg bg-[#040507] border border-white/[0.08] overflow-hidden flex flex-col justify-between p-2.5 font-mono select-none`}
    >
      {/* Top Registration Marks */}
      <div className="flex items-center justify-between text-[11px] text-neutral-400 leading-none">
        <span>+── {code}</span>
        <span className="inline-flex items-center gap-1 text-[#38bdf8]/75 group-hover/ponytail:text-[#38bdf8] transition-colors">
          <span className="inline-block w-[1ch] text-center">{spinChar}</span>
          <span>:: STAND-BY</span>
        </span>
      </div>

      {/* Continuous Diagonal-Wave Ponytail ASCII Lattice (fixed width, 0px jitter) */}
      <div className="my-auto flex flex-col items-center justify-center gap-1 overflow-hidden">
        {visibleRows.map((line, idx) => (
          <div
            key={idx}
            className="whitespace-pre text-[11px] tracking-[0.10em] text-neutral-400/90 group-hover/ponytail:text-[#38bdf8]/85 transition-colors duration-200 leading-none"
          >
            {animatePonytailRow(line, idx, tick)}
          </div>
        ))}
      </div>

      {/* Bottom Registration Marks */}
      <div className="flex items-center justify-between text-[11px] text-neutral-400 leading-none">
        <span>{label}</span>
        <span>──+</span>
      </div>
    </div>
  );
}

interface PonytailTextLineProps {
  pattern?: string;
  className?: string;
}

/**
 * Monospace Ponytail character line with continuous in-place glyph motion.
 */
export function PonytailTextLine({
  pattern = ":: . / + : = - . : + / . ::",
  className = "",
}: PonytailTextLineProps) {
  const tick = usePonytailTick();
  return (
    <div
      aria-hidden="true"
      style={{ contain: "layout paint" }}
      className={`font-mono text-[11px] tracking-[0.10em] text-neutral-400 select-none truncate whitespace-pre ${className}`}
    >
      {animatePunctuationInPlace(pattern, tick)}
    </div>
  );
}

interface PonytailMetricSlotProps {
  placeholder?: string;
  label?: string;
}

/**
 * Monospace metric slot with live 1ch Ponytail telemetry spinner.
 */
export function PonytailMetricSlot({
  placeholder = "--.--",
  label = "[SYNCING]",
}: PonytailMetricSlotProps) {
  const tick = usePonytailTick();
  const spinChar = SPIN_GLYPHS[tick % SPIN_GLYPHS.length];
  return (
    <div className="inline-flex items-baseline gap-2 font-mono select-none">
      <span className="text-lg font-bold tracking-tight text-neutral-300 tai-tabular">
        {placeholder}
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-neutral-400">
        <span className="inline-block w-[1ch] text-center text-[#38bdf8]/80">{spinChar}</span>
        <span>{label}</span>
      </span>
    </div>
  );
}
