"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Waves, Layers, Terminal, CreditCard, Sparkles } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { MaskedTextReveal } from "@/components/tai-ui/MaskedTextReveal";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { HeroOcean3DCanvas } from "@/components/tai-ui/HeroOcean3DCanvas";
import { WipeButton } from "@/components/tai-ui/WipeButton";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";

interface HeroSectionProps {
  onOpenContact?: () => void;
}

const HERO_HOLODEX_ITEMS = [
  {
    code: "01",
    tag: "VAULT",
    href: "/vault",
    icon: Layers,
    en: {
      title: "Templates & AI Agent Skills",
      desc: "Production Next.js starter kits, Figma tokens, and portable SKILL.md agent playbooks.",
    },
    vi: {
      title: "Templates & AI Agent Skills",
      desc: "Starter kit Next.js, Figma tokens và bộ SKILL.md điều phối agent thực chiến.",
    },
  },
  {
    code: "02",
    tag: "COURSES",
    href: "/courses",
    icon: Sparkles,
    en: {
      title: "Systems & Spatial Web Tracks",
      desc: "Hands-on engineering modules spanning Go, PostgreSQL, K3s, and Three.js shaders.",
    },
    vi: {
      title: "Lộ trình Systems & Spatial Web",
      desc: "Học phần kỹ thuật thực chiến từ Go, PostgreSQL, K3s đến Three.js shaders.",
    },
  },
  {
    code: "03",
    tag: "TERMINAL",
    href: "#terminal",
    icon: Terminal,
    en: {
      title: "ThinkAI Command Mode",
      desc: "Inspect architectures, security posture, and live Vault endpoints from the CLI.",
    },
    vi: {
      title: "ThinkAI Command Mode",
      desc: "Kiểm tra kiến trúc, security posture và endpoint Vault trực tiếp qua CLI.",
    },
  },
  {
    code: "04",
    tag: "PRICING",
    href: "#pricing-preview",
    icon: CreditCard,
    en: {
      title: "Transparent Membership Tiers",
      desc: "Monthly, annual, and lifetime platform access backed by Go billing webhooks.",
    },
    vi: {
      title: "Gói Thành Viên Minh Bạch",
      desc: "Truy cập nền tảng theo tháng, năm hoặc trọn đời kết nối Go billing webhooks.",
    },
  },
];

export function HeroSection({ onOpenContact }: HeroSectionProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const t = copy[language];
  const prefersReduced = useReducedMotion();

  const [activeCard, setActiveCard] = useState(0);
  const [rippleCount, setRippleCount] = useState(0);

  const handleNextCard = () => {
    setActiveCard((prev) => (prev + 1) % HERO_HOLODEX_ITEMS.length);
  };

  return (
    <section
      id="top"
      className="hero-three relative z-10 min-h-[100svh] flex items-center bg-[#030305] overflow-hidden px-6 pt-28 pb-20 sm:pt-32 sm:pb-24 tai-container-lines cursor-crosshair"
    >
      <HeroOcean3DCanvas onRipple={setRippleCount} />

      <div className="max-w-[1440px] w-full mx-auto sm:px-4 lg:px-8 relative z-20 pointer-events-none">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column (Span 7): Asymmetric DesignCode-Style Copy + CTAs */}
          <div className="lg:col-span-7 space-y-6 pointer-events-auto text-left">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/vault"
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.12] backdrop-blur-md transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#e8f6ff] uppercase">
                  {isVi ? "MỚI · THINKAI V2 OCEAN PLATFORM" : "NEW · THINKAI V2 OCEAN PLATFORM"}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#38bdf8]" />
              </Link>
            </div>

            <LanguageTransition langKey={language}>
              <MaskedTextReveal
                as="h1"
                text={t.hero.headline}
                className="tai-heading-hero text-[#f8fafc] tracking-[-0.03em] text-left"
              />
            </LanguageTransition>

            <LanguageTransition
              langKey={language}
              as="p"
              className="max-w-xl text-sm sm:text-base text-neutral-300 leading-relaxed"
            >
              {t.hero.statement}
            </LanguageTransition>

            {/* Primary + Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <WipeButton
                as="a"
                href="/vault"
                wipeColor="#ffffff"
                textColor="#05070a"
                hoverTextColor="#05070a"
                borderColor="#ffffff"
                hoverBorderColor="#e8f6ff"
                className="px-5 py-3 rounded-xl bg-white text-xs sm:text-[13px] font-bold shadow-lg"
              >
                <span>{isVi ? "Khám phá Vault" : "Explore Vault"}</span>
                <ArrowUpRight className="w-4 h-4" />
              </WipeButton>

              <WipeButton
                onClick={onOpenContact}
                wipeColor="#162230"
                textColor="#ffffff"
                hoverTextColor="#e8f6ff"
                borderColor="rgba(255, 255, 255, 0.2)"
                hoverBorderColor="rgba(56, 189, 248, 0.6)"
                className="px-5 py-3 rounded-xl bg-[#08090c]/80 backdrop-blur-md text-xs sm:text-[13px] font-semibold"
              >
                <span>{t.hero.primary}</span>
                <ArrowUpRight className="w-4 h-4" />
              </WipeButton>
            </div>

            {/* Interactive 3D Ocean Telemetry Pill */}
            <div className="pt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-neutral-400">
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#08090c]/75 border border-white/[0.08] backdrop-blur-md">
                <Waves className="w-3.5 h-3.5 text-[#38bdf8]" />
                <span>
                  {isVi
                    ? "BIỂN 3D WEBGL · RÊ CHUỘT HOẶC CLICK ĐỂ TẠO SÓNG"
                    : "3D WEBGL OCEAN · MOVE OR CLICK ANYWHERE TO RIPPLE"}
                </span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#08090c]/75 border border-white/[0.08] text-[#e8f6ff] tai-tabular">
                RIPPLES: {String(rippleCount).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* Right Column (Span 5): Compact 3D Perspective Holodex Stack */}
          <div className="lg:col-span-5 pointer-events-auto">
            <div className="max-w-md lg:ml-auto rounded-xl bg-[#08090c]/80 backdrop-blur-xl border border-white/[0.1] p-4 sm:p-5 tai-micro-bevel group space-y-4">
              {/* Top Holodex Telemetry Bar + GPU Progress Track */}
              <div className="relative flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7dd3fc] font-bold">
                  {isVi ? "KIẾN TRÚC NỀN TẢNG" : "PLATFORM ARCHITECTURE"}
                </span>
                <span className="font-mono text-[10px] text-neutral-400 tai-tabular">
                  {String(activeCard + 1).padStart(2, "0")} / {String(HERO_HOLODEX_ITEMS.length).padStart(2, "0")}
                </span>
                <div className="absolute bottom-0 left-0 h-[2px] w-full bg-white/[0.08] overflow-hidden">
                  {!prefersReduced && (
                    <div
                      key={activeCard}
                      onAnimationEnd={handleNextCard}
                      className="h-full w-full bg-[#38bdf8] tai-progress-bar group-hover:[animation-play-state:paused]"
                    />
                  )}
                </div>
              </div>

              {/* Holodex 3D Perspective Stack */}
              <div
                className="space-y-2"
                style={{ perspective: prefersReduced ? "none" : "1650px" }}
                role="tablist"
                aria-label="Platform Highlights"
              >
                {HERO_HOLODEX_ITEMS.map((item, idx) => {
                  const isActive = idx === activeCard;
                  const dist = Math.abs(idx - activeCard);
                  const Icon = item.icon;
                  const copyItem = isVi ? item.vi : item.en;

                  return (
                    <div
                      key={item.code}
                      style={
                        prefersReduced
                          ? undefined
                          : {
                              transform: isActive
                                ? "translate3d(6px, 0, 0) scale(1)"
                                : `translate3d(0, 0, ${-dist * 45}px) scale(${Math.max(0.95, 1 - dist * 0.025)})`,
                              transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                            }
                      }
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCard(idx)}
                        className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          isActive
                            ? "bg-[#101216] border-[#38bdf8]/45 text-white"
                            : "bg-white/[0.02] border-white/[0.06] text-neutral-400 hover:text-white hover:border-white/[0.15]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-[#38bdf8]" : "text-neutral-500"}`} />
                            <span className="text-xs sm:text-[13px] font-bold truncate">
                              {copyItem.title}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-neutral-500 shrink-0 tai-tabular">
                            {item.code}
                          </span>
                        </div>

                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.div
                              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
                              transition={{ duration: 0.22 }}
                              className="overflow-hidden"
                            >
                              <p className="mt-2 text-xs text-neutral-300 leading-relaxed">
                                {copyItem.desc}
                              </p>
                              <Link
                                href={item.href}
                                className="mt-2.5 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#7dd3fc] hover:text-white transition-colors"
                              >
                                <span>{isVi ? `Mở ${item.tag}` : `Open ${item.tag}`}</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </Link>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
