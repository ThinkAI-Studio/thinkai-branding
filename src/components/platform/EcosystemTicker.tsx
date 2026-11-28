"use client";

import React from "react";
import { TechLogo } from "@/components/tai-ui/TechLogos";
import { useLanguage } from "@/context/LanguageContext";

const ECOSYSTEM_ITEMS: Array<{ label: string; logo?: string }> = [
  { label: "Next.js 16" },
  { label: "React 19", logo: "React" },
  { label: "Go 1.24", logo: "Go" },
  { label: "PostgreSQL 17" },
  { label: "Kubernetes & K3s", logo: "Kubernetes & K3s" },
  { label: "Cloudflare Tunnel" },
  { label: "Three.js / GLSL", logo: "Three.js WebGL" },
  { label: "SKILL.md Agents" },
  { label: "Docker & Podman", logo: "Docker" },
  { label: "Tailwind CSS v4", logo: "Tailwind CSS v4" },
  { label: "Linux Systems", logo: "Linux" },
  { label: "Figma Tokens", logo: "Figma" },
];

/**
 * Slim DesignCode-inspired stack ticker beneath the 3D Ocean Hero.
 * Features blinking terminal caret, monochrome TechLogos, and hover pause.
 */
export function EcosystemTicker() {
  const { language } = useLanguage();
  const isVi = language === "vi";

  return (
    <section
      aria-label={isVi ? "Hệ sinh thái công nghệ ThinkAI" : "ThinkAI Engineering Ecosystem"}
      className="relative z-20 bg-[#08090c] border-y border-white/[0.08] py-7 sm:py-8 overflow-hidden tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-xs sm:text-sm text-neutral-200 font-medium flex items-center gap-1.5">
          <span>
            {isVi
              ? "Kết hợp AI Agent Skills với kỷ luật kỹ thuật hệ thống thực chiến"
              : "Combine AI Agent Skills with production systems engineering"}
          </span>
          <span
            aria-hidden="true"
            className="inline-block w-1.5 h-3.5 bg-[#38bdf8] animate-pulse rounded-[1px]"
          />
        </p>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">
          ZERO AI SLOP · VERIFIED STACK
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
              key={`${item.label}-${idx}`}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#101216] border border-white/[0.08] hover:border-[#38bdf8]/45 hover:-translate-y-0.5 transition-all duration-200 font-mono text-xs font-semibold text-neutral-200 whitespace-nowrap tai-micro-bevel"
            >
              {item.logo ? (
                <span className="w-4 h-4 flex items-center justify-center [filter:brightness(0)_invert(1)] opacity-85">
                  <TechLogo name={item.logo} className="w-4 h-4 object-contain" />
                </span>
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]/80" />
              )}
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
