"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@/components/tai-ui/icons";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { useLanguage } from "@/context/LanguageContext";

const BARCODE_BARS: readonly [number, number][] = [
  [2, 2],
  [6, 1],
  [9, 3],
  [14, 1],
  [17, 2],
  [21, 1],
  [24, 3],
  [29, 2],
  [33, 1],
  [36, 2],
  [40, 1],
  [43, 3],
  [48, 2],
  [52, 1],
  [55, 2],
  [59, 3],
  [64, 1],
  [67, 2],
  [71, 1],
  [74, 2],
  [78, 3],
  [83, 1],
  [86, 2],
  [90, 2],
  [94, 1],
  [97, 3],
  [102, 2],
  [106, 1],
  [109, 3],
];

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

/**
 * Smooth hyperbolic rubber-band curve so pulling in any 360deg direction
 * stretches elastically without a rigid clamp stop.
 */
function rubberBand(raw: number, limit: number): number {
  if (raw === 0) return 0;
  return (raw * limit) / (Math.abs(raw) + limit * 0.58);
}

interface PhysicsState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  gx: number;
  gy: number;
  hoverOpacity: number;
  targetX: number;
  targetY: number;
  hoverRx: number;
  hoverRy: number;
  hoverGx: number;
  hoverGy: number;
  isDragging: boolean;
  isHovered: boolean;
  lastTimestamp: number;
  pointerId: number | null;
  dragStartClientX: number;
  dragStartClientY: number;
  dragOriginX: number;
  dragOriginY: number;
  stageWidth: number;
  stageHeight: number;
}

export function AboutBadgeSection({ onOpenAbout }: { onOpenAbout: () => void }) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion() === true;

  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardShellRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const foilRef = useRef<HTMLDivElement>(null);
  const portraitVeilRef = useRef<HTMLDivElement>(null);

  const strapLeftEdgeRef = useRef<SVGPathElement>(null);
  const strapLeftBodyRef = useRef<SVGPathElement>(null);
  const strapLeftWeaveRef = useRef<SVGPathElement>(null);
  const strapLeftTracerRef = useRef<SVGPathElement>(null);

  const strapRightEdgeRef = useRef<SVGPathElement>(null);
  const strapRightBodyRef = useRef<SVGPathElement>(null);
  const strapRightWeaveRef = useRef<SVGPathElement>(null);
  const strapRightTracerRef = useRef<SVGPathElement>(null);

  const clipGroupRef = useRef<SVGGElement>(null);
  const rafRef = useRef<number | null>(null);
  const ensureLoopRef = useRef<() => void>(() => {});

  const physRef = useRef<PhysicsState>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    vrx: 0,
    vry: 0,
    vrz: 0,
    gx: 50,
    gy: 30,
    hoverOpacity: 0,
    targetX: 0,
    targetY: 0,
    hoverRx: 0,
    hoverRy: 0,
    hoverGx: 50,
    hoverGy: 30,
    isDragging: false,
    isHovered: false,
    lastTimestamp: 0,
    pointerId: null,
    dragStartClientX: 0,
    dragStartClientY: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    stageWidth: 560,
    stageHeight: 575,
  });

  const applyVisualFrame = useCallback(() => {
    const p = physRef.current;
    const W = Math.max(300, p.stageWidth);
    const H = Math.max(500, p.stageHeight);
    const anchorX = W * 0.5;
    const mountY = 13;
    const restTopY = H < 555 ? 114 : 126;

    const cardEl = cardShellRef.current;
    if (cardEl) {
      cardEl.style.transform = `translate3d(calc(-50% + ${p.x.toFixed(2)}px), ${p.y.toFixed(2)}px, 0) perspective(980px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;
    }

    const glareEl = glareRef.current;
    if (glareEl) {
      const opacity = clamp(
        p.hoverOpacity + Math.min(0.45, (Math.hypot(p.x, p.y) / 145) * 0.34),
        0.16,
        0.85
      );
      glareEl.style.opacity = opacity.toFixed(3);
      glareEl.style.background = `radial-gradient(circle at ${p.gx.toFixed(1)}% ${p.gy.toFixed(1)}%, rgba(56, 189, 248, 0.22), rgba(255, 255, 255, 0.08) 32%, transparent 64%)`;
    }

    const foilEl = foilRef.current;
    if (foilEl) {
      const foilShift = clamp(p.gx * 0.6 + p.ry * 1.4, 0, 100);
      foilEl.style.backgroundPosition = `50% ${foilShift.toFixed(1)}%`;
    }

    const veilEl = portraitVeilRef.current;
    if (veilEl) {
      veilEl.style.opacity = p.isDragging || p.isHovered ? "0.86" : "1";
    }

    // Swivel ring locks onto the badge top slot (`transformOrigin: "50% 14px"`)
    const clipX = anchorX + p.x;
    const clipY = restTopY + p.y + 14;
    const rad = (p.rz * Math.PI) / 180;

    // Strap ends meet left/right of brushed steel crimp collar (`y = -24` relative to swivel ring)
    const claspTopX = clipX + 24 * Math.sin(rad);
    const claspTopY = clipY - 24 * Math.cos(rad);
    const strapHalf = 10;

    const leftTipX = claspTopX - strapHalf * Math.cos(rad);
    const leftTipY = claspTopY - strapHalf * Math.sin(rad);
    const rightTipX = claspTopX + strapHalf * Math.cos(rad);
    const rightTipY = claspTopY + strapHalf * Math.sin(rad);

    const mountLeftX = anchorX - 30;
    const mountRightX = anchorX + 30;

    const displacement = Math.hypot(p.x, p.y);
    const tension = clamp(displacement / 145, 0, 1);
    const slackBow = p.y < 0 ? Math.min(72, Math.abs(p.y) * 0.72) : Math.max(0, 8 - tension * 8);

    const ctrlLeftX = (mountLeftX + leftTipX) * 0.5 - slackBow * 0.68 - p.vx * 0.008;
    const ctrlLeftY = (mountY + leftTipY) * 0.5 + slackBow * 0.35;
    const ctrlRightX = (mountRightX + rightTipX) * 0.5 + slackBow * 0.68 - p.vx * 0.008;
    const ctrlRightY = (mountY + rightTipY) * 0.5 + slackBow * 0.35;

    // Left runs top->bottom, right runs bottom->top so continuous woven print reads symmetrically
    const dLeft = `M ${mountLeftX.toFixed(1)} ${mountY.toFixed(1)} Q ${ctrlLeftX.toFixed(1)} ${ctrlLeftY.toFixed(1)} ${leftTipX.toFixed(1)} ${leftTipY.toFixed(1)}`;
    const dRight = `M ${rightTipX.toFixed(1)} ${rightTipY.toFixed(1)} Q ${ctrlRightX.toFixed(1)} ${ctrlRightY.toFixed(1)} ${mountRightX.toFixed(1)} ${mountY.toFixed(1)}`;

    strapLeftEdgeRef.current?.setAttribute("d", dLeft);
    strapLeftBodyRef.current?.setAttribute("d", dLeft);
    strapLeftWeaveRef.current?.setAttribute("d", dLeft);
    strapLeftTracerRef.current?.setAttribute("d", dLeft);

    strapRightEdgeRef.current?.setAttribute("d", dRight);
    strapRightBodyRef.current?.setAttribute("d", dRight);
    strapRightWeaveRef.current?.setAttribute("d", dRight);
    strapRightTracerRef.current?.setAttribute("d", dRight);

    const tracerOpacity = (0.35 + tension * 0.55).toFixed(2);
    strapLeftTracerRef.current?.setAttribute("stroke-opacity", tracerOpacity);
    strapRightTracerRef.current?.setAttribute("stroke-opacity", tracerOpacity);

    clipGroupRef.current?.setAttribute(
      "transform",
      `translate(${clipX.toFixed(2)} ${clipY.toFixed(2)}) rotate(${p.rz.toFixed(2)})`
    );
  }, []);

  const ensureLoop = useCallback(() => {
    ensureLoopRef.current();
  }, []);

  useEffect(() => {
    const stepPhysics = (now: number) => {
      const p = physRef.current;
      if (!p.lastTimestamp) p.lastTimestamp = now;
      const dt = Math.min(0.032, Math.max(0.004, (now - p.lastTimestamp) / 1000));
      p.lastTimestamp = now;

      const restHangY = (p.stageHeight < 555 ? 114 : 126) - 13;

      if (prefersReduced) {
        p.x = p.targetX;
        p.y = p.targetY;
        p.rx = p.isHovered ? p.hoverRx : 0;
        p.ry = p.isHovered ? p.hoverRy : 0;
        p.rz = 0;
        p.gx = p.hoverGx;
        p.gy = p.hoverGy;
        p.hoverOpacity = p.isHovered || p.isDragging ? 0.52 : 0.16;
        applyVisualFrame();
        rafRef.current = null;
        return;
      }

      if (p.isDragging) {
        const follow = 1 - Math.exp(-26 * dt);
        const prevX = p.x;
        const prevY = p.y;
        p.x += (p.targetX - p.x) * follow;
        p.y += (p.targetY - p.y) * follow;
        p.vx = (p.x - prevX) / dt;
        p.vy = (p.y - prevY) / dt;
      } else {
        const stiffness = 195;
        const damping = 10.6;
        const ax = -stiffness * p.x - damping * p.vx;
        const ay = -stiffness * p.y - damping * p.vy;
        p.vx += ax * dt;
        p.vy += ay * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      const pivotLength = Math.max(48, restHangY + p.y);
      const swingTargetRz = p.isDragging
        ? clamp(-Math.atan2(p.x, pivotLength) * (180 / Math.PI) * 0.85, -36, 36)
        : clamp(-p.x * 0.17 - p.vx * 0.011, -36, 36);
      const tiltTargetRy = p.isDragging
        ? clamp(p.x * 0.12 + p.vx * 0.007, -24, 24)
        : p.isHovered
          ? p.hoverRy
          : clamp(p.x * 0.1 + p.vx * 0.007, -22, 22);
      const tiltTargetRx = p.isDragging
        ? clamp(-p.y * 0.12 - p.vy * 0.007, -20, 20)
        : p.isHovered
          ? p.hoverRx
          : clamp(-p.y * 0.09 - p.vy * 0.006, -18, 18);

      const rotStiff = 210;
      const rotDamp = 14.5;
      p.vrx += (-rotStiff * (p.rx - tiltTargetRx) - rotDamp * p.vrx) * dt;
      p.vry += (-rotStiff * (p.ry - tiltTargetRy) - rotDamp * p.vry) * dt;
      p.vrz += (-rotStiff * (p.rz - swingTargetRz) - rotDamp * p.vrz) * dt;
      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;
      p.rz += p.vrz * dt;

      const glareTargetX = p.isDragging
        ? clamp(50 + p.x * 0.24, 10, 90)
        : p.isHovered
          ? p.hoverGx
          : 50;
      const glareTargetY = p.isDragging
        ? clamp(35 + p.y * 0.24, 10, 90)
        : p.isHovered
          ? p.hoverGy
          : 30;
      const glareFollow = 1 - Math.exp(-12 * dt);
      p.gx += (glareTargetX - p.gx) * glareFollow;
      p.gy += (glareTargetY - p.gy) * glareFollow;
      const targetOpacity = p.isDragging ? 0.72 : p.isHovered ? 0.56 : 0.16;
      p.hoverOpacity += (targetOpacity - p.hoverOpacity) * glareFollow;

      applyVisualFrame();

      const isSettled =
        !p.isDragging &&
        !p.isHovered &&
        Math.abs(p.x) < 0.08 &&
        Math.abs(p.y) < 0.08 &&
        Math.abs(p.vx) < 0.4 &&
        Math.abs(p.vy) < 0.4 &&
        Math.abs(p.rx) < 0.08 &&
        Math.abs(p.ry) < 0.08 &&
        Math.abs(p.rz) < 0.08 &&
        Math.abs(p.vrx) < 0.3 &&
        Math.abs(p.vry) < 0.3 &&
        Math.abs(p.vrz) < 0.3;

      if (isSettled) {
        p.x = 0;
        p.y = 0;
        p.vx = 0;
        p.vy = 0;
        p.rx = 0;
        p.ry = 0;
        p.rz = 0;
        p.vrx = 0;
        p.vry = 0;
        p.vrz = 0;
        p.lastTimestamp = 0;
        applyVisualFrame();
        rafRef.current = null;
        return;
      }

      rafRef.current = window.requestAnimationFrame(stepPhysics);
    };

    ensureLoopRef.current = () => {
      if (rafRef.current === null) {
        physRef.current.lastTimestamp = performance.now();
        rafRef.current = window.requestAnimationFrame(stepPhysics);
      }
    };

    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateBounds = () => {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        physRef.current.stageWidth = rect.width;
        physRef.current.stageHeight = rect.height;
        applyVisualFrame();
      }
    };

    updateBounds();
    const ro = new ResizeObserver(updateBounds);
    ro.observe(stageEl);

    return () => {
      ro.disconnect();
      ensureLoopRef.current = () => {};
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applyVisualFrame, prefersReduced]);

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("button, a")) return;

    const p = physRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    p.isDragging = true;
    p.pointerId = e.pointerId;
    p.dragStartClientX = e.clientX;
    p.dragStartClientY = e.clientY;
    p.dragOriginX = p.x;
    p.dragOriginY = p.y;
    p.targetX = p.x;
    p.targetY = p.y;
    setIsDraggingUI(true);
    ensureLoop();
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    if (p.isDragging && p.pointerId === e.pointerId) {
      const rawX = p.dragOriginX + (e.clientX - p.dragStartClientX);
      const rawY = p.dragOriginY + (e.clientY - p.dragStartClientY);
      const maxX = Math.min(185, Math.max(85, p.stageWidth * 0.28));
      const maxYDown = 105;
      const maxYUp = 68;

      p.targetX = rubberBand(rawX, maxX);
      p.targetY = rubberBand(rawY, rawY >= 0 ? maxYDown : maxYUp);
      ensureLoop();
      return;
    }

    const r = e.currentTarget.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const px = clamp((e.clientX - r.left) / r.width, 0, 1);
    const py = clamp((e.clientY - r.top) / r.height, 0, 1);
    p.isHovered = true;
    p.hoverRx = (py - 0.5) * -14;
    p.hoverRy = (px - 0.5) * 16;
    p.hoverGx = px * 100;
    p.hoverGy = py * 100;
    ensureLoop();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    if (!p.isDragging || p.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    p.isDragging = false;
    p.pointerId = null;
    p.targetX = 0;
    p.targetY = 0;
    setIsDraggingUI(false);
    ensureLoop();
  };

  const handleCardPointerLeave = () => {
    const p = physRef.current;
    p.isHovered = false;
    p.hoverRx = 0;
    p.hoverRy = 0;
    ensureLoop();
  };

  return (
    <section
      id="about-badge"
      aria-labelledby="about-badge-heading"
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:mr-auto lg:w-[84%] px-6 sm:px-10 lg:px-12 py-10 sm:py-12 relative overflow-visible">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Grounded Unboxed Editorial Column */}
            <RevealBlock className="lg:col-span-5 space-y-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7dd3fc]">
                03 / ABOUT
              </div>

              <LanguageTransition langKey={language}>
                <h2
                  id="about-badge-heading"
                  className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#ededed]"
                >
                  <span className="block">Nguyễn Bình Minh.</span>
                  <span className="block text-neutral-400">
                    {isVi ? "AI Engineer tại VERON." : "AI Engineer at VERON."}
                  </span>
                </h2>
              </LanguageTransition>

              <LanguageTransition
                langKey={language}
                as="p"
                className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-md"
              >
                {isVi
                  ? "Phát triển hệ thống AI cục bộ, hạ tầng backend tin cậy và sản phẩm web hiệu năng cao dưới thương hiệu ThinkAI Studio."
                  : "Engineering self-hosted local AI systems, reliable backend infrastructure, and precision web products under ThinkAI Studio."}
              </LanguageTransition>

              <dl className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  <dt className="text-neutral-500">ORG</dt>
                  <dd className="font-bold text-[#ededed]">VERON (Veron Group)</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="text-neutral-500">BASE</dt>
                  <dd className="font-bold text-neutral-300">HCMC · GMT+7</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="text-neutral-500">SINCE</dt>
                  <dd className="font-bold text-[#7dd3fc]">NOV 2026</dd>
                </div>
              </dl>

              <p className="font-mono text-[11px] text-neutral-500 pt-1">
                {isVi
                  ? "↳ Kéo & thả thẻ nhân viên 3D sang mọi hướng."
                  : "↳ Grab & stretch the 3D lanyard badge in any direction."}
              </p>
            </RevealBlock>

            {/* Right: Architectural Hanging Space (No Inner Box) */}
            <div className="lg:col-span-7">
              <div
                ref={stageRef}
                className="relative h-[535px] sm:h-[575px] w-full overflow-visible select-none"
              >
                {/* Faint Architectural Calibration Backdrop (Grounded & Unboxed) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
                >
                  <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px bg-current opacity-[0.07]" />
                  <div className="w-[340px] h-[340px] rounded-full border border-current opacity-[0.05]" />
                  <div className="absolute w-[460px] h-[460px] rounded-full border border-current opacity-[0.035]" />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 52%, rgba(56, 189, 248, 0.09), transparent 56%)",
                    }}
                  />
                </div>

                {/* Top Rail Mount + Wide Woven Ballistic-Nylon Lanyard + CNC Clasp */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
                >
                  <defs>
                    <linearGradient id="taiRailMountMetal" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="50%" stopColor="#1e293b" />
                      <stop offset="100%" stopColor="#0f172a" />
                    </linearGradient>
                    <linearGradient id="taiCncClaspMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f1f5f9" />
                      <stop offset="45%" stopColor="#94a3b8" />
                      <stop offset="100%" stopColor="#334155" />
                    </linearGradient>
                  </defs>

                  {/* Brushed Aluminum Top Rail Bracket */}
                  <rect
                    x="calc(50% - 48px)"
                    y="1"
                    width="96"
                    height="12"
                    rx="4"
                    fill="url(#taiRailMountMetal)"
                    stroke="rgba(148, 163, 184, 0.4)"
                    strokeWidth="1"
                  />
                  <circle cx="calc(50% - 36px)" cy="7" r="2.2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.9" />
                  <circle cx="calc(50% + 36px)" cy="7" r="2.2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.9" />

                  {/* Left Wide Woven Ballistic Nylon Strap */}
                  <path
                    ref={strapLeftEdgeRef}
                    d="M 250 13 Q 250 60 270 116"
                    fill="none"
                    stroke="#28354d"
                    strokeWidth="23"
                    strokeLinecap="butt"
                  />
                  <path
                    id="tai-lanyard-left"
                    ref={strapLeftBodyRef}
                    d="M 250 13 Q 250 60 270 116"
                    fill="none"
                    stroke="#121826"
                    strokeWidth="20"
                    strokeLinecap="butt"
                  />
                  <path
                    ref={strapLeftWeaveRef}
                    d="M 250 13 Q 250 60 270 116"
                    fill="none"
                    stroke="#1c2539"
                    strokeWidth="12"
                    strokeDasharray="2 3"
                    strokeOpacity="0.65"
                  />
                  <path
                    ref={strapLeftTracerRef}
                    d="M 250 13 Q 250 60 270 116"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1"
                    strokeOpacity="0.4"
                  />
                  <text
                    fill="rgba(241, 245, 249, 0.88)"
                    stroke="#121826"
                    strokeWidth="2.6"
                    paintOrder="stroke"
                    fontSize="6.8"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                    letterSpacing="2.1"
                  >
                    <textPath
                      href="#tai-lanyard-left"
                      startOffset="50%"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      THINKAI · 26
                    </textPath>
                  </text>

                  {/* Right Wide Woven Ballistic Nylon Strap */}
                  <path
                    ref={strapRightEdgeRef}
                    d="M 290 116 Q 310 60 310 13"
                    fill="none"
                    stroke="#28354d"
                    strokeWidth="23"
                    strokeLinecap="butt"
                  />
                  <path
                    id="tai-lanyard-right"
                    ref={strapRightBodyRef}
                    d="M 290 116 Q 310 60 310 13"
                    fill="none"
                    stroke="#121826"
                    strokeWidth="20"
                    strokeLinecap="butt"
                  />
                  <path
                    ref={strapRightWeaveRef}
                    d="M 290 116 Q 310 60 310 13"
                    fill="none"
                    stroke="#1c2539"
                    strokeWidth="12"
                    strokeDasharray="2 3"
                    strokeOpacity="0.65"
                  />
                  <path
                    ref={strapRightTracerRef}
                    d="M 290 116 Q 310 60 310 13"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1"
                    strokeOpacity="0.4"
                  />
                  <text
                    fill="rgba(241, 245, 249, 0.88)"
                    stroke="#121826"
                    strokeWidth="2.6"
                    paintOrder="stroke"
                    fontSize="6.8"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                    letterSpacing="2.1"
                  >
                    <textPath
                      href="#tai-lanyard-right"
                      startOffset="50%"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      VERON · AI
                    </textPath>
                  </text>

                  {/* Machined CNC Crimp Collar + Swivel D-Ring Hardware */}
                  <g ref={clipGroupRef} transform="translate(280 140)">
                    {/* Wide Strap Crimp Clamp */}
                    <rect
                      x="-21"
                      y="-27"
                      width="42"
                      height="12"
                      rx="3"
                      fill="url(#taiCncClaspMetal)"
                      stroke="#05070b"
                      strokeWidth="1.2"
                    />
                    <circle cx="-13" cy="-21" r="1.6" fill="#0f172a" />
                    <circle cx="13" cy="-21" r="1.6" fill="#0f172a" />

                    {/* Swivel Barrel */}
                    <rect
                      x="-7"
                      y="-16"
                      width="14"
                      height="9"
                      rx="2"
                      fill="#94a3b8"
                      stroke="#05070b"
                      strokeWidth="1.2"
                    />

                    {/* Hooked Metal D-Ring Loop into Die-Cut Card Slot */}
                    <rect
                      x="-5"
                      y="-8"
                      width="10"
                      height="13"
                      rx="5"
                      fill="none"
                      stroke="url(#taiCncClaspMetal)"
                      strokeWidth="2.8"
                    />
                  </g>
                </svg>

                {/* Draggable Physical RFID/NFC Access Pass */}
                <div
                  ref={cardShellRef}
                  data-testid="about-3d-badge"
                  data-preserve-dark="true"
                  onPointerDown={handleCardPointerDown}
                  onPointerMove={handleCardPointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onPointerLeave={handleCardPointerLeave}
                  className={`absolute left-1/2 top-[114px] sm:top-[126px] z-30 w-[308px] sm:w-[356px] rounded-2xl p-4 sm:p-5 overflow-hidden border border-white/[0.16] flex flex-col gap-3 will-change-transform touch-none ${
                    isDraggingUI ? "cursor-grabbing" : "cursor-grab"
                  }`}
                  style={{
                    transform: "translate3d(-50%, 0px, 0px)",
                    transformOrigin: "50% 14px",
                    background:
                      "linear-gradient(158deg, #161e2e 0%, #0b1019 48%, #05070d 100%)",
                    boxShadow:
                      "0 34px 72px -12px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 0 0 1px rgba(56, 189, 248, 0.08)",
                  }}
                >
                  {/* Left Holographic Security Foil Strip */}
                  <div
                    ref={foilRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 left-0 w-[3px]"
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg, rgba(56, 189, 248, 0.14) 0%, rgba(125, 211, 252, 0.78) 35%, rgba(224, 242, 254, 0.92) 55%, rgba(56, 189, 248, 0.2) 100%)",
                      backgroundSize: "100% 180%",
                      backgroundPosition: "50% 40%",
                    }}
                  />

                  {/* Cyan Specular Light Sweep */}
                  <div
                    ref={glareRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-150"
                    style={{ opacity: 0.16 }}
                  />

                  {/* Subtle Background Structural Watermark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -right-1 bottom-12 font-black text-[96px] leading-none text-white/[0.03]"
                  >
                    26
                  </div>

                  {/* Top Die-Cut Hardware Slot */}
                  <div
                    aria-hidden="true"
                    className="relative z-10 mx-auto w-14 h-2.5 rounded-full bg-[#020306] border border-white/20 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]"
                  />

                  {/* Access Pass Header Band */}
                  <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em]">
                    <div className="inline-flex items-center gap-2 min-w-0">
                      <span className="relative w-4 h-4 shrink-0">
                        <Image
                          src="/images/thinkai_studio_logo_opt.png"
                          alt="ThinkAI Studio"
                          fill
                          sizes="16px"
                          draggable={false}
                          className="object-contain pointer-events-none"
                          unoptimized
                        />
                      </span>
                      <span className="font-bold text-white truncate">THINKAI STUDIO</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-neutral-300 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>L4 · VERON</span>
                    </span>
                  </div>

                  {/* Portrait Window: Frosted Glass + 45deg Halftone Dot Veil + Micro Registration Ticks */}
                  <div className="relative z-10 h-[176px] sm:h-[194px] w-full rounded-xl overflow-hidden border border-white/[0.14] bg-[#060911]">
                    <Image
                      src="/images/binhminh-sketch.jpg"
                      alt="Nguyễn Bình Minh — AI Engineer at VERON"
                      fill
                      sizes="340px"
                      draggable={false}
                      className="object-cover object-[center_20%] pointer-events-none select-none grayscale contrast-[1.12] brightness-[0.82] blur-[3.2px] scale-[1.03]"
                    />

                    <div
                      ref={portraitVeilRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                      style={{
                        background:
                          "radial-gradient(circle at 50% 42%, rgba(8, 13, 24, 0.14) 18%, rgba(5, 8, 15, 0.72) 76%, rgba(4, 6, 11, 0.94) 100%)",
                      }}
                    />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[-60%]"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(4, 7, 13, 0.76) 1.35px, transparent 1.55px), radial-gradient(rgba(56, 189, 248, 0.18) 0.75px, transparent 1.1px)",
                        backgroundSize: "4.5px 4.5px, 9px 9px",
                        backgroundPosition: "0 0, 2.25px 2.25px",
                        transform: "rotate(45deg)",
                      }}
                    />

                    {/* Subtle Corner Optical Alignment Ticks */}
                    <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[#38bdf8]/45" />
                    <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#38bdf8]/45" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-[#38bdf8]/45" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[#38bdf8]/45" />
                  </div>

                  {/* Identity Block + Metallic EMV/NFC Smart-Chip */}
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight truncate">
                        Nguyễn Bình Minh
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
                        <span className="px-2 py-0.5 rounded bg-[#38bdf8]/15 border border-[#38bdf8]/35 text-[#7dd3fc] font-bold uppercase tracking-wider">
                          AI Engineer
                        </span>
                        <span className="font-bold text-white tracking-wider">@ VERON</span>
                      </div>
                    </div>

                    {/* Brushed EMV / NFC Smart-Card Contact Chip */}
                    <svg
                      viewBox="0 0 38 28"
                      aria-hidden="true"
                      className="w-9 h-7 shrink-0 opacity-90"
                    >
                      <defs>
                        <linearGradient id="taiNfcChipMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#cbd5e1" />
                          <stop offset="50%" stopColor="#94a3b8" />
                          <stop offset="100%" stopColor="#475569" />
                        </linearGradient>
                      </defs>
                      <rect
                        x="1"
                        y="1"
                        width="36"
                        height="26"
                        rx="5"
                        fill="url(#taiNfcChipMetal)"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="1"
                      />
                      <path
                        d="M 1 10 H 13 M 1 18 H 13 M 25 10 H 37 M 25 18 H 37 M 13 6 V 22 M 25 6 V 22 M 13 14 H 25"
                        fill="none"
                        stroke="#0b1019"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </div>

                  {/* Perforated Scan Footer + Direct About Actions */}
                  <div className="relative z-10 pt-3 border-t border-dashed border-white/[0.16] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <svg
                        viewBox="0 0 116 18"
                        aria-hidden="true"
                        className="w-24 h-3 text-neutral-300/80 shrink-0"
                      >
                        {BARCODE_BARS.map(([x, w], idx) => (
                          <rect key={idx} x={x} y={0} width={w} height={18} fill="currentColor" rx={0.4} />
                        ))}
                      </svg>
                      <span className="font-mono text-[9.5px] tracking-[0.14em] text-neutral-400">
                        TAI-VRN-26-001
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        data-testid="about-badge-open-drawer"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={onOpenAbout}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-[#05070b] font-mono text-xs font-bold tracking-tight transition-colors cursor-pointer select-none"
                      >
                        <span>{isVi ? "Mở hồ sơ About" : "Open About"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                      <Link
                        href="/about"
                        data-testid="about-badge-full-page"
                        onPointerDown={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2 py-2 font-mono text-[11px] font-bold text-[#7dd3fc] hover:text-white transition-colors select-none shrink-0"
                      >
                        <span>{isVi ? "Toàn trang" : "Full Page"}</span>
                        <ArrowUpRight className="w-3 h-3 shrink-0" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
