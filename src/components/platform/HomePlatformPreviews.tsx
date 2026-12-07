"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Cpu } from "@/components/tai-ui/icons";
import { motion, useReducedMotion } from "motion/react";
import { TAI_SPRING } from "@/lib/motion";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock, StaggerContainer, StaggerCard } from "@/components/tai-ui/MotionPrimitives";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import {
  PonytailCanvasFrame,
  PonytailTextLine,
} from "@/components/tai-ui/PonytailPlaceholder";
import { COURSE_CATALOG } from "@/data/courses";
import { useLanguage } from "@/context/LanguageContext";

const HOME_COURSE_TRACKS = COURSE_CATALOG.slice(0, 3);

export function HomeCoursesPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section
      id="courses-preview"
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:ml-auto lg:w-[84%] p-6 sm:p-10 lg:p-12 space-y-10">
          <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#ededed]">
                {isVi ? "Làm chủ kỹ năng đúng trọng tâm." : "Master the right systems to stay ahead."}
              </h2>
            </div>

            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101318] hover:bg-[#171c24] border border-white/[0.12] hover:border-[#38bdf8]/45 font-mono text-xs font-semibold text-[#ededed] transition-[border-color,background-color] self-start sm:self-auto"
            >
              <span>{isVi ? "Xem toàn bộ Courses" : "Browse all courses"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </RevealBlock>

        <SpotlightGroup>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOME_COURSE_TRACKS.map((track) => {
              const copyTrack = isVi ? track.vi : track.en;
              return (
                <StaggerCard key={track.code}>
                  <div
                    data-spotlight-card=""
                    data-home-course={track.slug}
                    className="tai-spotlight-card tai-micro-bevel h-full rounded-xl bg-[#101216] border border-white/[0.08] p-6 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-neutral-400 tai-tabular">{track.code}</span>
                        <span className="px-2 py-0.5 rounded border bg-[#2985b8]/15 border-[#2985b8]/35 text-[#7dd3fc]">
                          {track.level} · {isVi ? "SẮP TRIỂN KHAI" : "COMING SOON"}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white tracking-tight">{copyTrack.title}</h3>
                        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{copyTrack.desc}</p>
                      </div>
                      <div className="space-y-1.5 pt-2">
                        <PonytailTextLine pattern=":: / + : = - . [SYLLABUS MODULES]" />
                        <PonytailTextLine pattern="+ : . - / = : . [HANDS-ON LABS]" />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                      <span className="font-mono text-[11px] text-neutral-400">
                        {isVi ? "BẢN STUDIO" : "STUDIO EDITION"}
                      </span>
                      <button
                        type="button"
                        data-coming-soon={copyTrack.title}
                        data-coming-soon-slug={track.slug}
                        onClick={() => setModalOpen(true)}
                        className="px-3.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-white cursor-pointer transition-colors active:scale-95"
                      >
                        {copyTrack.cta}
                      </button>
                    </div>
                  </div>
                </StaggerCard>
              );
            })}
          </StaggerContainer>
        </SpotlightGroup>
        </div>
      </div>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName={isVi ? "Lộ trình Courses & Video Stream" : "Courses Curriculum & Video Stream"}
        endpointPath="/v1/courses"
      />
    </section>
  );
}

export function HomeVaultPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion();
  const [tab, setTab] = useState<"templates" | "skills">("templates");
  const [modalOpen, setModalOpen] = useState(false);
  const pillTransition = prefersReduced ? { duration: 0 } : TAI_SPRING.pill;

  return (
    <section
      id="vault-preview"
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:mr-auto lg:w-[84%] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Copy */}
          <RevealBlock className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">
              {isVi ? "THINKAI MỘC BẢN · /MOC-BAN" : "THINKAI WOODBLOCK · /MOC-BAN"}
            </span>

            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#ededed] leading-tight">
              {isVi
                ? "Skills cho AI Agent. Templates để ship nhanh."
                : "Skills behind real systems. Templates to ship faster."}
            </h2>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              {isVi
                ? "Kho tài nguyên miễn phí (xem giấy phép từng mục): Next.js templates, shader backgrounds, Master Prompt chuẩn ThinkAI v2 và gói SKILL.md."
                : "Free resources with clear per-item licenses: production Next.js UI modules, WebGL backgrounds, ThinkAI v2 Master Prompts, and portable SKILL.md bundles."}
            </p>

            {/* Spring-Animated Tab Switcher */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#030305] border border-white/[0.1]">
              <button
                type="button"
                data-testid="home-vault-tab-templates"
                onClick={() => setTab("templates")}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  tab === "templates" ? "text-black" : "text-neutral-400 hover:text-white"
                }`}
              >
                {tab === "templates" && (
                  <motion.span
                    layoutId="home-vault-tab"
                    transition={pillTransition}
                    className="absolute inset-0 rounded-lg bg-white"
                  />
                )}
                <Layers className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{isVi ? "Mẫu & Nền UI" : "Design Templates"}</span>
              </button>
              <button
                type="button"
                data-testid="home-vault-tab-skills"
                onClick={() => setTab("skills")}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  tab === "skills" ? "text-black" : "text-neutral-400 hover:text-white"
                }`}
              >
                {tab === "skills" && (
                  <motion.span
                    layoutId="home-vault-tab"
                    transition={pillTransition}
                    className="absolute inset-0 rounded-lg bg-white"
                  />
                )}
                <Cpu className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{isVi ? "Skill cho AI Agent" : "AI Agent Skills"}</span>
              </button>
            </div>

            <div>
              <Link
                href="/moc-ban"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#7dd3fc] hover:text-white transition-colors"
              >
                <span>{isVi ? "Mở trang Mộc Bản đầy đủ" : "Open full Woodblock library"}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealBlock>

          {/* Right 2x2 Vault Preview Grid */}
          <SpotlightGroup className="lg:col-span-7">
            <StaggerContainer key={tab} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => {
                const liveSpecimenSlugs = [
                  { slug: "thinkai-orbital-radar", title: "ORBITAL-RADAR (MIT)", license: "FREE · MIT", statusVi: "ĐÃ MỞ MIỄN PHÍ", statusEn: "LIVE · FREE MIT" },
                  { slug: "thinkai-topographic-contours", title: "TOPO-CONTOURS (MIT)", license: "FREE · MIT", statusVi: "ĐÃ MỞ MIỄN PHÍ", statusEn: "LIVE · FREE MIT" },
                  { slug: "thinkai-bento-telemetry", title: "BENTO-TELEMETRY (MIT)", license: "FREE · MIT", statusVi: "ĐÃ MỞ MIỄN PHÍ", statusEn: "LIVE · FREE MIT" },
                ] as const;
                const liveSkillSlugs = [
                  { slug: "thinkai-research", title: "RESEARCH-COPILOT (SKILL)", license: "CC BY-NC 4.0", statusVi: "MIỄN PHÍ · CC BY-NC", statusEn: "FREE · CC BY-NC" },
                  { slug: "thinkai-orbital-satellite-beam", title: "SATELLITE-BEAM (SKILL)", license: "FREE · MIT", statusVi: "ĐÃ MỞ MIỄN PHÍ", statusEn: "LIVE · FREE MIT" },
                  { slug: "thinkai-alpine-3d-peaks", title: "3D-ALPINE-PEAKS (SKILL)", license: "FREE · MIT", statusVi: "ĐÃ MỞ MIỄN PHÍ", statusEn: "LIVE · FREE MIT" },
                  { slug: "thinkai-homelab-3d-rack", title: "HOMELAB-3D-RACK (SKILL)", license: "FREE · MIT", statusVi: "ĐÃ MỞ MIỄN PHÍ", statusEn: "LIVE · FREE MIT" },
                ] as const;
                const liveItem = tab === "templates" ? liveSpecimenSlugs[i] : liveSkillSlugs[i];
                return (
                  <StaggerCard key={`${tab}-${i}`}>
                    <div
                      data-spotlight-card=""
                      data-home-vault-item={liveItem?.slug ?? "upcoming"}
                      className="tai-spotlight-card tai-micro-bevel h-full rounded-xl bg-[#101216] border border-white/[0.08] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <PonytailCanvasFrame
                          code={tab === "templates" ? `TPL-0${i + 1}` : `SKL-0${i + 1}`}
                          label={liveItem ? liveItem.title : tab === "templates" ? "NEXT.JS SPECIMEN" : "SKILL.MD BUNDLE"}
                          heightClass="h-28"
                        />
                        <div className="flex items-center justify-between">
                          <PonytailTextLine
                            pattern={liveItem ? `:: + / ${liveItem.title}` : tab === "templates" ? ":: + / UI-KIT-0" + (i + 1) : ":: + / AGENT-SPEC-0" + (i + 1)}
                          />
                          <span className="font-mono text-[11px] text-[#7dd3fc] uppercase shrink-0 ml-2">
                            {liveItem ? liveItem.license : tab === "templates" ? "NEXT.JS" : "SKILL.MD"}
                          </span>
                        </div>
                        <PonytailTextLine
                          pattern={
                            liveItem
                              ? "+ . : LIVE PREVIEW"
                            : isVi
                              ? "+ . : = - . [SẮP PHÁT HÀNH]"
                              : "+ . : = - . [AWAITING RELEASE]"
                          }
                        />
                      </div>

                      <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                        <span className="font-mono text-[11px] text-neutral-400">
                          {liveItem
                            ? isVi ? liveItem.statusVi : liveItem.statusEn
                            : isVi ? "SẮP TRIỂN KHAI" : "COMING SOON"}
                        </span>
                        {liveItem ? (
                          <Link
                            href={`/moc-ban/preview/${liveItem.slug}`}
                            className="px-3 py-1.5 rounded-lg bg-[#ededed] hover:bg-white border border-white/20 font-mono text-[11px] font-bold text-[#05070a] transition-colors"
                          >
                            {isVi ? "Xem Demo" : "Live Demo"}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            data-coming-soon={tab === "templates" ? "Template bundle" : "Agent skill"}
                            data-coming-soon-slug={tab === "templates" ? "template-bundle" : "agent-skill"}
                            onClick={() => setModalOpen(true)}
                            className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-200 cursor-pointer transition-colors active:scale-95"
                          >
                            {tab === "templates"
                              ? isVi ? "Tải Template" : "Download"
                              : isVi ? "Cài Skill" : "Install Skill"}
                          </button>
                        )}
                      </div>
                    </div>
                  </StaggerCard>
                );
              })}
            </StaggerContainer>
          </SpotlightGroup>
        </div>
      </div>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName={tab === "templates" ? (isVi ? "Mẫu Mộc Bản ThinkAI" : "ThinkAI Woodblock Templates") : "ThinkAI AI Agent Skills"}
        endpointPath={tab === "templates" ? "/v1/vault?kind=template" : "/v1/vault?kind=skill"}
      />
    </section>
  );
}
