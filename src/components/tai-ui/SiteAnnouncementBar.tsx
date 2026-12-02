"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Megaphone, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { PublicStudioPayload } from "@/lib/studio-store";

export function SiteAnnouncementBar() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [studio, setStudio] = useState<PublicStudioPayload | null>(null);
  const [dismissed, setDismissed] = useState(false);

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

  return (
    <div
      data-testid="site-announcement-bar"
      className="relative z-40 mt-20 sm:mt-24 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14"
    >
      <div className="rounded-xl bg-[#090d14]/90 border border-[#38bdf8]/35 px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-mono">
        <Link href={ann.href || "/#calendar"} className="flex items-center gap-2.5 text-neutral-200 hover:text-white transition-colors min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#2985b8]/20 text-[#7dd3fc] font-bold uppercase shrink-0">
            <Megaphone className="w-3 h-3" />
            {badge}
          </span>
          <span className="truncate">{text}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0" />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="p-1 rounded hover:bg-white/[0.08] text-neutral-400 hover:text-white cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
