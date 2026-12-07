"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Github, Linkedin, Mail, Twitter } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";
import { profile, copy } from "@/data/portfolio";
import { OceanStirZone } from "@/components/tai-ui/OceanStirZone";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import {
  OpenAiIcon,
  GeminiIcon,
  ClaudeIcon,
  PerplexityIcon,
  ManusIcon,
} from "./AiBrandIcons";

interface StudioFooterProps {
  onOpenAbout?: () => void;
  onOpenContact?: () => void;
}

/**
 * Unified Ground-Zero Footer Stage:
 * Single continuous <footer> over the burning mountain terrain & orbital strike canvas,
 * using a top-down dark-sky atmospheric scrim so the 4-column sitemap floats legibly
 * above the mountain ridge fire without hard container splits.
 */
export function StudioFooter({ onOpenAbout, onOpenContact }: StudioFooterProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const t = copy[language];

  const aiPlatforms = [
    { name: "ChatGPT", icon: OpenAiIcon, url: "https://chatgpt.com" },
    { name: "Claude", icon: ClaudeIcon, url: "https://claude.ai" },
    { name: "Gemini", icon: GeminiIcon, url: "https://gemini.google.com" },
    { name: "Perplexity", icon: PerplexityIcon, url: "https://perplexity.ai" },
    { name: "Manus", icon: ManusIcon, url: "https://manus.im" },
  ];

  return (
    <footer className="relative z-20 w-full bg-transparent text-[#eceae4] border-t border-white/[0.08] overflow-hidden select-none tai-container-lines cursor-crosshair">
      {/* Unified open-sky sitemap directly above the 3D DesignCode alpine massif (zero seam) */}
      <div className="relative z-20 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 sm:pt-20 pb-4">
        <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Brand Column (Span 4) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 p-1.5 flex items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.12] tai-micro-bevel">
                <Image
                  src="/images/thinkai_studio_logo.png"
                  alt="ThinkAI Studio"
                  fill
                  sizes="32px"
                  data-tai-logo="true"
                  className="object-contain"
                />
              </div>
              <span className="font-mono font-bold text-base tracking-tight text-white uppercase">
                ThinkAI Studio
              </span>
            </div>

            <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
              {isVi
                ? "Hệ sinh thái kỹ thuật, UI primitives và công cụ AI được thiết kế với độ chính xác hạ tầng."
                : "Engineering platforms, UI primitives, and AI tooling built with infrastructure-grade precision."}
            </p>

            {/* Social & Ask-AI Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#38bdf8]/60 hover:bg-white/[0.08] hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-[transform,border-color,background-color,color] duration-200"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#38bdf8]/60 hover:bg-white/[0.08] hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-[transform,border-color,background-color,color] duration-200"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Email"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#38bdf8]/60 hover:bg-white/[0.08] hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-[transform,border-color,background-color,color] duration-200"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://x.com/bnhminh1010"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#38bdf8]/60 hover:bg-white/[0.08] hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-[transform,border-color,background-color,color] duration-200"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              </div>

              <span className="w-px h-4 bg-white/[0.12] mx-1 hidden sm:block" />

              <div className="flex items-center gap-1.5">
                {aiPlatforms.map((platform) => {
                  const IconComponent = platform.icon;
                  return (
                    <button
                      key={platform.name}
                      type="button"
                      onClick={() => {
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          void navigator.clipboard.writeText(t.footer.askAiPrompt);
                        }
                        window.open(platform.url, "_blank", "noopener,noreferrer");
                      }}
                      aria-label={`Ask ${platform.name} about ThinkAI`}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#38bdf8]/60 hover:bg-white/[0.08] hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-[transform,border-color,background-color,color] duration-200 cursor-pointer"
                    >
                      <IconComponent className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="font-mono text-[11px] text-neutral-400 pt-2">
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span> ThinkAI Studio · Ho Chi Minh City, Vietnam
            </p>
          </div>

          {/* 4-Column Platform Sitemap (Span 8) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {/* Col 1: Platform */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-300">
                {isVi ? "Nền tảng" : "Platform"}
              </h3>
              <ul className="space-y-2 text-xs font-mono text-neutral-400">
                <li>
                  <Link href="/so-cong" className="hover:text-white transition-colors">
                    {isVi ? "Sổ Công 2026" : "2026 Work Ledger"}
                  </Link>
                </li>
                <li>
                  <Link href="/courses" className="hover:text-white transition-colors">
                    {isVi ? "Khóa học" : "Courses"}
                  </Link>
                </li>
                <li>
                  <Link href="/moc-ban" className="hover:text-white transition-colors">
                    {isVi ? "Mã nguồn mở MIT" : "MIT Open-Source"}
                  </Link>
                </li>
                <li>
                  <Link href="/affiliates" className="hover:text-white transition-colors">
                    {isVi ? "Cộng tác viên" : "Affiliates"}
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-white transition-colors">
                    {isVi ? "Tài khoản" : "Account"}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 2: Woodblock */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-300">
                {isVi ? "Mộc Bản" : "Woodblock"}
              </h3>
              <ul className="space-y-2 text-xs font-mono text-neutral-400">
                <li>
                  <Link href="/moc-ban?tab=templates" className="hover:text-white transition-colors">
                    {isVi ? "Mẫu thiết kế" : "Design Templates"}
                  </Link>
                </li>
                <li>
                  <Link href="/moc-ban?tab=skills" className="hover:text-white transition-colors">
                    {isVi ? "Skill cho AI Agent" : "AI Agent Skills"}
                  </Link>
                </li>
                <li>
                  <Link href="/products/thinkai-ui" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                    <span>ThinkAI UI</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </Link>
                </li>
                <li>
                  <Link href="/products/homelab" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                    <span>HostDeck</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Community */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-300">
                {isVi ? "Cộng đồng" : "Community"}
              </h3>
              <ul className="space-y-2 text-xs font-mono text-neutral-400">
                <li>
                  <Link href="/community" className="hover:text-white transition-colors">
                    {isVi ? "Trung tâm cộng đồng" : "Community Hub"}
                  </Link>
                </li>
                <li>
                  <Link href="/customers" className="hover:text-white transition-colors">
                    {isVi ? "Khách hàng" : "Customers"}
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    {isVi ? "Hồ sơ studio" : "Studio Dossier"}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAbout}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {isVi ? "Tiểu sử nhanh ↳" : "Quick Bio ↳"}
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 4: Studio & Engineering */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-300">
                Studio
              </h3>
              <ul className="space-y-2 text-xs font-mono text-neutral-400">
                <li>
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {isVi ? "Bắt đầu dự án ↳" : "Start a Project ↳"}
                  </button>
                </li>
                <li>
                  <Link href="/products/wind" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                    <span>Wind Folio</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </Link>
                </li>
                <li>
                  <Link href="/products/thinkai" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                    <span>ThinkAI Learning</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </Link>
                </li>
                <li>
                  <a
                    href="/NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <span>DevOps CV (PDF)</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </RevealBlock>
      </div>

      <div className="relative z-30">
        <OceanStirZone />
      </div>
    </footer>
  );
}
