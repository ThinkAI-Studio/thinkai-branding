"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "@/components/tai-ui/icons";
import { motion, useReducedMotion } from "motion/react";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { PixelCaret, PonytailFlipText } from "@/components/tai-ui/PixelMotion";
import { WipeButton } from "@/components/tai-ui/WipeButton";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";

interface HeroSectionProps {
  onOpenContact?: () => void;
}

const STUDIO_DOCK_ITEMS = [
  {
    num: "01",
    href: "/moc-ban",
    en: { title: "Vault", sub: "Templates & SKILL.md" },
    vi: { title: "Vault", sub: "Templates & SKILL.md" },
  },
  {
    num: "02",
    href: "#courses-preview",
    en: { title: "Courses", sub: "Systems & Next.js" },
    vi: { title: "Courses", sub: "Systems & Next.js" },
  },
  {
    num: "03",
    href: "#terminal",
    en: { title: "CLI", sub: "/v1/diagnostics" },
    vi: { title: "CLI", sub: "/v1/diagnostics" },
  },
  {
    num: "04",
    href: "#skills",
    en: { title: "Stack", sub: "17 verified tools" },
    vi: { title: "Stack", sub: "17 công cụ thực chiến" },
  },
] as const;

const STUDIO_EASE = [0.16, 1, 0.3, 1] as const;

export function HeroSection({ onOpenContact }: HeroSectionProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const t = copy[language];
  const prefersReduced = useReducedMotion();
  const isReduced = prefersReduced === true;

  const [rippleCount, setRippleCount] = useState(0);
  const [isOceanPaused, setIsOceanPaused] = useState(false);
  const [beamState, setBeamState] = useState<"standby" | "charging" | "fired">("standby");
  const [isRevealed, setIsRevealed] = useState(() => {
    if (typeof document === "undefined") return true;
    return document.documentElement.dataset.preload !== "active";
  });

  useEffect(() => {
    const reveal = () => setIsRevealed(true);

    if (isReduced || document.documentElement.dataset.preload !== "active") {
      reveal();
    }

    const onBeamState = (e: Event) => {
      const ce = e as CustomEvent<"standby" | "charging" | "fired">;
      if (ce.detail) setBeamState(ce.detail);
    };
    const onHeroRipple = (e: Event) => {
      const ce = e as CustomEvent<number>;
      if (typeof ce.detail === "number") {
        setRippleCount(ce.detail);
      }
    };

    window.addEventListener("thinkai:intro-handoff", reveal);
    window.addEventListener("thinkai:intro-complete", reveal);
    window.addEventListener("thinkai:beam-state", onBeamState);
    window.addEventListener("thinkai:hero-ripple", onHeroRipple);

    const observer = new MutationObserver(() => {
      if (document.documentElement.dataset.preload !== "active") {
        reveal();
        observer.disconnect();
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-preload"],
    });

    const failsafe = window.setTimeout(reveal, 3600);

    return () => {
      window.removeEventListener("thinkai:intro-handoff", reveal);
      window.removeEventListener("thinkai:intro-complete", reveal);
      window.removeEventListener("thinkai:beam-state", onBeamState);
      window.removeEventListener("thinkai:hero-ripple", onHeroRipple);
      observer.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [isReduced]);

  const enterAnim = (delay: number, y = 16) =>
    isReduced
      ? {}
      : {
          initial: isRevealed ? false : { opacity: 0, y },
          animate: isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y },
          transition: { duration: 0.56, delay, ease: STUDIO_EASE },
        };

  return (
    <section
      id="top"
      className="hero-three relative z-10 min-h-[100svh] flex items-center bg-transparent overflow-hidden px-6 pt-28 pb-16 sm:pt-32 sm:pb-20 tai-container-lines cursor-crosshair"
    >
      <div className="max-w-[1440px] w-full mx-auto sm:px-4 lg:px-8 relative z-20 pointer-events-none">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Canyon (Span 4 on desktop): Open window over CALIPSO 3D orbital satellite */}
          <div className="hidden lg:block lg:col-span-4" aria-hidden="true" />

          {/* Right Cantilevered Hero Editorial Terrace + ThinkAI Quick-Dock (Span 8) */}
          <div className="lg:col-span-8 space-y-5 pointer-events-auto">
            <div className="tai-content-stage p-7 sm:p-10 lg:p-12 space-y-6 text-left">
              <motion.span
                {...enterAnim(0.0, 10)}
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]"
              >
                {isVi ? "STUDIO KỸ THUẬT HỆ THỐNG & AI" : "SYSTEMS & AI ENGINEERING STUDIO"}
              </motion.span>

              <LanguageTransition langKey={language}>
                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-medium leading-[1.02] tracking-[-0.045em] text-[#ededed]">
                  {isVi ? (
                    <>
                      <motion.span {...enterAnim(0.06, 20)} className="block">Hạ tầng web &amp;</motion.span>
                      <motion.span {...enterAnim(0.13, 20)} className="block text-[#7dd3fc]">AI cục bộ chuẩn sản xuất</motion.span>
                      <motion.span {...enterAnim(0.20, 20)} className="block">toàn quyền sở hữu.</motion.span>
                    </>
                  ) : (
                    <>
                      <motion.span {...enterAnim(0.06, 20)} className="block">Infrastructure-grade</motion.span>
                      <motion.span {...enterAnim(0.13, 20)} className="block text-[#7dd3fc]">web &amp; local AI</motion.span>
                      <motion.span {...enterAnim(0.20, 20)} className="block">built to own.</motion.span>
                    </>
                  )}
                </h1>
              </LanguageTransition>

              <motion.div {...enterAnim(0.26, 14)}>
                <LanguageTransition
                  langKey={language}
                  as="p"
                  className="max-w-xl text-sm sm:text-base text-neutral-300 leading-relaxed"
                >
                  {t.hero.statement}
                </LanguageTransition>
              </motion.div>

              {/* Primary + Secondary CTAs */}
              <motion.div {...enterAnim(0.32, 14)} className="flex flex-wrap items-center gap-3.5 pt-1">
                <WipeButton
                  onClick={onOpenContact}
                  wipeColor="#ffffff"
                  textColor="#05070a"
                  hoverTextColor="#05070a"
                  borderColor="#ffffff"
                  hoverBorderColor="#e8f6ff"
                  className="px-5 py-3 rounded-xl bg-[#ededed] text-xs sm:text-[13px] font-bold shadow-lg"
                >
                  <PonytailFlipText text={t.hero.primary} />
                  <ArrowUpRight className="w-4 h-4" />
                </WipeButton>

                <WipeButton
                  as="a"
                  href="/moc-ban"
                  wipeColor="#162230"
                  textColor="#ededed"
                  hoverTextColor="#e8f6ff"
                  borderColor="rgba(255, 255, 255, 0.2)"
                  hoverBorderColor="rgba(56, 189, 248, 0.6)"
                  className="px-5 py-3 rounded-xl bg-[#090b10] text-xs sm:text-[13px] font-semibold"
                >
                  <PonytailFlipText text={isVi ? "Khám phá Vault" : "Explore Vault"} />
                  <ArrowUpRight className="w-4 h-4" />
                </WipeButton>
              </motion.div>

              {/* Interactive Orbital Beam Telemetry + Pause Toggle */}
              <motion.div {...enterAnim(0.38, 12)} className="pt-1 flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-neutral-400">
                <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#090b10] border border-white/[0.08]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      beamState === "charging"
                        ? "bg-[#f97316] shadow-[0_0_8px_rgba(249,115,22,0.9)]"
                        : beamState === "fired"
                          ? "bg-[#38bdf8] shadow-[0_0_6px_rgba(56,189,248,0.85)]"
                          : "bg-neutral-500"
                    }`}
                  />
                  <span>
                    {beamState === "charging"
                      ? isVi
                        ? "ĐANG NẠP BEAM VỆ TINH..."
                        : "CHARGING APERTURE · IGNITING..."
                      : beamState === "fired"
                        ? isVi
                          ? "TIA LASER ĐÃ KHAI HỎA · CLICK ĐỂ XUNG KÍCH"
                          : "BEAM ACTIVE · MOVE OR CLICK TO STRIKE"
                        : isVi
                          ? "VỆ TINH STANDBY · CUỘN ĐỂ KHAI HỎA LASER"
                          : "ORBITAL STANDBY · SCROLL TO IGNITE BEAM"}
                  </span>
                  <PixelCaret className="h-3 w-1.5" />
                </span>

                <span className="px-2.5 py-1 rounded-lg bg-[#090b10] border border-white/[0.08] text-[#e8f6ff] tai-tabular">
                  RIPPLES: {String(rippleCount).padStart(2, "0")}
                </span>

                {!prefersReduced && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsOceanPaused((prev) => {
                        const next = !prev;
                        window.dispatchEvent(new CustomEvent("thinkai:motion-pause", { detail: next }));
                        return next;
                      });
                    }}
                    aria-pressed={isOceanPaused}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090b10] hover:bg-[#131823] border border-white/[0.1] hover:border-[#38bdf8]/45 text-neutral-300 hover:text-white transition-colors cursor-pointer active:scale-95"
                  >
                    {isOceanPaused ? <Play className="w-3 h-3 text-[#4ade80]" /> : <Pause className="w-3 h-3 text-[#38bdf8]" />}
                    <span>{isOceanPaused ? (isVi ? "Tiếp tục" : "Resume motion") : (isVi ? "Tạm dừng" : "Pause motion")}</span>
                  </button>
                )}
              </motion.div>
            </div>

            {/* ThinkAI 4-Cell Studio Quick-Dock */}
            <motion.div
              {...enterAnim(0.42, 16)}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-[#050609]/95 border border-white/[0.08] tai-micro-bevel"
            >
              {STUDIO_DOCK_ITEMS.map((item, idx) => {
                const label = isVi ? item.vi : item.en;
                return (
                  <Link
                    key={item.num}
                    href={item.href}
                    className={`group rounded-lg p-3.5 transition-[border-color,background-color] border ${
                      idx === 0
                        ? "bg-[#161a23] border-[#38bdf8]/35 hover:border-[#38bdf8]/65"
                        : "bg-[#10131a] border-white/[0.06] hover:border-[#38bdf8]/40 hover:bg-[#141821]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className={idx === 0 ? "text-[#7dd3fc]" : "text-neutral-400"}>{item.num}</span>
                      <ArrowUpRight className="w-3 h-3 text-neutral-400 group-hover:text-[#7dd3fc] transition-colors" />
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-[#ededed]">
                      <PonytailFlipText text={label.title} />
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-neutral-400 truncate">{label.sub}</div>
                  </Link>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
