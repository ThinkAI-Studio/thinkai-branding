"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { WipeButton } from "@/components/tai-ui/WipeButton";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";

/**
 * Chapter 01 Carousel with GPU-composited 5s progress bar (0 React re-renders during timer)
 * and a 3D Perspective Holodex Stack inspired by designcode.io's holodex-rail.
 */
export function ChapterHolodexCarousel() {
  const { language } = useLanguage();
  const t = copy[language];
  const prefersReduced = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = t.carousel.slides;

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="relative z-20 bg-[#08090c] py-24 sm:py-32 border-t border-white/[0.08] tai-container-lines">
      <span className="tai-corner-square top-[-3px] left-[max(var(--container-pad),calc((100vw-var(--container-max))/2))] -translate-x-1/2" aria-hidden="true" />
      <span className="tai-corner-square top-[-3px] right-[max(var(--container-pad),calc((100vw-var(--container-max))/2))] translate-x-1/2" aria-hidden="true" />

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start group">
          {/* Left Col (1-5): Controls, GPU Progress Bar & Holodex 3D Chapter Rail */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center justify-between text-neutral-400 text-sm font-mono pb-3 border-b border-white/[0.08] relative">
              <div className="flex items-center gap-2">
                <WipeButton
                  onClick={handlePrev}
                  className="w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer text-sm font-mono"
                  wipeColor="#ffffff"
                  textColor="#ffffff"
                  hoverTextColor="#05070a"
                  ariaLabel={t.carousel.prevSlide}
                >
                  ←
                </WipeButton>
                <WipeButton
                  onClick={handleNext}
                  className="w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer text-sm font-mono"
                  wipeColor="#ffffff"
                  textColor="#ffffff"
                  hoverTextColor="#05070a"
                  ariaLabel={t.carousel.nextSlide}
                >
                  →
                </WipeButton>
              </div>
              <div className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono font-bold text-neutral-200">
                {slides[activeSlide]?.tag}
              </div>

              {/* GPU-composited 5s progress track (pauses on hover, advances onAnimationEnd) */}
              <div className="absolute bottom-0 left-0 h-[2px] bg-white/10 w-full overflow-hidden">
                {!prefersReduced && (
                  <div
                    key={activeSlide}
                    onAnimationEnd={handleNext}
                    className="h-full w-full bg-[#38bdf8] tai-progress-bar group-hover:[animation-play-state:paused]"
                  />
                )}
              </div>
            </div>

            {/* Active Slide Copy */}
            <div className="min-h-[120px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeSlide}-${language}`}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReduced ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                    {slides[activeSlide]?.title}
                  </h2>
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-light">
                    {slides[activeSlide]?.desc}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Holodex 3D Perspective Chapter Rail */}
            <div
              className="space-y-2 pt-2"
              style={{ perspective: prefersReduced ? "none" : "1650px" }}
              role="tablist"
              aria-label="Studio Chapters"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeSlide;
                const dist = Math.abs(idx - activeSlide);
                return (
                  <button
                    key={slide.tag}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSlide(idx)}
                    style={
                      prefersReduced
                        ? undefined
                        : {
                            transform: isActive
                              ? "translate3d(10px, 0, 0) scale(1)"
                              : `translate3d(0, 0, ${-40 * Math.min(dist, 2)}px) scale(${Math.max(0.88, 1 - dist * 0.05)})`,
                            transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease, border-color 0.25s ease",
                          }
                    }
                    className={`w-full text-left px-4 py-2.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                      isActive
                        ? "bg-[#101216] border-[#2985b8]/60 text-white tai-micro-bevel opacity-100"
                        : "bg-white/[0.015] border-white/[0.06] text-neutral-400 hover:text-neutral-200 opacity-65 hover:opacity-90"
                    }`}
                  >
                    <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                      0{idx + 1} / {slide.title}
                    </span>
                    <span className="font-mono text-[11px] text-neutral-500">{slide.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Col (6-12): Editorial Narrative */}
          <div className="lg:col-span-7 space-y-7 lg:pl-6">
            <LanguageTransition
              langKey={language}
              as="h3"
              className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white leading-[1.16]"
            >
              {t.carousel.narrativeHeadline}
            </LanguageTransition>

            <LanguageTransition
              langKey={language}
              as="p"
              className="text-base sm:text-lg text-neutral-300 leading-relaxed font-light max-w-3xl"
            >
              {t.carousel.narrativeBody}
            </LanguageTransition>
          </div>
        </div>
      </div>
    </section>
  );
}
