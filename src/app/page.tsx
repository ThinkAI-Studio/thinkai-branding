"use client";

import React, { useState, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { projects, copy } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { TaiHeader } from "@/components/tai-ui/TaiHeader";
import { MaskedTextReveal } from "@/components/tai-ui/MaskedTextReveal";
import { HeroSection } from "@/components/tai-ui/HeroSection";
import { EcosystemTicker } from "@/components/platform/EcosystemTicker";
import {
  HomeCoursesPreview,
  HomeVaultPreview,
  HomePricingSection,
} from "@/components/platform/HomePlatformPreviews";
import { ThinkAiTerminalPreview } from "@/components/platform/ThinkAiTerminalPreview";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { WipeButton } from "@/components/tai-ui/WipeButton";
import { SkillsGrid } from "@/components/tai-ui/SkillsGrid";
import { ScrollIndicator } from "@/components/tai-ui/ScrollIndicator";
import { ParallaxProductCover } from "@/components/tai-ui/ParallaxProductCover";
import { AboutDrawer } from "@/components/tai-ui/AboutDrawer";
import { ContactModal } from "@/components/tai-ui/ContactModal";
import { SmoothScroll } from "@/components/tai-ui/SmoothScroll";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { PagePreloader } from "@/components/tai-ui/PagePreloader";
import { StudioFooter } from "@/components/tai-ui/StudioFooter";
import { ReviewMarquee } from "@/components/tai-ui/ReviewMarquee";
import { StickyMobileCTA } from "@/components/tai-ui/StickyMobileCTA";
import { FaqSection } from "@/components/tai-ui/FaqSection";
import "./studio.css";

export default function PortfolioPage() {
  const { language } = useLanguage();
  const t = copy[language];
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  useEffect(() => {
    document.title = "ThinkAI Studio";
  }, []);

  return (
    <div className="tai-studio-root selection:bg-white selection:text-black relative min-h-screen">
      <PagePreloader />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-white focus:text-black focus:font-mono focus:text-xs focus:font-bold focus:shadow-2xl focus:outline-none focus:ring-2 focus:ring-black"
      >
        {language === "vi" ? "Chuyển đến nội dung chính" : "Skip to main content"}
      </a>

      <SmoothScroll isLocked={isAboutOpen || isContactOpen} />

      <TaiHeader
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className="outline-none">
      {/* ─── 02. HERO SECTION (Interactive 3D Ocean + Asymmetric Holodex) ─── */}
      <HeroSection onOpenContact={() => setIsContactOpen(true)} />

      {/* ─── 03. ECOSYSTEM TICKER (Verified Stack Strip) ─── */}
      <EcosystemTicker />

      {/* ─── 04. COURSES & VAULT PREVIEWS (Skeleton-First Platform) ─── */}
      <HomeCoursesPreview />
      <HomeVaultPreview />

      {/* ─── 05. THINKAI INTERACTIVE TERMINAL ─── */}
      <ThinkAiTerminalPreview />

      {/* ─── 06. PRODUCT SHOWCASE (Progressive Disclosure Split Grid) ─── */}
      <section id="products" className="relative z-20 bg-[#030305] py-24 sm:py-32 border-t border-white/[0.08] tai-container-lines">
        <span id="work" className="sr-only" />
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Left 2 Cols: Sticky Section Label */}
            <div className="lg:col-span-2 lg:sticky lg:top-24">
              <div className="text-sm sm:text-base font-bold text-neutral-200">
                <LanguageTransition langKey={language} as="span">
                  {t.work.sectionLabel}
                </LanguageTransition>
              </div>
              <LanguageTransition langKey={language} as="span" className="block text-xs text-[#A3A3A3] mt-1">
                {t.work.systemsLive}
              </LanguageTransition>
            </div>

            {/* Right 10 Cols: Asymmetric Split Grid Collection */}
            <SpotlightGroup className="lg:col-span-10 divide-y divide-dotted divide-white/20">
              {projects.map((project, index) => {
                const indexStr = String(index + 1).padStart(2, "0");
                const totalStr = String(projects.length).padStart(2, "0");
                return (
                  <div key={project.id} className="py-14 sm:py-16 first:pt-0 last:pb-0">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                      {/* Column 1 (Span 7): Media Preview */}
                      <div className="lg:col-span-7">
                        <ParallaxProductCover
                          image={project.preview.image}
                          title={project.content[language].title}
                          liveUrl={project.liveUrl}
                          mark={project.mark}
                          status={project.isArchived ? t.work.statusArchived : t.work.statusLive}
                          isArchived={project.isArchived}
                          priority={index === 0}
                        />
                      </div>

                      {/* Column 2 (Span 5): Editorial SoraLabs Studio Style */}
                      <div className="lg:col-span-5 space-y-6">
                        {/* Micro-tag */}
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-white/10 text-white border border-white/20 text-xs font-medium">
                            {indexStr} / {totalStr} · {project.mark}
                          </span>
                          {project.isArchived && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-medium font-mono">
                              {project.statusLabel ? project.statusLabel[language] : (language === "vi" ? "Đã lưu trữ" : "Archived")}
                            </span>
                          )}
                        </div>

                        {/* Title & Category Eyebrow */}
                        <LanguageTransition langKey={language} className="space-y-2">
                          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                            {project.content[language].title}
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-400 font-medium">
                            {project.content[language].category}
                          </p>
                        </LanguageTransition>

                        {/* Punchy 2-line Value Proposition Summary */}
                        <LanguageTransition langKey={language} as="p" className="text-neutral-200 text-sm sm:text-base leading-relaxed">
                          {project.content[language].summary}
                        </LanguageTransition>

                        {/* Tech Chips */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.stack.slice(0, 5).map((item) => (
                            <span
                              key={item}
                              className="px-2.5 py-1 rounded-xl text-xs bg-[#141418] text-neutral-200 border border-white/15 hover:border-white/30 transition-colors"
                            >
                              {item}
                            </span>
                          ))}
                        </div>

                        {/* Action Row */}
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                          <WipeButton
                            as="a"
                            href={`/products/${project.id}`}
                            wipeColor="#ffffff"
                            textColor="#ffffff"
                            hoverTextColor="#05070a"
                            borderColor="rgba(255, 255, 255, 0.25)"
                            hoverBorderColor="#ffffff"
                            className="px-5 py-2.5 rounded-xl bg-white/10 text-xs font-semibold shadow-md"
                          >
                            <span>{t.work.exploreCaseStudy}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </WipeButton>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white transition-colors px-2 py-1"
                            >
                              <span>{project.isArchived ? t.work.viewArchive : t.work.visitLive}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </SpotlightGroup>
          </div>
        </div>
      </section>

      {/* ─── 05. REVIEWS MARQUEE (below Products, above Tech Skills) ─── */}
      <ReviewMarquee />

      {/* ─── 08. SKILLS SECTION (12 Individual Skill Cards with Scroll Stagger) ─── */}
      <SkillsGrid />

      {/* ─── 09. MEMBERSHIP PRICING SKELETON ─── */}
      <HomePricingSection />

      {/* ─── 09.5. FREQUENTLY ASKED QUESTIONS ─── */}
      <FaqSection />

      {/* ─── 07. CALL TO ACTION CLOSURE ─── */}
      <section id="contact" className="relative z-10 min-h-[78vh] flex items-center justify-center pt-28 sm:pt-36 pb-24 px-6 bg-[#030305] border-t border-white/[0.08] tai-container-lines pointer-events-none">
        <div className="space-y-10 max-w-5xl text-center flex flex-col items-center justify-center pointer-events-auto">
          {/* Massive Heading */}
          <LanguageTransition langKey={language}>
            <MaskedTextReveal
              as="h2"
              text={t.cta.headline}
              className="tai-heading-xl text-white tracking-tighter"
            />
          </LanguageTransition>

        </div>
      </section>

      {/* ─── 08. STUDIO FOOTER (4-Layer Engraved + Venice Ocean WebGL Band + OceanStirZone) ─── */}
      <StudioFooter
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />
      </main>

      {/* ─── 10. ABOUT THE STUDIO DRAWER ─── */}
      <AboutDrawer
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        lang={language}
      />

      {/* ─── 11. CONTACT & PROJECT INQUIRY MODAL ─── */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        lang={language}
      />
      {/* ─── 12. SCROLL INDICATOR RAIL (48px Active / 28px Neighbor / 12px Rest) ─── */}
      <ScrollIndicator />

      {/* ─── 13. STICKY MOBILE CTA (below md, after hero, hidden at footer & modal) ─── */}
      <StickyMobileCTA
        isContactOpen={isContactOpen}
        onOpenContact={() => setIsContactOpen(true)}
      />
    </div>
  );
}
