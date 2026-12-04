"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Code2 } from "lucide-react";
import { PlatformPageShell } from "@/components/platform/PlatformSkeleton";
import { useLanguage } from "@/context/LanguageContext";

const MIT_PRINCIPLES = [
  {
    en: "No paywalls, no credit card gates, no subscription lock-in.",
    vi: "Không paywall, không thu phí định kỳ, không khoá tính năng.",
  },
  {
    en: "All Woodblock UI specimens, shaders, and Master Prompts are published under the MIT License.",
    vi: "Toàn bộ UI specimens, WebGL shaders và Master Prompts trong Mộc Bản phát hành theo giấy phép MIT.",
  },
  {
    en: "Runtime-verified UI components, zero third-party asset bloat, and Dark/Light Paper contrast checks stay transparent on every module.",
    vi: "Mọi module đều công khai thông số kiểm chứng runtime, không phụ thuộc asset bên thứ ba và đạt chuẩn tương phản Dark/Light Paper.",
  },
] as const;

export default function FreeOpenSourcePage() {
  const { language } = useLanguage();
  const isVi = language === "vi";

  return (
    <PlatformPageShell
      eyebrow="MIT Open-Source"
      statusBadge={isVi ? "100% MIỄN PHÍ · MÃ NGUỒN MỞ (MIT)" : "100% FREE · OPEN-SOURCE (MIT)"}
      title={isVi ? "Miễn phí & Mã nguồn mở hoàn toàn" : "100% Free & Open-Source under MIT"}
      subtitle={
        isVi
          ? "ThinkAI Studio không còn cung cấp các gói trả phí. Toàn bộ kho UI, WebGL shaders, Master Prompt 6 tầng và tài liệu hệ thống đều mở miễn phí cho cộng đồng."
          : "ThinkAI Studio has removed paid membership tiers. All UI components, WebGL shaders, 6-layer Master Prompts, and systems playbooks are open and free to copy, fork, and ship."
      }
    >
      <div className="tai-surface-card tai-micro-bevel rounded-2xl bg-[#090b10] border border-white/[0.1] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#7dd3fc]">
            <Code2 className="w-4 h-4" />
            <span>{isVi ? "CAM KẾT GIẤY PHÉP MIT" : "MIT LICENSE COMMITMENT"}</span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 font-mono text-[11px] font-bold text-emerald-300">
            SPDX: MIT · $0 FOREVER
          </span>
        </div>

        <ul className="space-y-3">
          {MIT_PRINCIPLES.map((item) => (
            <li key={item.en} className="flex items-start gap-2.5 text-sm text-neutral-300">
              <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5" />
              <span>{isVi ? item.vi : item.en}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/moc-ban"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold transition-colors"
          >
            <span>{isVi ? "Mở ThinkAI Mộc Bản (MIT)" : "Explore Free Woodblock (MIT)"}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] font-mono text-xs font-semibold text-white transition-colors"
          >
            <span>{isVi ? "Xem Systems Handbook" : "Browse Courses"}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
          <a
            href="https://github.com/ThinkAI-Studio"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.1] font-mono text-xs text-neutral-300 hover:text-white transition-colors"
          >
            <span>GitHub · ThinkAI-Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </PlatformPageShell>
  );
}
