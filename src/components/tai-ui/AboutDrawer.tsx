"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, Download } from "@/components/tai-ui/icons";
import { PonytailFlipText } from "./PixelMotion";
import { PonytailTextLine } from "./PonytailPlaceholder";
import { AlpineMountainBanner } from "./AlpineMountainBanner";
import { SpotlightGroup } from "./SpotlightCard";
import { WipeButton } from "./WipeButton";
import { useDialogTrap } from "@/hooks/use-dialog-trap";
import { TAI_SPRING, TAI_EASE } from "@/lib/motion";
import { profile, copy } from "@/data/portfolio";

interface AboutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: "vi" | "en";
}

export function AboutDrawer({ isOpen, onClose, lang }: AboutDrawerProps) {
  const prefersReduced = useReducedMotion();
  const t = copy[lang].aboutDrawer;
  const panelRef = useRef<HTMLDivElement>(null);

  useDialogTrap(isOpen, panelRef, onClose);

  const getRevealProps = (delaySec: number) => ({
    initial: prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 },
    animate: prefersReduced
      ? { opacity: 1 }
      : {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.45,
            delay: delaySec,
            ease: TAI_EASE.luxury,
          },
        },
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: TAI_EASE.luxury }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md cursor-pointer"
          />

          {/* Right Sliding Panel synced to Deep OLED Obsidian (#090b10) */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="About ThinkAI Studio"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={TAI_SPRING.default}
            data-lenis-prevent="true"
            data-lenis-prevent-wheel="true"
            data-lenis-prevent-touch="true"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            className="relative w-full max-w-[640px] h-screen max-h-screen bg-[#090b10] text-[#ededed] border-l border-white/[0.08] z-10 overflow-y-auto overscroll-contain px-8 sm:px-14 py-12 shadow-[0_0_80px_rgba(0,0,0,0.95)]"
          >
            <div className="min-h-full flex flex-col justify-between space-y-10">
              <div className="space-y-8">
                {/* Header Stage with 3D Alpine Mountain Horizon */}
                <motion.div
                  {...getRevealProps(0.06)}
                  className="relative -mx-8 sm:-mx-14 -mt-12 px-8 sm:px-14 pt-10 pb-6 overflow-hidden border-b border-white/[0.08] min-h-[178px] flex flex-col justify-between"
                >
                  <AlpineMountainBanner className="absolute inset-0 z-0" />
                  <div
                    data-about-mountain-scrim="true"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#090b10]/85 via-[#090b10]/25 to-transparent"
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 text-sm font-extrabold text-[#ededed]">
                      <span className="w-2 h-2 rounded-full bg-[#38bdf8]" />
                      <span>{t.headerLabel}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href="/about"
                        onClick={onClose}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#090b10]/80 text-[#7dd3fc] text-xs font-mono font-bold hover:bg-[#141824] border border-[#38bdf8]/25 transition-colors cursor-pointer select-none"
                      >
                        <PonytailFlipText
                          text={lang === "vi" ? "Toàn trang" : "Full Page"}
                          className="font-mono text-xs font-bold leading-none"
                        />
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={onClose}
                        className="group flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#090b10]/80 text-white text-xs font-mono font-bold hover:bg-[#141824] border border-white/[0.14] transition-colors cursor-pointer select-none"
                      >
                        <PonytailFlipText
                          text={t.close}
                          className="font-mono text-xs font-bold leading-none"
                        />
                        <span className="text-[10px] text-neutral-400 font-mono">ESC</span>
                      </button>
                    </div>
                  </div>

                  <div className="relative z-10 pt-8">
                    <PonytailTextLine pattern="$ > { AI ENGINEER · VERON · SPEC } | ~ #" />
                  </div>
                </motion.div>

                {/* Founder Identity Header */}
                <motion.div {...getRevealProps(0.10)} className="flex items-center gap-6">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-white/[0.14] shadow-xl bg-[#050609] shrink-0 group">
                    <Image
                      src="/images/binhminh-sketch.jpg"
                      alt="Nguyen Binh Minh - AI Engineer at VERON"
                      fill
                      sizes="(max-width: 640px) 96px, 112px"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      priority
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xl font-extrabold text-white tracking-tight">
                      {t.founderName}
                    </div>
                    <div className="text-xs font-mono text-[#7dd3fc] font-bold">
                      {t.founderRole}
                    </div>
                    <div className="text-[11px] font-mono text-neutral-400 flex items-center gap-1.5 pt-0.5 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                      <span>{t.founderStatus}</span>
                    </div>
                    <div className="pt-2">
                      <WipeButton
                        as="a"
                        href="/NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        download="NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                        wipeColor="#ffffff"
                        textColor="#ededed"
                        hoverTextColor="#05070a"
                        borderColor="rgba(255, 255, 255, 0.2)"
                        hoverBorderColor="#ffffff"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#050609] text-xs font-mono font-bold cursor-pointer select-none"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <PonytailFlipText text={t.downloadCv} />
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </WipeButton>
                    </div>
                  </div>
                </motion.div>

                {/* Current Role & Experience (Veron Group) */}
                <SpotlightGroup>
                  <motion.div
                    {...getRevealProps(0.14)}
                    data-spotlight-card=""
                    className="tai-spotlight-card tai-micro-bevel rounded-xl bg-[#050609] border border-white/[0.08] p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="inline-flex items-center gap-2 uppercase tracking-wider text-[#7dd3fc] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                        <span>{t.experienceLabel} · {t.experienceRole}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.1] text-neutral-300">
                        {t.experiencePeriod}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white tracking-tight">
                      {t.experienceOrg}
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                      {t.experienceSummary}
                    </p>
                  </motion.div>
                </SpotlightGroup>

                {/* Editorial Bio */}
                <div className="space-y-5 text-neutral-200 text-base sm:text-[18px] leading-[1.52] font-medium tracking-tight">
                  {t.bioParagraphs.map((para, idx) => (
                    <motion.p key={idx} {...getRevealProps(0.16 + idx * 0.04)}>
                      {para}
                    </motion.p>
                  ))}
                </div>

                {/* Section 1: Flagship Products */}
                <motion.div {...getRevealProps(0.24)} className="border-t border-white/[0.08] pt-7 grid grid-cols-12 gap-6 items-baseline">
                  <div className="col-span-4 flex items-center gap-2.5 text-sm font-mono uppercase tracking-wider text-neutral-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                    <span>{t.productsLabel}</span>
                  </div>
                  <div className="col-span-8 space-y-1.5 text-base font-semibold text-white tracking-tight">
                    {t.productsList.map((prod, idx) => (
                      <div key={idx}>{prod}</div>
                    ))}
                  </div>
                </motion.div>

                {/* Section 2: Core Stack */}
                <motion.div {...getRevealProps(0.28)} className="border-t border-white/[0.08] pt-7 grid grid-cols-12 gap-6 items-baseline">
                  <div className="col-span-4 flex items-center gap-2.5 text-sm font-mono uppercase tracking-wider text-neutral-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                    <span>{t.stackLabel}</span>
                  </div>
                  <div className="col-span-8 space-y-1.5 text-base font-semibold text-white tracking-tight">
                    {t.stackList.map((stk, idx) => (
                      <div key={idx}>{stk}</div>
                    ))}
                  </div>
                </motion.div>

                {/* Section 3: Education & Recognition */}
                <motion.div {...getRevealProps(0.31)} className="border-t border-white/[0.08] pt-7 grid grid-cols-12 gap-6 items-baseline">
                  <div className="col-span-4 flex items-center gap-2.5 text-sm font-mono uppercase tracking-wider text-neutral-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                    <span>{t.educationLabel}</span>
                  </div>
                  <div className="col-span-8 space-y-2 text-base font-semibold text-white tracking-tight">
                    <div>
                      <div>{t.degree}</div>
                      <div className="text-xs font-mono text-neutral-400 font-medium">
                        {t.schoolMeta}
                      </div>
                    </div>
                    <div className="pt-1">
                      <div className="text-sm font-bold text-[#7dd3fc]">{t.awardTitle}</div>
                      <div className="text-xs font-mono text-neutral-400 font-medium">
                        {t.awardMeta}
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Section 4: Principles */}
                <motion.div {...getRevealProps(0.34)} className="border-t border-white/[0.08] pt-7 grid grid-cols-12 gap-6 items-baseline">
                  <div className="col-span-4 flex items-center gap-2.5 text-sm font-mono uppercase tracking-wider text-neutral-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                    <span>{t.principlesLabel}</span>
                  </div>
                  <div className="col-span-8 space-y-1.5 text-base font-semibold text-white tracking-tight">
                    {t.principlesList.map((prin, idx) => (
                      <div key={idx}>{prin}</div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Footer Direct Contact Links */}
              <motion.div
                {...getRevealProps(0.36)}
                className="border-t border-white/[0.08] pt-8 mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono font-bold"
              >
                <a
                  href={`mailto:${profile.email}`}
                  className="text-white font-bold hover:text-[#7dd3fc] transition-colors underline-offset-4 hover:underline"
                >
                  ↳ {profile.email}
                </a>
                <div className="flex flex-wrap items-center gap-2 text-white font-bold">
                  <WipeButton
                    as="a"
                    href="/NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    download="NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                    wipeColor="#ffffff"
                    textColor="#ededed"
                    hoverTextColor="#05070a"
                    borderColor="rgba(255, 255, 255, 0.16)"
                    hoverBorderColor="#ffffff"
                    className="px-3 py-1.5 rounded-xl bg-[#050609] flex items-center gap-1 text-xs font-mono font-bold cursor-pointer select-none"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <PonytailFlipText text="CV (PDF)" />
                  </WipeButton>
                  <WipeButton
                    as="a"
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    wipeColor="#ffffff"
                    textColor="#ededed"
                    hoverTextColor="#05070a"
                    borderColor="rgba(255, 255, 255, 0.16)"
                    hoverBorderColor="#ffffff"
                    className="px-3.5 py-1.5 rounded-xl bg-[#050609] flex items-center gap-1 text-xs font-mono font-bold cursor-pointer select-none"
                  >
                    <PonytailFlipText text="GitHub" />
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </WipeButton>
                  <WipeButton
                    as="a"
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    wipeColor="#ffffff"
                    textColor="#ededed"
                    hoverTextColor="#05070a"
                    borderColor="rgba(255, 255, 255, 0.16)"
                    hoverBorderColor="#ffffff"
                    className="px-3.5 py-1.5 rounded-xl bg-[#050609] flex items-center gap-1 text-xs font-mono font-bold cursor-pointer select-none"
                  >
                    <PonytailFlipText text="LinkedIn" />
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </WipeButton>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
