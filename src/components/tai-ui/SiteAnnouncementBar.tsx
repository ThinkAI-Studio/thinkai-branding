"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Radio, X } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";
import { getWrappedRunOncePrompt } from "@/data/wrapped-prompts";
import type { PublicStudioPayload } from "@/lib/studio-store";

export function SiteAnnouncementBar() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [studio, setStudio] = useState<PublicStudioPayload | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/studio", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<PublicStudioPayload>) : null))
      .then((data) => {
        if (!cancelled && data) setStudio(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (dismissed || !studio?.announcement.enabled) {
    return null;
  }

  const ann = studio.announcement;
  const badge = isVi ? ann.badgeVi : ann.badgeEn;
  const text = isVi ? ann.textVi : ann.textEn;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(getWrappedRunOncePrompt(language));
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div
      data-testid="site-announcement-bar"
      className="relative z-30 pt-20 sm:pt-24 -mb-14 sm:-mb-16 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14"
    >
      <div className="tai-surface-card tai-micro-bevel rounded-xl bg-[#090d14]/95 border border-[#38bdf8]/35 px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 text-xs font-mono">
        <Link
          href={ann.href || "/so-cong"}
          className="flex items-center gap-2.5 text-neutral-200 hover:text-white transition-colors min-w-0 flex-1"
        >
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#2985b8]/20 text-[#7dd3fc] font-bold uppercase shrink-0">
            <Radio className="w-3 h-3" />
            {badge}
          </span>
          <span className="truncate">{text}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0" />
        </Link>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="banner-copy-wrapped-prompt"
            onClick={() => void handleCopyPrompt()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] text-[11px] font-bold cursor-pointer transition-colors"
          >
            {copiedPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>
              {copiedPrompt
                ? isVi ? "Đã chép!" : "Copied!"
                : isVi ? "Sao chép prompt" : "Copy Prompt"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            className="p-1 rounded hover:bg-white/[0.08] text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
