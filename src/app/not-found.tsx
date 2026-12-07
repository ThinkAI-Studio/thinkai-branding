"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, RotateCcw } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";

const emptySubscribe = () => () => {};

export default function NotFound() {
  const { language } = useLanguage();
  const isVi = language === "vi";

  const isOvercharge = useSyncExternalStore(
    emptySubscribe,
    () => {
      try {
        return (
          window.location.pathname.includes("orbital-overcharge-404") ||
          sessionStorage.getItem("thinkai_overcharge_404") === "1"
        );
      } catch {
        return false;
      }
    },
    () => false
  );

  useEffect(() => {
    try {
      if (!window.location.pathname.includes("orbital-overcharge-404")) {
        sessionStorage.removeItem("thinkai_overcharge_404");
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <main className="tai-studio-root min-h-screen bg-[#010103] text-[#ededed] flex flex-col items-center justify-center p-6 selection:bg-white selection:text-black">
      <div
        className={`tai-surface-card w-full max-w-lg p-8 sm:p-10 rounded-xl bg-[#090b10] border shadow-[0_28px_80px_rgba(0,0,0,0.96)] flex flex-col items-center text-center space-y-6 ${
          isOvercharge ? "border-[#f97316]/45" : "border-white/[0.08]"
        }`}
      >
        {/* Wordmark */}
        <div className="flex items-center gap-3">
          <div className="relative w-7 h-7 p-1 flex items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.12] shrink-0">
            <Image
              src="/images/thinkai_studio_logo.png"
              alt="ThinkAI Studio"
              fill
              sizes="28px"
              data-tai-logo="true"
              className="object-contain"
            />
          </div>
          <span className="font-mono font-extrabold text-lg sm:text-xl tracking-tight text-white uppercase">
            THINKAI STUDIO
          </span>
        </div>

        {isOvercharge && (
          <div className="px-3 py-1 rounded-lg bg-[#f97316]/15 border border-[#f97316]/45 font-mono text-[11px] uppercase tracking-[0.18em] text-[#fdba74]">
            {isVi ? "QUÁ TẢI TIA LASER 100% · SECTOR VAPORIZED" : "BEAM OVERCHARGE 100% · SECTOR VAPORIZED"}
          </div>
        )}

        <div className="space-y-3">
          <div className="text-5xl sm:text-6xl font-mono font-black text-white tracking-tighter">
            404
          </div>
          <div aria-hidden="true" className="font-mono text-[11px] tracking-[0.2em] text-neutral-600">
            $── &#123; &gt; | ~ # | &lt; &#125; ──$
          </div>
          <p className="text-xs sm:text-sm font-mono text-neutral-400 leading-relaxed max-w-md">
            {isOvercharge
              ? isVi
                ? "Bạn đã ép công suất vệ tinh CALIPSO-01 vượt 100% khiến phân khu địa hình này bị thiêu rụi hoàn toàn."
                : "You pushed CALIPSO-01 beyond 100% thermal tolerance, vaporizing the target terrain sector."
              : isVi
                ? "Trang bạn yêu cầu không tồn tại hoặc đã được di chuyển."
                : "The requested page could not be found or has been moved."}
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-mono text-xs font-bold hover:bg-neutral-200 transition-colors cursor-pointer"
        >
          {isOvercharge ? <RotateCcw className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
          <span>
            {isOvercharge
              ? isVi
                ? "Khôi phục hệ thống"
                : "Restore System"
              : isVi
                ? "Về trang chủ"
                : "Return to Home"}
          </span>
        </Link>
      </div>
    </main>
  );
}
