"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Download, Moon, Sun } from "@/components/tai-ui/icons";
import { profile, copy } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { RevealBlock, StaggerContainer, StaggerCard } from "@/components/tai-ui/MotionPrimitives";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { PonytailFlipText } from "@/components/tai-ui/PixelMotion";
import { PonytailTextLine } from "@/components/tai-ui/PonytailPlaceholder";
import { AlpineMountainBanner } from "@/components/tai-ui/AlpineMountainBanner";

export default function AboutPage() {
  const { language, toggleLanguage } = useLanguage();
  const t = copy[language].aboutDrawer;
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const sync = () => {
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    };
    sync();
    window.addEventListener("thinkai:theme-changed", sync);
    return () => window.removeEventListener("thinkai:theme-changed", sync);
  }, []);

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("thinkai:theme-sweep-start", {
        detail: {
          targetTheme: theme === "light" ? "dark" : "light",
          logoX: rect.left + rect.width / 2,
          logoY: rect.top + rect.height / 2,
        },
      })
    );
  };

  return (
    <div className="tai-studio-root min-h-screen bg-[#010103] text-white selection:bg-white selection:text-black">
      {/* ─── STICKY HEADER ─── */}
      <header className="sticky top-0 z-50 bg-[#030305]/92 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-mono font-bold text-neutral-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <PonytailFlipText text={language === "vi" ? "Trang chủ" : "Studio Home"} />
            </Link>
            <span className="text-white/20">/</span>
            <span className="font-mono text-xs font-bold text-white">
              {language === "vi" ? "Giới thiệu" : "About"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleThemeToggle}
              aria-label={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              className="h-8 w-8 inline-flex items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="px-2.5 py-1 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-mono font-bold text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              {language === "en" ? "VI" : "EN"}
            </button>

            <a
              href="/NguyenBinhMinh-DevOpsEngineer-2026.pdf"
              target="_blank"
              rel="noreferrer"
              download="NguyenBinhMinh-DevOpsEngineer-2026.pdf"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-black font-mono text-xs font-bold tracking-wider hover:bg-neutral-200 transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                <PonytailFlipText text={language === "vi" ? "Tải CV (PDF)" : "Download CV"} />
              </span>
              <span className="sm:hidden">CV</span>
            </a>
          </div>
        </div>
      </header>

      {/* ─── MAIN CONTENT ─── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-20 space-y-12 sm:space-y-16">
        <div className="relative h-[150px] sm:h-[180px] rounded-xl overflow-hidden border border-white/[0.08] bg-[#06080d]">
          <AlpineMountainBanner className="absolute inset-0 z-0" />
          <div
            data-about-mountain-scrim="true"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#06080d]/80 via-transparent to-transparent"
          />
          <div className="relative z-10 h-full px-5 py-4 flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
            <span>THINKAI STUDIO · SYSTEMS & INFRASTRUCTURE</span>
            <span className="hidden sm:inline text-[#38bdf8]">ALPINE HORIZON</span>
          </div>
        </div>

        <SpotlightGroup className="space-y-12 sm:space-y-16">
          {/* Founder Hero Card */}
          <RevealBlock>
            <section
              data-spotlight-card=""
              className="tai-spotlight-card tai-micro-bevel p-6 sm:p-10 rounded-xl bg-[#101318] border border-white/[0.08] shadow-2xl flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-10"
            >
              <div className="relative z-[1] w-28 h-28 sm:w-36 sm:h-36 rounded-xl overflow-hidden border-2 border-white/10 shadow-lg bg-[#18181c] shrink-0 group">
                <Image
                  src="/images/binhminh-sketch.jpg"
                  alt="Nguyen Binh Minh - AI Engineer at VERON"
                  fill
                  sizes="(max-width: 640px) 112px, 144px"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  priority
                />
              </div>

              <div className="relative z-[1] space-y-3 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-2.5 py-0.5 rounded-xl bg-white/10 text-white font-mono text-[11px] font-bold tracking-wider">
                    AI ENGINEER · VERON · THINKAI STUDIO
                  </span>
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 tai-led-glow" />
                    VERON GROUP · NOV 2026
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                  {t.founderName}
                </h1>

                <p className="text-xs sm:text-sm font-mono text-[#7dd3fc] font-bold">
                  {t.founderRole}
                </p>

                <p className="text-xs font-mono text-neutral-400 flex items-center gap-1.5 pt-0.5">
                  <span>{t.founderStatus}</span>
                </p>

                <PonytailTextLine pattern="$ > { DOSSIER · VERON · AI ENGINEER } | ~ #" className="pt-1" />
              </div>
            </section>
          </RevealBlock>

          {/* Experience Card — Veron Group */}
          <RevealBlock delay={0.05}>
            <section
              data-spotlight-card=""
              className="tai-spotlight-card tai-micro-bevel p-6 sm:p-8 rounded-xl bg-[#101318] border border-white/[0.08] space-y-3"
            >
              <div className="relative z-[1] flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="inline-flex items-center gap-2 uppercase tracking-widest text-[#7dd3fc] font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#4ade80]" />
                  <span>{t.experienceLabel} · {t.experienceRole}</span>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.1] text-neutral-300 font-bold">
                  {t.experiencePeriod}
                </span>
              </div>
              <h2 className="relative z-[1] text-lg sm:text-xl font-bold text-white tracking-tight">
                {t.experienceOrg}
              </h2>
              <p className="relative z-[1] text-sm sm:text-base text-neutral-300 leading-relaxed max-w-4xl">
                {t.experienceSummary}
              </p>
            </section>
          </RevealBlock>

          {/* Editorial Bio Paragraphs */}
          <RevealBlock delay={0.08}>
            <section className="space-y-6 max-w-4xl text-lg sm:text-2xl text-neutral-200 font-light leading-relaxed">
              {t.bioParagraphs.map((para, idx) => (
                <p key={idx} className="tracking-tight">
                  {para}
                </p>
              ))}
            </section>
          </RevealBlock>

          {/* 4 Core Pillars Grid */}
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 pt-2">
            {/* 1. Flagship Products */}
            <StaggerCard>
              <div
                data-spotlight-card=""
                className="tai-spotlight-card tai-micro-bevel h-full p-6 sm:p-8 rounded-xl bg-[#101318] border border-white/[0.08] space-y-4"
              >
                <div className="relative z-[1] flex items-center gap-2.5 text-xs font-mono font-bold tracking-widest text-neutral-400 border-b border-white/[0.06] pb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>{t.productsLabel}</span>
                </div>
                <ul className="relative z-[1] space-y-3 font-mono text-sm text-neutral-200">
                  {t.productsList.map((prod, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#A3A3A3] shrink-0">↳</span>
                      <span className="leading-snug">{prod}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2">
                    <span className="text-[#A3A3A3] shrink-0">↳</span>
                    <span className="leading-snug">Wind — Thi Quán Đường Đại (huuthinh.thinkai.id.vn)</span>
                  </li>
                </ul>
              </div>
            </StaggerCard>

            {/* 2. Core Stack */}
            <StaggerCard>
              <div
                data-spotlight-card=""
                className="tai-spotlight-card tai-micro-bevel h-full p-6 sm:p-8 rounded-xl bg-[#101318] border border-white/[0.08] space-y-4"
              >
                <div className="relative z-[1] flex items-center gap-2.5 text-xs font-mono font-bold tracking-widest text-neutral-400 border-b border-white/[0.06] pb-3">
                  <span className="w-2 h-2 rounded-full bg-neutral-300" />
                  <span>{t.stackLabel}</span>
                </div>
                <div className="relative z-[1] flex flex-wrap gap-2 pt-1 font-mono text-xs">
                  {t.stackList.map((stk, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-200"
                    >
                      {stk}
                    </span>
                  ))}
                </div>
              </div>
            </StaggerCard>

            {/* 3. Education & Recognition */}
            <StaggerCard>
              <div
                data-spotlight-card=""
                className="tai-spotlight-card tai-micro-bevel h-full p-6 sm:p-8 rounded-xl bg-[#101318] border border-white/[0.08] space-y-4"
              >
                <div className="relative z-[1] flex items-center gap-2.5 text-xs font-mono font-bold tracking-widest text-neutral-400 border-b border-white/[0.06] pb-3">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>{t.educationLabel}</span>
                </div>
                <div className="relative z-[1] space-y-4 font-mono text-xs">
                  <div>
                    <div className="text-sm font-bold text-white">{t.degree}</div>
                    <div className="text-neutral-400 text-xs mt-0.5">{t.schoolMeta}</div>
                  </div>
                  <div className="pt-2 border-t border-white/[0.04]">
                    <div className="text-sm font-bold text-emerald-400">{t.awardTitle}</div>
                    <div className="text-neutral-400 text-xs mt-0.5">{t.awardMeta}</div>
                  </div>
                </div>
              </div>
            </StaggerCard>

            {/* 4. Core Principles */}
            <StaggerCard>
              <div
                data-spotlight-card=""
                className="tai-spotlight-card tai-micro-bevel h-full p-6 sm:p-8 rounded-xl bg-[#101318] border border-white/[0.08] space-y-4"
              >
                <div className="relative z-[1] flex items-center gap-2.5 text-xs font-mono font-bold tracking-widest text-neutral-400 border-b border-white/[0.06] pb-3">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  <span>{t.principlesLabel}</span>
                </div>
                <ul className="relative z-[1] space-y-2.5 font-mono text-xs text-neutral-300">
                  {t.principlesList.map((prin, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-400 shrink-0">●</span>
                      <span className="leading-snug">{prin}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </StaggerCard>
          </StaggerContainer>

          {/* ─── CONTACT & DIRECT LINKS ─── */}
          <RevealBlock delay={0.1}>
            <section
              data-spotlight-card=""
              className="tai-spotlight-card tai-micro-bevel p-6 sm:p-10 rounded-xl bg-[#101318] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
            >
              <div className="relative z-[1]">
                <div className="text-xs font-mono tracking-widest text-neutral-400 font-bold">
                  {language === "vi" ? "LIÊN HỆ TRỰC TIẾP" : "DIRECT CONTACT"}
                </div>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-lg sm:text-2xl font-mono font-extrabold text-white hover:text-[#7dd3fc] transition-colors mt-1 block"
                >
                  {profile.email}
                </a>
              </div>

              <div className="relative z-[1] flex flex-wrap items-center gap-3">
                <a
                  href="/NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                  target="_blank"
                  rel="noreferrer"
                  download="NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                  className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 font-mono text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <PonytailFlipText text="CV (PDF)" />
                </a>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 font-mono text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <PonytailFlipText text="GitHub" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 font-mono text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <PonytailFlipText text="LinkedIn" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </section>
          </RevealBlock>
        </SpotlightGroup>
      </main>
    </div>
  );
}
