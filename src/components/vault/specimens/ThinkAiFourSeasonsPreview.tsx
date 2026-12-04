"use client";

import React, { useState } from "react";
import { useReducedMotion } from "motion/react";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

type SeasonKey = "spring" | "summer" | "autumn" | "winter";

const SEASON_THEMES: Record<
  SeasonKey,
  {
    labelVi: string;
    labelEn: string;
    accent: string;
    vignette: string;
    ambient: string;
  }
> = {
  spring: {
    labelVi: "Xuân",
    labelEn: "Spring",
    accent: "#E11D48",
    vignette:
      "radial-gradient(ellipse 115% 90% at 50% 15%, transparent 34%, rgba(254, 205, 211, 0.56) 76%, rgba(244, 114, 182, 0.30) 100%)",
    ambient: "linear-gradient(180deg, rgba(255, 228, 230, 0.40) 0%, rgba(254, 242, 242, 0.14) 55%, transparent 100%)",
  },
  summer: {
    labelVi: "Hạ",
    labelEn: "Summer",
    accent: "#1E5E3A",
    vignette:
      "radial-gradient(ellipse 115% 95% at 85% 10%, transparent 32%, rgba(254, 240, 138, 0.54) 76%, rgba(245, 158, 11, 0.30) 100%)",
    ambient: "linear-gradient(135deg, rgba(254, 249, 195, 0.42) 0%, rgba(254, 243, 199, 0.18) 50%, transparent 82%)",
  },
  autumn: {
    labelVi: "Thu",
    labelEn: "Autumn",
    accent: "#D97706",
    vignette:
      "radial-gradient(ellipse 115% 95% at 20% 20%, transparent 32%, rgba(254, 215, 170, 0.54) 76%, rgba(234, 88, 12, 0.30) 100%)",
    ambient: "linear-gradient(180deg, rgba(255, 237, 213, 0.42) 0%, rgba(254, 215, 170, 0.20) 50%, transparent 85%)",
  },
  winter: {
    labelVi: "Đông",
    labelEn: "Winter",
    accent: "#0284C7",
    vignette:
      "radial-gradient(ellipse 115% 95% at 50% 10%, transparent 32%, rgba(186, 230, 253, 0.56) 76%, rgba(56, 189, 248, 0.28) 100%)",
    ambient: "linear-gradient(180deg, rgba(224, 242, 254, 0.44) 0%, rgba(186, 230, 253, 0.22) 52%, transparent 90%)",
  },
};

export function ThinkAiFourSeasonsPreview({
  animate = true,
  onToggleAnimate,
}: {
  animate?: boolean;
  onToggleAnimate?: () => void;
}) {
  const prefersReduced = useReducedMotion() === true;
  const shouldAnimate = animate && !prefersReduced;
  const [season, setSeason] = useState<SeasonKey>("autumn");
  const cur = SEASON_THEMES[season];

  return (
    <DemoWebsiteShell
      slug="thinkai-four-seasons-atmosphere"
      hasShader
      animate={animate}
      onToggleAnimate={onToggleAnimate}
      background={
        <div className="relative w-full h-full bg-[#FAF8F5]">
          <style>{`
            @keyframes tai-season-drift {
              0% { transform: translate3d(-12px, -8px, 0) rotate(0deg); opacity: 0.72; }
              50% { transform: translate3d(14px, 12px, 0) rotate(12deg); opacity: 0.95; }
              100% { transform: translate3d(-12px, -8px, 0) rotate(0deg); opacity: 0.72; }
            }
          `}</style>
          <div className="absolute inset-0 transition-all duration-500" style={{ background: cur.ambient }} />
          <div className="absolute inset-0 transition-all duration-500" style={{ background: cur.vignette }} />

          {season === "summer" && (
            <div
              className="absolute -top-[18%] -right-[10%] w-[95%] h-[95%] opacity-65 blur-[28px]"
              style={{
                background:
                  "conic-gradient(from 198deg at 88% 10%, transparent 0deg, rgba(254,240,138,0.45) 14deg, transparent 26deg, rgba(251,191,36,0.34) 44deg, transparent 62deg, rgba(254,243,199,0.28) 82deg, transparent 104deg)",
              }}
            />
          )}

          {season === "autumn" && (
            <svg className="absolute inset-0 w-full h-full opacity-80" viewBox="0 0 1200 600" fill="none" preserveAspectRatio="none">
              <path d="M -80,140 C 260,210 620,70 1050,190 C 1150,215 1240,200 1300,210" stroke="rgba(217, 119, 6, 0.28)" strokeWidth="2.2" strokeDasharray="200 160" />
              <path d="M -40,360 C 310,290 740,440 1260,330" stroke="rgba(234, 88, 12, 0.22)" strokeWidth="1.8" strokeDasharray="160 180" />
            </svg>
          )}

          {season === "winter" && (
            <>
              <div className="absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(ellipse_95%_85%_at_50%_100%,rgba(186,230,253,0.55)_0%,transparent_100%)]" />
              <svg viewBox="0 0 60 600" fill="none" className="absolute inset-y-0 left-0 w-12 h-full opacity-55">
                <path d="M 0,40 Q 22,120 12,210 T 24,380 T 12,560" stroke="#0284C7" strokeWidth="0.7" />
              </svg>
              <svg viewBox="0 0 60 600" fill="none" className="absolute inset-y-0 right-0 w-12 h-full opacity-55">
                <path d="M 60,60 Q 38,140 48,230 T 36,410 T 48,570" stroke="#0284C7" strokeWidth="0.7" />
              </svg>
            </>
          )}

          <div className="absolute inset-0 overflow-hidden">
            {[
              { left: "10%", top: "24%", delay: "0s" },
              { left: "82%", top: "22%", delay: "1.4s" },
              { left: "76%", top: "68%", delay: "2.6s" },
              { left: "16%", top: "74%", delay: "3.3s" },
            ].map((item, idx) => (
              <svg
                key={idx}
                width="26"
                height="26"
                viewBox="0 0 24 24"
                className="absolute"
                style={{
                  left: item.left,
                  top: item.top,
                  animation: shouldAnimate ? `tai-season-drift 7.5s ease-in-out ${item.delay} infinite` : "none",
                }}
              >
                {season === "spring" && <path d="M12 3C15 7 18 11 12 20C6 11 9 7 12 3Z" fill="#FB7185" opacity="0.65" />}
                {season === "summer" && <circle cx="12" cy="12" r="4.5" fill="#F59E0B" opacity="0.55" />}
                {season === "autumn" && <path d="M12 2L14.5 9H21L16 13.5L18 20L12 16L6 20L8 13.5L3 9H9.5L12 2Z" fill="#D97706" opacity="0.68" />}
                {season === "winter" && <circle cx="12" cy="12" r="4" fill="#38BDF8" opacity="0.6" />}
              </svg>
            ))}
          </div>
        </div>
      }
      interactiveControls={
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white/90 border border-black/10 font-mono text-[11px]">
          {(Object.keys(SEASON_THEMES) as SeasonKey[]).map((key) => {
            const s = SEASON_THEMES[key];
            const active = key === season;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSeason(key)}
                className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors ${
                  active ? "text-white" : "text-[#4A4A4A] hover:text-[#1A1A1A]"
                }`}
                style={active ? { backgroundColor: s.accent } : undefined}
              >
                {s.labelVi} · {s.labelEn}
              </button>
            );
          })}
        </div>
      }
    />
  );
}
