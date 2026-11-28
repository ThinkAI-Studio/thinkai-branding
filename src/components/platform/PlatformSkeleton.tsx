"use client";

import React, { useState } from "react";
import { TaiHeader } from "@/components/tai-ui/TaiHeader";
import { StudioFooter } from "@/components/tai-ui/StudioFooter";
import { AboutDrawer } from "@/components/tai-ui/AboutDrawer";
import { ContactModal } from "@/components/tai-ui/ContactModal";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { SmoothScroll } from "@/components/tai-ui/SmoothScroll";
import { useLanguage } from "@/context/LanguageContext";

interface PlatformPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  endpointPath: string;
  children: React.ReactNode;
}

export function PlatformPageShell({
  eyebrow,
  title,
  subtitle,
  endpointPath,
  children,
}: PlatformPageShellProps) {
  const { language } = useLanguage();
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  return (
    <div className="tai-studio-root bg-[#030305] text-white min-h-screen flex flex-col">
      <SmoothScroll isLocked={isAboutOpen || isContactOpen} />
      <TaiHeader
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      <main className="flex-1 pt-28 sm:pt-36 pb-20 tai-container-lines">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 space-y-12">
          {/* Page Header */}
          <div className="space-y-4 border-b border-white/[0.08] pb-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/[0.04] border border-white/[0.1] font-mono text-[11px] uppercase tracking-widest text-[#e8f6ff]/90">
                <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                <span>{eyebrow}</span>
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#2985b8]/10 border border-[#2985b8]/30 font-mono text-[11px] text-[#7dd3fc]">
                API PENDING · {endpointPath}
              </span>
            </div>

            <h1 className="tai-heading-hero text-white tracking-[-0.03em]">{title}</h1>
            <p className="max-w-2xl text-sm sm:text-base text-neutral-400 leading-relaxed">
              {subtitle}
            </p>
          </div>

          <SpotlightGroup>{children}</SpotlightGroup>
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
  actionLabel = "Connect API",
}: {
  count?: number;
  onAction: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          data-spotlight-card=""
          className="tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border border-white/[0.08] p-5 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="h-36 w-full rounded-lg tai-shimmer border border-white/[0.06]" />
            <div className="flex items-center justify-between gap-2">
              <div className="h-4 w-32 rounded tai-shimmer" />
              <div className="h-5 w-16 rounded-md tai-shimmer" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-full rounded tai-shimmer" />
              <div className="h-3 w-4/5 rounded tai-shimmer" />
            </div>
          </div>
          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
            <div className="h-3 w-20 rounded tai-shimmer" />
            <button
              type="button"
              onClick={onAction}
              className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-200 transition-colors cursor-pointer"
            >
              {actionLabel}
            </button>
          </div>
        </div>
      ))}
    </div>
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
            <div className="w-16 h-16 rounded-lg tai-shimmer border border-white/[0.06] shrink-0" />
            <div className="space-y-2.5 flex-1 max-w-xl">
              <div className="h-4 w-48 rounded tai-shimmer" />
              <div className="h-3 w-full rounded tai-shimmer" />
              <div className="flex gap-2">
                <div className="h-5 w-16 rounded tai-shimmer" />
                <div className="h-5 w-20 rounded tai-shimmer" />
              </div>
            </div>
          </div>
          <button
            type="button"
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
