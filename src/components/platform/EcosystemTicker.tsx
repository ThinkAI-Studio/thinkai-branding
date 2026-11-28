"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";

const ECOSYSTEM_ITEMS = [
  "Next.js 16",
  "React 19",
  "Go 1.24",
  "PostgreSQL 17",
  "Kubernetes & K3s",
  "Cloudflare Tunnel",
  "Three.js / GLSL",
  "SKILL.md Agents",
  "Docker & Podman",
  "Tailwind CSS v4",
];

/**
 * Slim DesignCode-inspired stack ticker beneath the 3D Ocean Hero.
 * Pauses on hover and renders a static wrapped strip under reduced motion.
 */
export function EcosystemTicker() {
  const { language } = useLanguage();
  const isVi = language === "vi";

  return (
    <section
      aria-label={isVi ? "Hệ sinh thái công nghệ ThinkAI" : "ThinkAI Engineering Ecosystem"}
      className="relative z-20 bg-[#08090c] border-y border-white/[0.08] py-6 sm:py-7 overflow-hidden tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-xs sm:text-sm text-neutral-300 font-medium">
          {isVi
            ? "Kết hợp AI Agent Skills với kỷ luật kỹ thuật hệ thống thực chiến."
            : "Combine AI Agent Skills with production systems engineering."}
        </p>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">
          {isVi ? "ZERO AI SLOP · VERIFIED STACK" : "ZERO AI SLOP · VERIFIED STACK"}
        </span>
      </div>

      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-[#08090c] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-[#08090c] to-transparent"
        />

        <div className="tai-marquee-track motion-reduce:flex-wrap motion-reduce:w-full motion-reduce:justify-center motion-reduce:px-6 gap-3">
          {[...ECOSYSTEM_ITEMS, ...ECOSYSTEM_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101216] border border-white/[0.08] font-mono text-xs font-semibold text-neutral-200 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]/80" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
