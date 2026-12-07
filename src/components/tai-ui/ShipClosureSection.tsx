"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/tai-ui/icons";
import { motion, useReducedMotion } from "motion/react";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { PonytailFlipText } from "@/components/tai-ui/PixelMotion";
import { WipeButton } from "@/components/tai-ui/WipeButton";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";

interface ShipClosureSectionProps {
  onOpenContact: () => void;
}

type Vec3 = [number, number, number];

// Architectural 3D ThinkAI T-Arch / Torii Monolith vertices & edges
const MONOLITH_VERTS: Vec3[] = [
  // Top crossbeam outer prism (0..7)
  [-1.05, -0.86, -0.26], [1.05, -0.86, -0.26], [1.05, -0.56, -0.26], [-1.05, -0.56, -0.26],
  [-1.05, -0.86, 0.26], [1.05, -0.86, 0.26], [1.05, -0.56, 0.26], [-1.05, -0.56, 0.26],
  // Left pillar (8..15)
  [-0.56, -0.56, -0.20], [-0.26, -0.56, -0.20], [-0.26, 0.92, -0.20], [-0.56, 0.92, -0.20],
  [-0.56, -0.56, 0.20], [-0.26, -0.56, 0.20], [-0.26, 0.92, 0.20], [-0.56, 0.92, 0.20],
  // Right pillar (16..23)
  [0.26, -0.56, -0.20], [0.56, -0.56, -0.20], [0.56, 0.92, -0.20], [0.26, 0.92, -0.20],
  [0.26, -0.56, 0.20], [0.56, -0.56, 0.20], [0.56, 0.92, 0.20], [0.26, 0.92, 0.20],
  // Inner architectural tie-beam (24..27)
  [-0.26, -0.18, 0.0], [0.26, -0.18, 0.0], [-0.26, 0.08, 0.0], [0.26, 0.08, 0.0],
];

const MONOLITH_EDGES: Array<[number, number, boolean]> = [
  // Top beam
  [0, 1, true], [1, 2, true], [2, 3, true], [3, 0, true],
  [4, 5, true], [5, 6, true], [6, 7, true], [7, 4, true],
  [0, 4, false], [1, 5, false], [2, 6, false], [3, 7, false],
  // Left pillar
  [8, 9, false], [9, 10, true], [10, 11, true], [11, 8, true],
  [12, 13, false], [13, 14, true], [14, 15, true], [15, 12, true],
  [8, 12, false], [9, 13, false], [10, 14, true], [11, 15, true],
  // Right pillar
  [16, 17, false], [17, 18, true], [18, 19, true], [19, 16, true],
  [20, 21, false], [21, 22, true], [22, 23, true], [23, 20, true],
  [16, 20, false], [17, 21, false], [18, 22, true], [19, 23, true],
  // Inner bridge
  [24, 25, true], [26, 27, false],
];

function projectVertex(v: Vec3, rx: number, ry: number): { x: number; y: number; z: number } {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);

  const x1 = v[0] * cosY - v[2] * sinY;
  const z1 = v[0] * sinY + v[2] * cosY;
  const y2 = v[1] * cosX - z1 * sinX;
  const z2 = v[1] * sinX + z1 * cosX;

  const camDist = 3.6;
  const scale = 178 / Math.max(1.2, camDist - z2);
  return {
    x: 160 + x1 * scale,
    y: 136 + y2 * scale,
    z: z2,
  };
}

/**
 * Real-time perspective-projected 3D ThinkAI Monolith (vector SVG, zero extra WebGL context).
 * Responds to pointer hover/drag with smooth damping inertia.
 */
function ThinkAiMonolith3D({ prefersReduced }: { prefersReduced: boolean | null }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [angles, setAngles] = useState({ rx: -0.22, ry: 0.48 });
  const targetRef = useRef({ rx: -0.22, ry: 0.48 });
  const currentRef = useRef({ rx: -0.22, ry: 0.48 });
  const draggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const hoveringRef = useRef(false);

  useEffect(() => {
    if (prefersReduced) return;
    let rafId = 0;

    const tick = () => {
      if (!draggingRef.current && !hoveringRef.current) {
        targetRef.current.ry += 0.0045;
      }
      currentRef.current.rx += (targetRef.current.rx - currentRef.current.rx) * 0.1;
      currentRef.current.ry += (targetRef.current.ry - currentRef.current.ry) * 0.1;
      setAngles({ rx: currentRef.current.rx, ry: currentRef.current.ry });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  const projected = MONOLITH_VERTS.map((v) => projectVertex(v, angles.rx, angles.ry));

  const ringCount = 24;
  const ringPts = Array.from({ length: ringCount }, (_, i) => {
    const t = (i / ringCount) * Math.PI * 2;
    return projectVertex([Math.cos(t) * 1.32, Math.sin(t) * 0.16 + 0.56, Math.sin(t) * 1.32], angles.rx, angles.ry);
  });

  const sortedEdges = [...MONOLITH_EDGES].sort((a, b) => {
    const za = (projected[a[0]].z + projected[a[1]].z) * 0.5;
    const zb = (projected[b[0]].z + projected[b[1]].z) * 0.5;
    return za - zb;
  });

  return (
    <div
      ref={boxRef}
      onPointerDown={(e) => {
        if (prefersReduced) return;
        draggingRef.current = true;
        lastPtrRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (prefersReduced || !boxRef.current) return;
        hoveringRef.current = true;
        if (draggingRef.current) {
          const dx = e.clientX - lastPtrRef.current.x;
          const dy = e.clientY - lastPtrRef.current.y;
          lastPtrRef.current = { x: e.clientX, y: e.clientY };
          targetRef.current.ry += dx * 0.012;
          targetRef.current.rx = Math.max(-0.75, Math.min(0.65, targetRef.current.rx + dy * 0.008));
        } else {
          const rect = boxRef.current.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          targetRef.current.ry = 0.48 + nx * 0.85;
          targetRef.current.rx = -0.22 - ny * 0.45;
        }
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerLeave={() => {
        draggingRef.current = false;
        hoveringRef.current = false;
      }}
      aria-label="Interactive 3D ThinkAI Monolith"
      data-preserve-dark="true"
      className="relative w-full h-[270px] sm:h-[300px] rounded-xl bg-[#05070b] border border-white/[0.08] flex flex-col items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing select-none"
      style={{
        backgroundImage:
          "radial-gradient(60% 55% at 50% 52%, rgba(41, 133, 184, 0.16) 0%, rgba(5, 7, 11, 0) 72%)",
      }}
    >
      <svg viewBox="0 0 320 280" className="w-full h-full max-w-[320px]" aria-hidden="true">
        {/* Orbital base ring */}
        <polygon
          points={ringPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
          fill="none"
          stroke="rgba(56, 189, 248, 0.22)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Monolith structural wireframe edges */}
        {sortedEdges.map(([i, j, isAccent], idx) => {
          const a = projected[i];
          const b = projected[j];
          const depthNorm = Math.max(0.25, Math.min(1, ((a.z + b.z) * 0.5 + 1.2) / 2.2));
          const stroke = isAccent
            ? `rgba(56, 189, 248, ${(0.36 + depthNorm * 0.58).toFixed(2)})`
            : `rgba(232, 246, 255, ${(0.14 + depthNorm * 0.34).toFixed(2)})`;
          return (
            <line
              key={idx}
              x1={a.x.toFixed(2)}
              y1={a.y.toFixed(2)}
              x2={b.x.toFixed(2)}
              y2={b.y.toFixed(2)}
              stroke={stroke}
              strokeWidth={isAccent ? 1.85 : 1.15}
              strokeLinecap="round"
            />
          );
        })}

        {/* Corner structural nodes */}
        {[0, 1, 4, 5, 10, 14, 18, 22].map((vi) => {
          const p = projected[vi];
          return (
            <circle
              key={vi}
              cx={p.x.toFixed(2)}
              cy={p.y.toFixed(2)}
              r="2.1"
              fill="#e8f6ff"
              opacity="0.85"
            />
          );
        })}
      </svg>

      <span className="absolute bottom-3 left-4 font-mono text-[11px] tracking-[0.14em] text-neutral-400">
        THINKAI MONOLITH · DRAG TO ORBIT
      </span>
    </div>
  );
}

/**
 * Monolithic Editorial Closure + Interactive 3D ThinkAI Monolith (#contact).
 */
export function ShipClosureSection({ onOpenContact }: ShipClosureSectionProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const t = copy[language];
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="contact"
      className="relative z-20 py-20 sm:py-28 px-4 sm:px-6 bg-transparent border-t border-white/[0.08] overflow-hidden tai-container-lines"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-[1440px] mx-auto"
      >
        <div className="tai-content-stage lg:ml-auto lg:w-[86%] p-6 sm:p-10 lg:p-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 Cols: Editorial Closure, 3 Engineering Convictions & Direct Action */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <LanguageTransition langKey={language}>
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.08] tracking-[-0.035em] text-[#ededed]">
                  {t.cta.headline}
                </h2>
              </LanguageTransition>

              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {(isVi
                  ? [
                      ["01", "Toàn quyền sở hữu mã nguồn từ Next.js edge đến Go APIs."],
                      ["02", "Không lưu bí mật ở client, kiểm chứng security headers đầy đủ."],
                      ["03", "Thiết kế cho tải thực tế, không dùng template AI trang trí."],
                    ]
                  : [
                      ["01", "Full source ownership from Next.js edge to Go APIs."],
                      ["02", "Zero client-side secrets, verified security headers."],
                      ["03", "Engineered for real load, not decorative AI templates."],
                    ]
                ).map(([num, text]) => (
                  <div key={num} className="py-3 flex items-baseline gap-4 text-xs sm:text-sm">
                    <span className="font-mono text-[11px] text-[#7dd3fc] shrink-0">{num}</span>
                    <span className="text-neutral-300">{text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <WipeButton
                  onClick={onOpenContact}
                  wipeColor="#ffffff"
                  textColor="#05070a"
                  hoverTextColor="#05070a"
                  borderColor="#ffffff"
                  hoverBorderColor="#e8f6ff"
                  className="px-6 py-3 rounded-xl bg-[#ededed] text-xs sm:text-sm font-bold shadow-2xl"
                >
                  <PonytailFlipText text={t.hero.primary} />
                  <ArrowUpRight className="w-4 h-4" />
                </WipeButton>

                {[
                  { href: "/moc-ban", label: "Vault (MIT)" },
                  { href: "/courses", label: "Courses" },
                  { href: "/community", label: "Community" },
                ].map((sw) => (
                  <Link
                    key={sw.href}
                    href={sw.href}
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#101318] hover:bg-[#171c24] border border-white/[0.1] hover:border-[#38bdf8]/45 font-mono text-xs font-semibold text-neutral-200 hover:text-white transition-[border-color,background-color,color] active:scale-[0.98]"
                  >
                    <span>{sw.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Right 5 Cols: Interactive 3D ThinkAI Monolith */}
            <div className="lg:col-span-5">
              <ThinkAiMonolith3D prefersReduced={prefersReduced} />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
