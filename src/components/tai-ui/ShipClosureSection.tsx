"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { MaskedTextReveal } from "@/components/tai-ui/MaskedTextReveal";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { WipeButton } from "@/components/tai-ui/WipeButton";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";

interface ShipClosureSectionProps {
  onOpenContact: () => void;
}

/**
 * Atmospheric Ocean Horizon Beacon closure section (#contact).
 * Bridges the final CTA seamlessly into the Venice Ocean Footer below using
 * pointer-tracked horizon aura, dot matrix texture, and animated conic beam CTA.
 */
export function ShipClosureSection({ onOpenContact }: ShipClosureSectionProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const t = copy[language];
  const prefersReduced = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 55, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || !sectionRef.current || prefersReduced) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setPointer({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer((p) => ({ ...p, active: false }))}
      className="relative z-10 min-h-[78vh] flex items-center justify-center pt-28 sm:pt-36 pb-28 px-6 bg-[#030305] border-t border-white/[0.08] overflow-hidden tai-container-lines"
    >
      {/* Layer 1: Rising Ocean Horizon Lighthouse Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(62% 52% at 50% 100%, rgba(41, 133, 184, 0.24) 0%, rgba(11, 56, 86, 0.14) 44%, transparent 78%), radial-gradient(24% 65% at 50% 54%, rgba(232, 246, 255, 0.06), transparent 72%)",
        }}
      />

      {/* Layer 2: Interactive Pointer-Tracking Ocean Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: pointer.active ? 1 : 0.45,
          background: `radial-gradient(460px circle at ${pointer.x}% ${pointer.y}%, rgba(56, 189, 248, 0.13), rgba(41, 133, 184, 0.05) 45%, transparent 72%)`,
        }}
      />

      {/* Layer 3: Fine Bathymetric Dot Matrix + Vertical Lunar Beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage: "radial-gradient(rgba(232, 246, 255, 0.22) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 58% at 50% 62%, #000 18%, transparent 78%)",
          maskImage:
            "radial-gradient(ellipse 68% 58% at 50% 62%, #000 18%, transparent 78%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-[#38bdf8]/25 to-[#2985b8]/40"
      />

      {/* Foreground CTA Content */}
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 space-y-8 max-w-5xl text-center flex flex-col items-center justify-center"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#08090c]/85 border border-white/[0.12] backdrop-blur-md font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e8f6ff]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
          <span>
            {isVi
              ? "SẴN SÀNG TRIỂN KHAI · SYSTEMS & AI BUILDS"
              : "STUDIO AVAILABILITY · ACCEPTING SYSTEMS & AI BUILDS"}
          </span>
        </div>

        <LanguageTransition langKey={language}>
          <MaskedTextReveal
            as="h2"
            text={t.cta.headline}
            className="tai-heading-xl text-white tracking-tighter drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
          />
        </LanguageTransition>

        <p className="max-w-xl text-sm sm:text-base text-neutral-300 leading-relaxed">
          {isVi
            ? "Từ giao diện không gian Next.js đến Go backend và hạ tầng Cloudflare zero-trust, mọi sản phẩm đều giữ nguyên quyền sở hữu mã nguồn."
            : "From spatial Next.js interfaces to Go backends and zero-trust Cloudflare delivery, every release ships with full source ownership."}
        </p>

        {/* Action Cluster */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <div className="tai-beam-border">
            <WipeButton
              onClick={onOpenContact}
              wipeColor="#e8f6ff"
              textColor="#ffffff"
              hoverTextColor="#030305"
              borderColor="transparent"
              hoverBorderColor="transparent"
              className="px-6 py-3.5 rounded-[11px] bg-[#08090c] text-xs sm:text-sm font-bold shadow-2xl"
            >
              <span>{t.hero.primary}</span>
              <ArrowUpRight className="w-4 h-4" />
            </WipeButton>
          </div>

          <Link
            href="/vault"
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.14] hover:border-[#38bdf8]/50 font-mono text-xs sm:text-[13px] font-semibold text-neutral-200 hover:text-white transition-all"
          >
            <span>{isVi ? "Khám phá Vault" : "Explore Vault"}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
