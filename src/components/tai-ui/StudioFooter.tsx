"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Github, Linkedin, Mail, Twitter } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { profile, copy } from "@/data/portfolio";
import { ThreeHalftoneCanvas } from "@/components/tai-ui/ThreeHalftoneCanvas";
import { OceanStirZone } from "@/components/tai-ui/OceanStirZone";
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
 * 4-Layer DesignCode-inspired FooterEngravedTerrain architecture:
 * Layer 1: Deep Obsidian #030304 base + 1px architectural hairline
 * Layer 2: 4-column Platform Sitemap (above rising ocean band)
 * Layer 3: Lazy-loaded ThreeHalftoneCanvas ("footer-band") with top-down obsidian fade mask
 * Layer 4: Embedded OceanStirZone ("Hold to stir currents") + subtle matte micro-grain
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
    <footer className="relative z-20 w-full bg-[#030304] text-[#eceae4] border-t border-white/[0.08] overflow-hidden select-none tai-container-lines">
      {/* Upper Content Grid (z-20 above rising WebGL ocean band) */}
      <div className="relative z-20 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 sm:pt-20 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Brand Column (Span 4) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 p-1.5 flex items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.12] tai-micro-bevel">
                <Image
                  src="/images/thinkai_studio_logo.png"
                  alt="ThinkAI Studio"
                  fill
                  sizes="32px"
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
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#2985b8] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#2985b8] transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Email"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#2985b8] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://x.com/bnhminh1010"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#2985b8] transition-colors"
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
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] text-neutral-300 hover:text-white hover:border-[#2985b8] transition-colors cursor-pointer"
                    >
                      <IconComponent className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="font-mono text-[11px] text-neutral-500 pt-2">
              © {new Date().getFullYear()} ThinkAI Studio · Ho Chi Minh City, Vietnam
            </p>
          </div>

          {/* 4-Column Platform Sitemap (Span 8) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {/* Col 1: Platform */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-300">
                Platform
              </h3>
              <ul className="space-y-2 text-xs font-mono text-neutral-400">
                <li>
                  <Link href="/courses" className="hover:text-white transition-colors">
                    Courses
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/affiliates" className="hover:text-white transition-colors">
                    Affiliates
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-white transition-colors">
                    Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 2: Vault */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-300">
                Vault
              </h3>
              <ul className="space-y-2 text-xs font-mono text-neutral-400">
                <li>
                  <Link href="/vault?tab=templates" className="hover:text-white transition-colors">
                    Design Templates
                  </Link>
                </li>
                <li>
                  <Link href="/vault?tab=skills" className="hover:text-white transition-colors">
                    AI Agent Skills
                  </Link>
                </li>
                <li>
                  <Link href="/products/thinkai-ui" className="hover:text-white transition-colors">
                    ThinkAI UI ↗
                  </Link>
                </li>
                <li>
                  <Link href="/products/homelab" className="hover:text-white transition-colors">
                    HostDeck ↗
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Community */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-300">
                Community
              </h3>
              <ul className="space-y-2 text-xs font-mono text-neutral-400">
                <li>
                  <Link href="/community" className="hover:text-white transition-colors">
                    Community Hub
                  </Link>
                </li>
                <li>
                  <Link href="/customers" className="hover:text-white transition-colors">
                    Customers
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    Studio Dossier
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAbout}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Quick Bio ↳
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
                  <Link href="/products/wind" className="hover:text-white transition-colors">
                    Wind Folio ↗
                  </Link>
                </li>
                <li>
                  <Link href="/products/thinkai" className="hover:text-white transition-colors">
                    ThinkAI Learning ↗
                  </Link>
                </li>
                <li>
                  <a
                    href="/NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    DevOps CV (PDF) ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Rising Venice Ocean WebGL Band (DesignCode FooterEngravedTerrain Style) */}
      <div className="relative w-full h-[280px] sm:h-[340px] flex flex-col justify-end overflow-hidden cursor-crosshair">
        <div className="pointer-events-none relative z-30 flex justify-center pb-2">
          <span className="px-3 py-1 rounded-full bg-[#030305]/70 border border-white/[0.08] backdrop-blur-md font-mono text-[10px] uppercase tracking-[0.16em] text-[#7dd3fc]/90">
            {isVi ? "DI CHUỘT HOẶC BẤM ĐỂ TẠO SÓNG BIỂN" : "MOVE OR CLICK OCEAN · HOLD TO STIR"}
          </span>
        </div>
        {/* Top-down obsidian mask so ocean caustics emerge smoothly from #030304 */}
        <div
          className="absolute inset-0 z-10"
          style={{
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 32%, #000 100%)",
            maskImage: "linear-gradient(180deg, transparent 0%, #000 32%, #000 100%)",
          }}
        >
          <ThreeHalftoneCanvas mode="footer-band" />
        </div>

        {/* Interactive Stir Bar Floating Over Ocean */}
        <div className="relative z-30">
          <OceanStirZone />
        </div>
      </div>
    </footer>
  );
}
