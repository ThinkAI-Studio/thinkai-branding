"use client";

import React, { useState } from "react";
import { TaiHeader } from "@/components/tai-ui/TaiHeader";
import { StudioFooter } from "@/components/tai-ui/StudioFooter";
import { AboutDrawer } from "@/components/tai-ui/AboutDrawer";
import { ContactModal } from "@/components/tai-ui/ContactModal";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { StaggerContainer, StaggerCard } from "@/components/tai-ui/MotionPrimitives";
import { UnifiedOceanWaterfallCanvas } from "@/components/tai-ui/UnifiedOceanWaterfallCanvas";
import { SmoothScroll } from "@/components/tai-ui/SmoothScroll";
import { PonytailCanvasFrame, PonytailTextLine } from "@/components/tai-ui/PonytailPlaceholder";
import { useLanguage } from "@/context/LanguageContext";

interface PlatformPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  endpointPath?: string;
  statusBadge?: string;
  children: React.ReactNode;
}

export function PlatformPageShell({
  eyebrow,
  title,
  subtitle,
  statusBadge,
  children,
}: PlatformPageShellProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  return (
    <div className="tai-studio-root bg-[#010103] text-white min-h-screen flex flex-col relative">
      <UnifiedOceanWaterfallCanvas variant="subpage" />
      <SmoothScroll isLocked={isAboutOpen || isContactOpen} />
      <TaiHeader
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      <main className="relative z-10 flex-1 pt-28 sm:pt-36 pb-20 bg-transparent tai-container-lines">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="tai-content-stage p-6 sm:p-10 lg:p-12 space-y-12">
          {/* Page Header */}
          <div className="space-y-4 border-b border-white/[0.08] pb-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/[0.04] border border-white/[0.1] font-mono text-[11px] uppercase tracking-widest text-[#e8f6ff]/90">
                <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                <span>{eyebrow}</span>
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#2985b8]/10 border border-[#2985b8]/30 font-mono text-[11px] text-[#7dd3fc]">
                {statusBadge ?? (isVi ? "SẮP TRIỂN KHAI" : "COMING SOON")}
              </span>
            </div>

            <h1 className="tai-heading-hero text-white tracking-[-0.03em]">{title}</h1>
            <p className="max-w-[65ch] text-sm sm:text-base text-neutral-400 leading-relaxed">
              {subtitle}
            </p>
          </div>

          <SpotlightGroup>{children}</SpotlightGroup>
          </div>
        </div>
      </main>

      <StudioFooter
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />
      <AboutDrawer isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} lang={language} />
      <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} lang={language} />
    </div>
  );
}

export function SkeletonCardGrid({
  count = 6,
  onAction,
  actionLabel = "Coming Soon",
}: {
  count?: number;
  onAction: () => void;
  actionLabel?: string;
}) {
  const { language } = useLanguage();
  return (
    <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <StaggerCard key={i}>
          <div
            data-spotlight-card=""
            className="tai-spotlight-card tai-micro-bevel h-full rounded-xl bg-[#101216] border border-white/[0.08] p-5 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <PonytailCanvasFrame code={`MOD-0${i + 1}`} label="SPECIMEN PREVIEW" heightClass="h-36" rows={5} />
              <div className="flex items-center justify-between gap-2">
                <PonytailTextLine pattern=":: + / MODULE-NAME" />
                <span className="font-mono text-[11px] text-[#7dd3fc] shrink-0">
                  {language === "vi" ? "[SẮP RA MẮT]" : "[COMING SOON]"}
                </span>
              </div>
              <div className="space-y-1.5">
                <PonytailTextLine pattern=". : + / = - . : + / = - . : +" />
                <PonytailTextLine pattern=": = - . / + : . -" />
              </div>
            </div>
            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
              <span className="font-mono text-[11px] text-neutral-400">STUDIO EDITION</span>
              <button
                type="button"
                data-coming-soon="Platform module"
                data-coming-soon-slug="platform-module"
                onClick={onAction}
                className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-200 transition-[transform,background-color,border-color] cursor-pointer active:scale-95"
              >
                {actionLabel}
              </button>
            </div>
          </div>
        </StaggerCard>
      ))}
    </StaggerContainer>
  );
}

export function SkeletonCourseList({
  count = 4,
  onAction,
  actionLabel = "Preview Track",
}: {
  count?: number;
  onAction: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          data-spotlight-card=""
          className="tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border border-white/[0.08] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="flex items-center gap-4 flex-1">
            <div className="w-16 h-16 rounded-lg bg-[#040507] border border-white/[0.08] flex items-center justify-center font-mono text-[11px] text-neutral-400 shrink-0">
              +0{i + 1}+
            </div>
            <div className="space-y-2 flex-1 max-w-xl">
              <PonytailTextLine pattern={`:: + / TRACK-0${i + 1} · [CURRICULUM]`} />
              <PonytailTextLine pattern=". : + / = - . : + / = - . : + / = -" />
              <div className="flex gap-3">
                <span className="font-mono text-[11px] text-neutral-400">[SYSTEMS]</span>
                <span className="font-mono text-[11px] text-neutral-400">[LABS]</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            data-coming-soon="Course preview"
            data-coming-soon-slug="course-preview"
            onClick={onAction}
            className="px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
          >
            {actionLabel}
          </button>
        </div>
      ))}
    </div>
  );
}
