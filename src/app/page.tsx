"use client";

import React, { useState, useEffect } from "react";
import { ArrowUpRight, Bell, Clock } from "@/components/tai-ui/icons";
import { projects, upcomingProducts, copy } from "@/data/portfolio";
import { PonytailCanvasFrame } from "@/components/tai-ui/PonytailPlaceholder";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { useLanguage } from "@/context/LanguageContext";
import { TaiHeader } from "@/components/tai-ui/TaiHeader";
import { HeroSection } from "@/components/tai-ui/HeroSection";
import { UnifiedOceanWaterfallCanvas } from "@/components/tai-ui/UnifiedOceanWaterfallCanvas";
import {
  HomeCoursesPreview,
  HomeVaultPreview,
} from "@/components/platform/HomePlatformPreviews";
import { ThinkAiTerminalPreview } from "@/components/platform/ThinkAiTerminalPreview";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import { ShipClosureSection } from "@/components/tai-ui/ShipClosureSection";
import { WipeButton } from "@/components/tai-ui/WipeButton";
import { SkillsGrid } from "@/components/tai-ui/SkillsGrid";
import { AboutBadgeSection } from "@/components/tai-ui/AboutBadgeSection";
import { ScrollIndicator } from "@/components/tai-ui/ScrollIndicator";
import { ParallaxProductCover } from "@/components/tai-ui/ParallaxProductCover";
import { AboutDrawer } from "@/components/tai-ui/AboutDrawer";
import { ContactModal } from "@/components/tai-ui/ContactModal";
import { SmoothScroll } from "@/components/tai-ui/SmoothScroll";
import { LanguageTransition } from "@/components/tai-ui/LanguageTransition";
import { PonytailFlipText } from "@/components/tai-ui/PixelMotion";
import { PagePreloader } from "@/components/tai-ui/PagePreloader";
import { StudioFooter } from "@/components/tai-ui/StudioFooter";
import { ReviewMarquee } from "@/components/tai-ui/ReviewMarquee";
import { StickyMobileCTA } from "@/components/tai-ui/StickyMobileCTA";
import { FaqSection } from "@/components/tai-ui/FaqSection";
import { ScheduleCalendarSection } from "@/components/tai-ui/ScheduleCalendarSection";
import { SiteAnnouncementBar } from "@/components/tai-ui/SiteAnnouncementBar";

export default function PortfolioPage() {
  const { language } = useLanguage();
  const t = copy[language];
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<string | null>(null);

  useEffect(() => {
    document.title = "ThinkAI Studio";
  }, []);

  return (
    <div className="tai-studio-root bg-[#010103] selection:bg-white selection:text-black relative min-h-screen">
      <UnifiedOceanWaterfallCanvas variant="home" />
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

      <SiteAnnouncementBar />

      <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
      {/* ─── 02. HERO SECTION (Orbital CALIPSO + Asymmetric Quick-Dock) ─── */}
      <HeroSection onOpenContact={() => setIsContactOpen(true)} />

      {/* ─── 03. PRODUCT SHOWCASE (Compact 2×2 Editorial Grid) ─── */}
      <section id="products" className="relative z-20 bg-transparent py-12 sm:py-16 border-t border-white/[0.08] tai-container-lines">
        <span id="work" className="sr-only" />
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="tai-content-stage lg:ml-auto lg:w-[84%] p-6 sm:p-10 space-y-6">
            {/* Compact Header Bar */}
            <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-white/[0.08]">
              <h2 className="text-sm sm:text-base font-bold text-neutral-200">
                <LanguageTransition langKey={language} as="span">
                  {t.work.sectionLabel}
                </LanguageTransition>
              </h2>
              <LanguageTransition langKey={language} as="span" className="font-mono text-xs text-neutral-400">
                {t.work.systemsLive}
              </LanguageTransition>
            </RevealBlock>

            {/* 2×2 Compact Editorial Grid */}
            <SpotlightGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project, index) => {
                const indexStr = String(index + 1).padStart(2, "0");
                const totalStr = String(projects.length).padStart(2, "0");
                return (
                  <RevealBlock
                    key={project.id}
                    delay={(index % 2) * 0.08}
                    className="tai-spotlight-card tai-surface-card rounded-2xl border border-white/[0.08] bg-[#090b10] overflow-hidden flex flex-col"
                  >
                    <ParallaxProductCover
                      image={project.preview.image}
                      title={project.content[language].title}
                      liveUrl={project.liveUrl}
                      mark={project.mark}
                      status={project.isArchived ? t.work.statusArchived : t.work.statusLive}
                      isArchived={project.isArchived}
                      priority={index === 0}
                    />

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-white/[0.07] text-white border border-white/[0.12] font-mono text-[11px] tai-tabular">
                            {indexStr}/{totalStr} · {project.mark}
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#2985b8]/10 border border-[#38bdf8]/25 font-mono text-[11px] text-[#7dd3fc] tai-tabular">
                            <span className="font-bold text-white">{project.metric.value}</span>
                            <span>{project.metric.label[language]}</span>
                          </span>
                          {project.isArchived && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-mono">
                              {project.statusLabel ? project.statusLabel[language] : (language === "vi" ? "Đã lưu trữ" : "Archived")}
                            </span>
                          )}
                        </div>

                        <LanguageTransition langKey={language} className="space-y-1">
                          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                            {project.content[language].title}
                          </h3>
                          <p className="text-xs text-neutral-400 font-medium">
                            {project.content[language].category}
                          </p>
                        </LanguageTransition>

                        <LanguageTransition langKey={language} as="p" className="text-neutral-300 text-xs sm:text-sm leading-relaxed line-clamp-2">
                          {project.content[language].summary}
                        </LanguageTransition>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {project.stack.slice(0, 3).map((item) => (
                            <span
                              key={item}
                              className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-[#08090c] text-neutral-300 border border-white/[0.08]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
                          <WipeButton
                            as="a"
                            href={`/products/${project.id}`}
                            wipeColor="#ffffff"
                            textColor="#ffffff"
                            hoverTextColor="#05070a"
                            borderColor="rgba(255, 255, 255, 0.2)"
                            hoverBorderColor="#ffffff"
                            className="px-4 py-2 rounded-[10px] bg-white/[0.07] text-xs font-semibold"
                          >
                            <PonytailFlipText text={t.work.exploreCaseStudy} />
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </WipeButton>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="group/live inline-flex items-center gap-1 text-xs font-mono text-neutral-400 hover:text-white transition-colors"
                            >
                              <span>{project.isArchived ? t.work.viewArchive : t.work.visitLive}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5 transition-transform" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </RevealBlock>
                );
              })}
            </SpotlightGroup>

            {/* Coming Soon · In the Pipeline */}
            <div data-products-coming-soon="true" className="pt-6 border-t border-white/[0.08] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#7dd3fc]">
                  <Clock className="w-3.5 h-3.5" />
                  <LanguageTransition langKey={language} as="span">
                    {language === "vi" ? "SẮP RA MẮT · ĐANG PHÁT TRIỂN" : "COMING SOON · IN THE PIPELINE"}
                  </LanguageTransition>
                </div>
                <span className="font-mono text-xs text-neutral-400">
                  {language === "vi"
                    ? `${String(upcomingProducts.length).padStart(2, "0")} SẢN PHẨM SẮP MỞ`
                    : `${String(upcomingProducts.length).padStart(2, "0")} UPCOMING`}
                </span>
              </div>

              <SpotlightGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingProducts.map((item, idx) => (
                  <RevealBlock
                    key={item.id}
                    delay={idx * 0.08}
                    className="tai-spotlight-card tai-surface-card rounded-2xl border border-dashed border-white/[0.14] bg-[#090b10] overflow-hidden flex flex-col"
                  >
                    <div className="p-3 pb-0">
                      <PonytailCanvasFrame
                        code={`UPCOMING-${String(idx + 1).padStart(2, "0")}`}
                        label={`${item.mark} · ${item.eta}`}
                        heightClass="h-32"
                        rows={4}
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#2985b8]/15 text-[#7dd3fc] border border-[#38bdf8]/30 font-mono text-[11px] uppercase tracking-wider">
                            <Clock className="w-3 h-3" />
                            <span>{language === "vi" ? `SẮP RA MẮT · ${item.eta}` : `COMING SOON · ${item.eta}`}</span>
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-white/[0.06] text-neutral-300 border border-white/[0.1] font-mono text-[11px]">
                            {item.mark}
                          </span>
                        </div>

                        <LanguageTransition langKey={language} className="space-y-1">
                          <h3 className="text-xl font-bold tracking-tight text-white">
                            {item.content[language].title}
                          </h3>
                          <p className="text-xs text-neutral-400 font-medium">
                            {item.content[language].category}
                          </p>
                        </LanguageTransition>

                        <LanguageTransition langKey={language} as="p" className="text-neutral-300 text-xs sm:text-sm leading-relaxed line-clamp-2">
                          {item.content[language].summary}
                        </LanguageTransition>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {item.stack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-[#08090c] text-neutral-300 border border-white/[0.08]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-white/[0.06]">
                          <button
                            type="button"
                            data-coming-soon-cta={item.id}
                            onClick={() => setPendingProduct(item.featureKey)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.18] text-xs font-semibold text-white transition-colors cursor-pointer"
                          >
                            <Bell className="w-3.5 h-3.5 text-[#7dd3fc]" />
                            <span>
                              {language === "vi" ? "Nhận thông báo ra mắt" : "Notify Me · Early Access"}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </RevealBlock>
                ))}
              </SpotlightGroup>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 05. VAULT & CLI WORKBENCH (Left -> Right Cantilevered) ─── */}
      <HomeVaultPreview />
      <ThinkAiTerminalPreview />

      {/* ─── 05B. INTERACTIVE 3D ABOUT LANYARD CREDENTIAL (Left-Cantilevered) ─── */}
      <AboutBadgeSection onOpenAbout={() => setIsAboutOpen(true)} />

      {/* ─── 06. SKILLS SECTION (Terrace C: Right-Cantilevered) ─── */}
      <SkillsGrid />

      {/* ─── 07. COURSES INDEX (Right -> Left Cantilevered) ─── */}
      <HomeCoursesPreview />

      {/* ─── 08. REVIEWS & FAQ (Right -> Left Cantilevered) ─── */}
      <ReviewMarquee />
      <FaqSection />

      {/* ─── 09. LIVE SCHEDULE & BOOKING CALENDAR ─── */}
      <ScheduleCalendarSection />

      {/* ─── 10. CALL TO ACTION CLOSURE (Terrace E: Right-Cantilevered + 3D Monolith) ─── */}
      <ShipClosureSection onOpenContact={() => setIsContactOpen(true)} />

      {/* ─── 08. STUDIO FOOTER (Monochrome Topographic Specimen + Strike Zone) ─── */}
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

      {/* ─── 11b. UPCOMING PRODUCTS WAITLIST MODAL ─── */}
      <ApiPendingModal
        isOpen={pendingProduct !== null}
        onClose={() => setPendingProduct(null)}
        featureName={pendingProduct ?? ""}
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
