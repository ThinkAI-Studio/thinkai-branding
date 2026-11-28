"use client";

import { MaskedTextReveal } from "@/components/tai-ui/MaskedTextReveal";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { HeroMoonlightCanvas } from "@/components/tai-ui/HeroMoonlightCanvas";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";

export function HeroSection() {
  const { language } = useLanguage();
  const t = copy[language];


  return (
    <section
      id="top"
      className="hero-three relative z-10 h-[100svh] min-h-[100svh] lg:h-[100lvh] lg:min-h-[100lvh] flex items-center justify-center bg-[#030305] overflow-hidden pointer-events-none px-6 pt-24 pb-16 tai-container-lines"
    >
      <HeroMoonlightCanvas />

      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-7 pointer-events-auto text-center relative z-10">
        {/* 1. ThinkAI Authentic Floating Eyebrow */}
        <LanguageTransition
          langKey={language}
          className="text-xs sm:text-[13px] font-mono font-bold tracking-[0.24em] text-[#e8f6ff]/80 uppercase select-none"
        >
          {t.hero.eyebrow}
        </LanguageTransition>

        {/* 2. ThinkAI Grotesque Masked Headline */}
        <LanguageTransition langKey={language} className="py-1 sm:py-2">
          <MaskedTextReveal
            as="h1"
            text={t.hero.headline}
            className="tai-heading-hero text-[#f8fafc] tracking-[-0.026em]"
          />
        </LanguageTransition>

        {/* 3. ThinkAI Floating Subline */}
        <LanguageTransition
          langKey={language}
          className="text-xs sm:text-[13px] font-mono font-medium tracking-[0.22em] text-neutral-300 uppercase max-w-2xl mx-auto leading-relaxed select-none px-4"
        >
          {t.hero.subline}
        </LanguageTransition>
      </div>
    </section>
  );
}
