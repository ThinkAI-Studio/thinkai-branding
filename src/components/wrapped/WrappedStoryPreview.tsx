"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Compass, Monitor, Pause, Play, Smartphone } from "@/components/tai-ui/icons";
import { WRAPPED_DEMO_DATA } from "@/data/wrapped-prompts";
import { useLanguage } from "@/context/LanguageContext";

type StoryTheme = "cobalt" | "minimal" | "obsidian" | "emerald";
type DeviceMode = "desktop" | "mobile";

const HOURLY_SAMPLE = [
  2, 1, 0, 0, 1, 2, 4, 8, 12, 18, 22, 19,
  14, 21, 25, 29, 27, 24, 30, 38, 46, 41, 28, 14,
] as const;

const THEME_TOKENS: Record<
  StoryTheme,
  {
    label: string;
    ink: string;
    bezelBg: string;
    chinBg: string;
    outerCard: string;
    boldBg: string;
    lightBg: string;
    accentHex: string;
    boldCardBg: string;
    mutedLight: string;
  }
> = {
  cobalt: {
    label: "Cobalt",
    ink: "#06122B",
    bezelBg: "#FFFFFF",
    chinBg: "#E2ECFF",
    outerCard: "bg-white text-[#06122B]",
    boldBg: "bg-gradient-to-br from-[#0052FF] to-[#0038CC] text-white",
    lightBg: "bg-gradient-to-b from-[#FFFFFF] to-[#F4F8FF] text-[#06122B]",
    accentHex: "#0052FF",
    boldCardBg: "bg-[#003ECC]",
    mutedLight: "text-[#42567A]",
  },
  minimal: {
    label: "Paper",
    ink: "#09090B",
    bezelBg: "#FFFFFF",
    chinBg: "#E4E4E7",
    outerCard: "bg-white text-[#09090B]",
    boldBg: "bg-zinc-950 text-white",
    lightBg: "bg-white text-zinc-950",
    accentHex: "#0052FF",
    boldCardBg: "bg-zinc-900",
    mutedLight: "text-zinc-600",
  },
  obsidian: {
    label: "Obsidian",
    ink: "#38BDF8",
    bezelBg: "#090D16",
    chinBg: "#0F172A",
    outerCard: "bg-[#090D16] text-[#F8FAFC]",
    boldBg: "bg-gradient-to-br from-[#071329] to-[#020612] text-[#F8FAFC]",
    lightBg: "bg-[#0D1320] text-[#F8FAFC]",
    accentHex: "#38BDF8",
    boldCardBg: "bg-[#0E2244]",
    mutedLight: "text-slate-400",
  },
  emerald: {
    label: "Emerald",
    ink: "#022C22",
    bezelBg: "#FFFFFF",
    chinBg: "#D1FAE5",
    outerCard: "bg-white text-[#022C22]",
    boldBg: "bg-gradient-to-br from-[#059669] to-[#047857] text-white",
    lightBg: "bg-gradient-to-b from-white to-emerald-50 text-[#022C22]",
    accentHex: "#059669",
    boldCardBg: "bg-[#047857]",
    mutedLight: "text-emerald-800",
  },
};

const BARCODE_BARS = [
  [0, 3], [5, 2], [9, 5], [16, 1.5], [20, 4], [26, 2], [31, 1.5], [35, 3],
  [40, 2], [44, 5], [51, 2], [55, 3], [60, 1.5], [64, 4], [71, 2], [75, 5],
  [83, 2], [88, 3], [94, 1.5], [98, 4], [105, 2], [110, 3],
] as const;

function CountUpNumber({
  target,
  decimals = 0,
  prefix = "",
  suffix = "",
  slideKey,
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  slideKey: number;
}) {
  const prefersReduced = useReducedMotion() === true;
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (prefersReduced) {
      queueMicrotask(() => setVal(target));
      return;
    }
    let rafId = 0;
    const t0 = performance.now();
    const duration = 850;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setVal(target * ease);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, slideKey, prefersReduced]);

  const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString();
  return (
    <>
      {prefix}
      {formatted}
      {suffix}
    </>
  );
}

function RusticLanyardBadge({
  testId,
  serial,
  brandTitle,
  subtitle,
  companyLine,
  roleTag,
  trackLine,
  admitLabel,
  footerLine,
  serialCode,
  strapLabel,
  compact,
  delayMs,
}: {
  testId: string;
  serial: string;
  brandTitle: string;
  subtitle: string;
  companyLine: string;
  roleTag: string;
  trackLine: string;
  admitLabel: string;
  footerLine: string;
  serialCode: string;
  strapLabel: string;
  compact: boolean;
  delayMs: number;
}) {
  const prefersReduced = useReducedMotion() === true;
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 28 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    setTilt({
      rx: (py - 0.5) * -18,
      ry: (px - 0.5) * 18,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const reset = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 28 });

  return (
    <div
      data-testid={testId}
      className="flex flex-col items-center origin-top"
      style={
        prefersReduced
          ? undefined
          : { animation: `tai-lanyard-drop 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) ${delayMs}ms both` }
      }
    >
      {/* Cotton V-straps & Brass Clamp */}
      <div className={`relative flex justify-center ${compact ? "w-14 h-5" : "w-20 h-8"}`} aria-hidden="true">
        <div
          className={`absolute -top-1 flex items-center justify-center overflow-hidden border-x border-[#1C1917]/70 ${
            compact ? "left-2 w-2.5 h-6 -rotate-[20deg]" : "left-3 w-4 h-9 -rotate-[20deg]"
          }`}
          style={{ backgroundImage: "repeating-linear-gradient(90deg, #6B7250 0 2px, #818a60 2px 4px)" }}
        >
          <span className="font-mono text-[4px] font-bold tracking-wider text-[#F4EDE4] whitespace-nowrap rotate-90">
            THINKAI · 2026
          </span>
        </div>
        <div
          className={`absolute -top-1 flex items-center justify-center overflow-hidden border-x border-[#1C1917]/70 ${
            compact ? "right-2 w-2.5 h-6 rotate-[20deg]" : "right-3 w-4 h-9 rotate-[20deg]"
          }`}
          style={{ backgroundImage: "repeating-linear-gradient(90deg, #6B7250 0 2px, #818a60 2px 4px)" }}
        >
          <span className="font-mono text-[4px] font-bold tracking-wider text-[#F4EDE4] whitespace-nowrap rotate-90">
            {strapLabel}
          </span>
        </div>
        <div
          className={`absolute -bottom-0.5 z-10 rounded-[2px] border-2 border-[#1C1917] ${compact ? "w-7 h-2" : "w-9 h-3"}`}
          style={{ background: "linear-gradient(180deg, #E3C48B 0%, #B08A4A 55%, #8A6A34 100%)" }}
        />
      </div>

      {/* Kraft Paper ID Card */}
      <div
        onPointerMove={onMove}
        onPointerLeave={reset}
        className={`relative w-full cursor-pointer flex flex-col justify-between transition-transform duration-150 ease-out ${
          compact ? "rounded-lg p-2.5 gap-1.5" : "rounded-xl p-4 gap-2"
        }`}
        style={{
          background: "linear-gradient(178deg, #FBF6EE 0%, #F4EDE4 52%, #EADFCD 100%)",
          border: "2px solid #1C1917",
          boxShadow: "4px 4px 0 #1C1917, inset 0 1px 0 rgba(255,255,255,0.7)",
          color: "#1C1917",
          transform: `perspective(760px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none rounded-[inherit]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(28,25,23,0.14) 0.55px, transparent 0.65px)",
            backgroundSize: "3px 3px",
            opacity: 0.5,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none rounded-[inherit]"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.5), transparent 62%)`,
            mixBlendMode: "soft-light",
          }}
        />
        <div
          aria-hidden="true"
          className={`mx-auto shrink-0 rounded-full ${compact ? "w-8 h-1.5" : "w-12 h-2"}`}
          style={{ background: "#1C1917", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.35)" }}
        />
        <div
          aria-hidden="true"
          className={`absolute right-2 font-black leading-none pointer-events-none select-none ${
            compact ? "bottom-9 text-5xl" : "bottom-11 text-8xl"
          }`}
          style={{ color: "rgba(28,25,23,0.06)" }}
        >
          26
        </div>
        <div
          aria-hidden="true"
          className={`absolute rounded-full flex items-center justify-center font-black pointer-events-none ${
            compact ? "right-1.5 top-7 w-8 h-8 text-[6px]" : "right-2 top-12 w-12 h-12 text-[8px]"
          }`}
          style={{
            border: "1.5px solid rgba(180,85,58,0.5)",
            color: "rgba(180,85,58,0.5)",
            transform: "rotate(-14deg)",
          }}
        >
          2026
        </div>

        <div className={`relative z-10 flex items-center justify-between gap-1 font-mono font-bold tracking-wider ${compact ? "text-[8px]" : "text-[11px]"}`}>
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <span
              className="w-2 h-2 shrink-0"
              style={{ background: "#B4553A", border: "1.5px solid #1C1917" }}
            />
            <span className="truncate">{brandTitle}</span>
          </span>
          <span className="shrink-0 opacity-60">NO {serial}</span>
        </div>

        <div className={`relative z-10 font-mono tracking-[0.12em] opacity-70 ${compact ? "text-[6.5px] leading-tight" : "text-[8px]"}`}>
          {subtitle}
        </div>

        <div className={compact ? "h-1.5" : "h-4"} />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-x-2 gap-y-1 font-mono">
          <div className="min-w-0">
            <div className={`tracking-wider ${compact ? "text-[6.5px]" : "text-[9px]"}`}>
              COMPANY: {companyLine}
            </div>
            <div
              className={`mt-1 inline-block max-w-full font-bold uppercase ${
                compact ? "px-1.5 py-0.5 text-[6.5px]" : "px-2 py-0.5 text-[8px]"
              }`}
              style={{
                background: "#B4553A",
                color: "#F4EDE4",
                border: "1.5px solid #1C1917",
                boxShadow: "1.5px 1.5px 0 #1C1917",
              }}
            >
              {roleTag}
            </div>
          </div>
          <div className={`opacity-75 break-words ${compact ? "text-[6.5px] leading-tight" : "text-[8px]"}`}>
            TRACK: {trackLine}
          </div>
        </div>

        <div
          className="relative z-10 pt-2 mt-0.5 font-mono space-y-1"
          style={{ borderTop: "2px dashed rgba(28,25,23,0.4)" }}
        >
          <div className="flex items-center justify-between gap-1">
            <svg
              viewBox="0 0 116 26"
              aria-hidden="true"
              className={`shrink-0 ${compact ? "w-14 h-3.5" : "w-24 h-5"}`}
              style={{ color: "rgba(28,25,23,0.82)" }}
            >
              {BARCODE_BARS.map(([x, w], idx) => (
                <rect key={idx} x={x} y={0} width={w} height={26} fill="currentColor" rx={0.5} />
              ))}
            </svg>
            <span className={`tracking-widest opacity-70 ${compact ? "text-[6px]" : "text-[8px]"}`}>
              {admitLabel}
            </span>
          </div>
          <div className={`tracking-[0.14em] opacity-60 ${compact ? "text-[6px]" : "text-[8px]"}`}>
            {serialCode}
          </div>
          <div className={`tracking-[0.12em] text-center opacity-70 ${compact ? "text-[5.5px] leading-tight" : "text-[7px]"}`}>
            {footerLine}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WrappedStoryPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion() === true;

  const [theme, setTheme] = useState<StoryTheme>("cobalt");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [userName, setUserName] = useState("Minh");
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const confettiRef = useRef<HTMLCanvasElement>(null);

  // Sync initial device view to viewport size once on client mount
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      queueMicrotask(() => setDevice("mobile"));
    }
  }, []);

  const d = WRAPPED_DEMO_DATA;
  const maxHr = Math.max(...HOURLY_SAMPLE);
  const tok = THEME_TOKENS[theme];
  const isBoldSlide = slide === 0 || slide === 2 || slide === 4;
  const isMobile = device === "mobile";
  const cleanUser = (userName.trim() || "Minh").toUpperCase();

  useEffect(() => {
    if (!playing || prefersReduced) return;
    const timer = window.setTimeout(() => {
      setSlide((s) => (s + 1) % 6);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [slide, playing, prefersReduced]);

  useEffect(() => {
    const canvas = confettiRef.current;
    if (!canvas || slide !== 5 || prefersReduced) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const rect = canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect?.width ?? 760));
    const h = Math.max(300, Math.round(rect?.height ?? 400));
    canvas.width = w;
    canvas.height = h;

    const palette = ["#0052FF", "#70D6FF", "#FFB800", "#059669", "#FFFFFF"];
    const pieces = Array.from({ length: 72 }, (_, i) => ({
      x: w * 0.5 + (Math.random() - 0.5) * 160,
      y: h * 0.35 + (Math.random() - 0.5) * 50,
      vx: (Math.random() - 0.5) * 9,
      vy: -3.2 - Math.random() * 5.8,
      size: 6 + (i % 5),
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.24,
      col: palette[i % palette.length],
    }));

    let frame = 0;
    const tick = () => {
      if (frame > 130) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      ctx.clearRect(0, 0, w, h);
      for (const p of pieces) {
        p.vy += 0.22;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.globalAlpha = Math.max(0, 1 - frame / 130);
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }
      frame++;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [slide, prefersReduced, device]);

  const prev = () => setSlide((s) => (s + 5) % 6);
  const next = () => setSlide((s) => (s + 1) % 6);

  const gumCardStyle = {
    borderColor: tok.ink,
    boxShadow: `4px 4px 0 ${tok.ink}`,
  };

  return (
    <div
      data-testid="wrapped-story-preview"
      data-wrapped-theme={theme}
      data-wrapped-device={device}
      className="space-y-4"
    >
      <style>{`
        @keyframes tai-gum-bounce {
          0% { opacity: 0; transform: translate3d(0, 28px, 0) scale(0.86) rotate(-1.2deg); }
          68% { opacity: 1; transform: translate3d(0, -4px, 0) scale(1.03) rotate(0.3deg); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
        }
        @keyframes tai-lanyard-drop {
          0% { opacity: 0; transform: translate3d(0, -32px, 0) rotate(-4deg); }
          65% { opacity: 1; transform: translate3d(0, 4px, 0) rotate(1.8deg); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); }
        }
        @keyframes tai-wrapped-bar {
          0% { transform: scaleX(0); }
          80% { transform: scaleX(1.03); }
          100% { transform: scaleX(1); }
        }
        @keyframes tai-wrapped-eq {
          0% { transform: scaleY(0); }
          75% { transform: scaleY(1.08); }
          100% { transform: scaleY(1); }
        }
        @keyframes tai-wrapped-progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .tw-bounce {
          animation: tai-gum-bounce 0.72s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
      `}</style>

      {/* Top Toolbar: Device Mode + Style Switcher + User Name */}
      <div
        data-impeccable-ignore="hard-offset-shadow"
        className={`rounded-2xl border-2 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 ${tok.outerCard}`}
        style={{ borderColor: tok.ink, boxShadow: `5px 5px 0 ${tok.ink}` }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-black uppercase tracking-wider mr-1">
            <Compass className="w-3.5 h-3.5" style={{ color: tok.accentHex }} />
            <span>{isVi ? "TÂN THỔ MỘC STORY" : "NEO-RUSTIC STORY"}</span>
          </div>

          <button
            type="button"
            data-testid="wrapped-device-desktop"
            onClick={() => setDevice("desktop")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 font-mono text-[11px] font-extrabold cursor-pointer transition-transform active:translate-y-0.5"
            style={{
              borderColor: tok.ink,
              boxShadow: device === "desktop" ? `2px 2px 0 ${tok.ink}` : "none",
              backgroundColor: device === "desktop" ? tok.accentHex : tok.bezelBg,
              color:
                device === "desktop"
                  ? theme === "obsidian"
                    ? "#050811"
                    : "#FFFFFF"
                  : theme === "obsidian"
                    ? "#F8FAFC"
                    : "#06122B",
            }}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>{isVi ? "Màn hình" : "Desktop"}</span>
          </button>

          <button
            type="button"
            data-testid="wrapped-device-mobile"
            onClick={() => setDevice("mobile")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 font-mono text-[11px] font-extrabold cursor-pointer transition-transform active:translate-y-0.5"
            style={{
              borderColor: tok.ink,
              boxShadow: device === "mobile" ? `2px 2px 0 ${tok.ink}` : "none",
              backgroundColor: device === "mobile" ? tok.accentHex : tok.bezelBg,
              color:
                device === "mobile"
                  ? theme === "obsidian"
                    ? "#050811"
                    : "#FFFFFF"
                  : theme === "obsidian"
                    ? "#F8FAFC"
                    : "#06122B",
            }}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{isVi ? "Di động" : "Mobile"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(THEME_TOKENS) as StoryTheme[]).map((preset) => {
            const active = theme === preset;
            return (
              <button
                key={preset}
                type="button"
                data-testid={`wrapped-theme-${preset}`}
                onClick={() => setTheme(preset)}
                className="px-2.5 py-1 rounded-lg border-2 font-mono text-[11px] font-extrabold cursor-pointer"
                style={{
                  borderColor: tok.ink,
                  backgroundColor: active ? tok.accentHex : tok.bezelBg,
                  color: active
                    ? preset === "obsidian"
                      ? "#050811"
                      : "#FFFFFF"
                    : theme === "obsidian"
                      ? "#F8FAFC"
                      : "#06122B",
                }}
              >
                {THEME_TOKENS[preset].label}
              </button>
            );
          })}

          <label
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border-2 font-mono text-[11px] font-bold"
            style={{ borderColor: tok.ink }}
          >
            <span className="opacity-70">{isVi ? "TÊN:" : "NAME:"}</span>
            <input
              type="text"
              data-testid="wrapped-badge-username-input"
              aria-label={isVi ? "Tên trên thẻ nhân viên" : "Company founder badge name"}
              value={userName}
              maxLength={20}
              onChange={(e) => setUserName(e.target.value)}
              className="w-16 bg-transparent font-black focus:outline-none uppercase"
            />
          </label>

          <span
            data-testid="wrapped-slide-indicator"
            className="ml-1 font-mono text-[11px] font-black tai-tabular"
          >
            {slide + 1} / 6
          </span>
        </div>
      </div>

      {/* Dual Hardware Model Frame: Desktop Studio Monitor vs Mobile */}
      <div className="flex flex-col items-center">
        <div
          className={`transition-all duration-300 ${
            isMobile ? "w-full max-w-[392px]" : "w-full"
          }`}
        >
          <div
            data-impeccable-ignore="hard-offset-shadow"
            className={`overflow-hidden transition-all duration-300 ${
              isMobile ? "rounded-[44px] border-[4px] p-3" : "rounded-2xl border-[3px]"
            }`}
            style={{
              backgroundColor: tok.bezelBg,
              borderColor: tok.ink,
              boxShadow: `9px 9px 0 ${tok.ink}`,
            }}
          >
            {/* Desktop Top Bezel Camera Dot */}
            {!isMobile && (
              <div
                className="h-6 border-b-2 flex items-center justify-center"
                style={{ borderColor: tok.ink, backgroundColor: tok.chinBg }}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tok.ink }} />
              </div>
            )}

            {/* Mobile Dynamic Island & Status Bar */}
            {isMobile && (
              <div
                className="flex items-center justify-between px-3 pb-2.5 pt-0.5 font-mono text-[11px] font-black"
                style={{ color: theme === "obsidian" ? "#F8FAFC" : "#06122B" }}
              >
                <span>9:41</span>
                <div
                  className="w-24 h-6 rounded-full bg-[#06122B] border-2 flex items-center justify-end px-2"
                  style={{ borderColor: tok.ink }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                </div>
                <span>5G · 98%</span>
              </div>
            )}

            <div className={isMobile ? "space-y-2.5" : "p-4 space-y-3"}>
              {/* Segmented Progress Rail */}
              <div className="grid grid-cols-6 gap-1.5" role="tablist" aria-label={isVi ? "Các trang Sổ Công" : "Work Ledger preview slides"}>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const isDone = i < slide;
                  const isActive = i === slide;
                  return (
                    <button
                      key={i}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={isVi ? `Trang ${i + 1}` : `Slide ${i + 1}`}
                      onClick={() => setSlide(i)}
                      className="relative h-2 rounded-full overflow-hidden border-2 cursor-pointer"
                      style={{ borderColor: tok.ink, backgroundColor: tok.bezelBg }}
                    >
                      <span
                        key={`${i}-${slide}-${playing}`}
                        className="absolute inset-0 origin-left"
                        style={{
                          backgroundColor: tok.accentHex,
                          transform: isDone ? "scaleX(1)" : isActive && !playing ? "scaleX(1)" : "scaleX(0)",
                          animation:
                            isActive && playing && !prefersReduced
                              ? "tai-wrapped-progress 6.5s linear forwards"
                              : undefined,
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Screen Viewport Stage */}
              <div
                key={`stage-${slide}-${theme}-${device}`}
                className={`relative border-2 overflow-hidden flex flex-col justify-center ${
                  isMobile ? "min-h-[480px] rounded-[26px] p-4" : "min-h-[400px] rounded-xl p-6 sm:p-8"
                } ${isBoldSlide ? tok.boldBg : tok.lightBg}`}
                style={{ borderColor: tok.ink }}
              >
                {slide === 5 && (
                  <canvas
                    ref={confettiRef}
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full pointer-events-none z-20"
                  />
                )}

                {slide === 0 && (
                  <div className={`relative z-10 grid gap-5 items-center ${isMobile ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"}`}>
                    <div className={`${isMobile ? "" : "lg:col-span-6"} space-y-3 tw-bounce`}>
                      <span
                        data-impeccable-ignore="hard-offset-shadow"
                        className="inline-block px-2.5 py-1 rounded-md bg-white text-[#06122B] border-2 font-mono text-[11px] font-black uppercase tracking-wider"
                        style={gumCardStyle}
                      >
                        01 / {isVi ? "TỔNG KẾT NĂM 2026" : "2026 IN CODE"}
                      </span>
                      <h2 className={`font-black tracking-tight leading-[1.04] ${isMobile ? "text-2xl" : "text-3xl sm:text-4xl"}`}>
                        <CountUpNumber target={d.totalTurns} slideKey={slide} />{" "}
                        {isVi ? "lượt suy luận" : "turns"}{" "}
                        <span className="text-[#70D6FF]">
                          / <CountUpNumber target={d.totalSessions} slideKey={slide} /> sessions
                        </span>
                      </h2>
                      <p className="text-xs sm:text-sm text-white/85">
                        {isVi ? "Chạy 100% cục bộ trên 8 Agent CLI." : "Computed 100% locally across your coding CLIs."}
                      </p>
                    </div>

                    <div className={`${isMobile ? "" : "lg:col-span-6"} grid grid-cols-2 gap-3`}>
                      {[
                        { k: isVi ? "CHUỖI DÀI NHẤT" : "LONGEST STREAK", v: d.longestStreak, suffix: "d" },
                        { k: isVi ? "NGÀY ACTIVE" : "ACTIVE DAYS", v: d.activeDays, suffix: "" },
                        { k: isVi ? "COMMIT GIT" : "GIT COMMITS", v: d.gitCommits, suffix: "" },
                        { k: isVi ? "HIỆN TẠI" : "CURRENT", v: d.currentStreak, suffix: "d" },
                      ].map((s, idx) => (
                        <div
                          key={s.k}
                          data-impeccable-ignore="hard-offset-shadow"
                          className={`tw-bounce rounded-xl border-2 p-3 ${tok.boldCardBg}`}
                          style={{
                            ...gumCardStyle,
                            animationDelay: `${(idx + 1) * 65}ms`,
                          }}
                        >
                          <div className="font-mono text-[11px] font-bold text-white/80">{s.k}</div>
                          <div className="font-mono text-xl font-black tai-tabular mt-1">
                            <CountUpNumber target={s.v} suffix={s.suffix} slideKey={slide} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slide === 1 && (
                  <div className={`relative z-10 grid gap-5 items-center ${isMobile ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"}`}>
                    <div className={`${isMobile ? "" : "lg:col-span-5"} space-y-3 tw-bounce`}>
                      <span
                        data-impeccable-ignore="hard-offset-shadow"
                        className="inline-block px-2.5 py-1 rounded-md border-2 font-mono text-[11px] font-black text-white"
                        style={{ ...gumCardStyle, backgroundColor: tok.accentHex }}
                      >
                        02 / MULTI-AGENT MIX
                      </span>
                      <h2 className={`font-black tracking-tight ${isMobile ? "text-2xl" : "text-3xl"}`}>
                        Top Co-Pilot: <span className="underline decoration-4">CLAUDE / AGY</span>
                      </h2>
                    </div>

                    <div className={`${isMobile ? "" : "lg:col-span-7"} space-y-2.5`}>
                      {d.agentMix.map((a, idx) => (
                        <div
                          key={a.name}
                          className="tw-bounce rounded-xl border-2 p-3"
                          style={{ ...gumCardStyle, animationDelay: `${(idx + 1) * 70}ms` }}
                        >
                          <div className="flex items-center justify-between font-mono text-xs mb-1.5">
                            <span className="font-black">0{idx + 1} · {a.name}</span>
                            <span className={`font-bold tai-tabular ${tok.mutedLight}`}>{a.sharePct}%</span>
                          </div>
                          <div className="h-3 rounded-full border-2 overflow-hidden" style={{ borderColor: tok.ink }}>
                            <div
                              className="h-full origin-left"
                              style={{
                                width: `${a.sharePct}%`,
                                backgroundColor: tok.accentHex,
                                animation: prefersReduced
                                  ? undefined
                                  : `tai-wrapped-bar 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${idx * 80}ms both`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slide === 2 && (
                  <div className={`relative z-10 grid gap-5 items-center ${isMobile ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"}`}>
                    <div className={`${isMobile ? "" : "lg:col-span-7"} space-y-3 tw-bounce`}>
                      <span
                        data-impeccable-ignore="hard-offset-shadow"
                        className="inline-block px-2.5 py-1 rounded-md bg-white text-[#06122B] border-2 font-mono text-[11px] font-black"
                        style={gumCardStyle}
                      >
                        03 / PROMPT CACHE EFFICIENCY
                      </span>
                      <h2 className={`font-black tracking-tight ${isMobile ? "text-2xl" : "text-3xl sm:text-4xl"}`}>
                        {d.totalTokensLabel} tokens ·{" "}
                        <span className="text-[#70D6FF]">
                          <CountUpNumber target={d.cacheHitRatioPct} decimals={1} suffix="%" slideKey={slide} /> saved
                        </span>
                      </h2>
                      <div className="grid grid-cols-3 gap-2 font-mono">
                        {[
                          { k: "INPUT", v: d.inputTokensLabel },
                          { k: "CACHE", v: d.cacheReadLabel },
                          { k: "OUTPUT", v: d.outputTokensLabel },
                        ].map((m) => (
                          <div
                            key={m.k}
                            data-impeccable-ignore="hard-offset-shadow"
                            className={`rounded-xl border-2 p-2.5 ${tok.boldCardBg}`}
                            style={gumCardStyle}
                          >
                            <div className="text-[11px] text-white/80 font-bold">{m.k}</div>
                            <div className="text-sm sm:text-base font-black mt-0.5">{m.v}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      data-impeccable-ignore="hard-offset-shadow"
                      className={`${isMobile ? "" : "lg:col-span-5"} mx-auto rounded-2xl border-2 p-4 flex flex-col items-center justify-center ${tok.boldCardBg} tw-bounce`}
                      style={gumCardStyle}
                    >
                      <div className="font-mono text-[11px] font-black text-[#70D6FF]">EST. CACHE SAVINGS</div>
                      <div className="font-mono text-3xl sm:text-4xl font-black mt-1">
                        ~$<CountUpNumber target={d.estimatedCacheSavingsUsd} decimals={2} slideKey={slide} />
                      </div>
                    </div>
                  </div>
                )}

                {slide === 3 && (
                  <div className="relative z-10 space-y-4 tw-bounce">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span
                          className="inline-block px-2.5 py-1 rounded-md border-2 font-mono text-[11px] font-black text-white"
                          style={{ ...gumCardStyle, backgroundColor: tok.accentHex }}
                        >
                          04 / CODING RHYTHM
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
                          {d.chronotype} · {String(d.peakHour).padStart(2, "0")}:00
                        </h2>
                      </div>
                    </div>

                    <div
                      className="h-32 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1 items-end p-3 rounded-xl border-2"
                      style={gumCardStyle}
                    >
                      {HOURLY_SAMPLE.map((val, hr) => {
                        const isPeak = hr === d.peakHour;
                        return (
                          <div key={hr} className="h-full flex flex-col justify-end">
                            <div
                              className="w-full rounded-sm border origin-bottom"
                              style={{
                                height: `${Math.max(8, Math.round((val / maxHr) * 100))}%`,
                                borderColor: tok.ink,
                                backgroundColor: isPeak ? tok.accentHex : `${tok.accentHex}44`,
                                animation: prefersReduced
                                  ? undefined
                                  : `tai-wrapped-eq 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) ${hr * 20}ms both`,
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {slide === 4 && (
                  <div className={`relative z-10 grid gap-5 items-center ${isMobile ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"}`}>
                    <div className={`${isMobile ? "" : "lg:col-span-5"} space-y-2 tw-bounce`}>
                      <span
                        className="inline-block px-2.5 py-1 rounded-md bg-white text-[#06122B] border-2 font-mono text-[11px] font-black"
                        style={gumCardStyle}
                      >
                        05 / TOOL-CALL DNA
                      </span>
                      <h2 className={`font-black tracking-tight ${isMobile ? "text-2xl" : "text-3xl"}`}>
                        {isVi ? "Top công cụ tự vận hành" : "Top local tool invocations"}
                      </h2>
                    </div>

                    <div className={`${isMobile ? "grid-cols-1" : "lg:col-span-7 sm:grid-cols-2"} grid gap-2.5 font-mono text-xs`}>
                      {d.topTools.map((tool, i) => (
                        <div
                          key={tool.name}
                          className="tw-bounce rounded-xl bg-white text-[#06122B] border-2 px-3.5 py-2.5 flex items-center justify-between"
                          style={{ ...gumCardStyle, animationDelay: `${(i + 1) * 70}ms` }}
                        >
                          <span className="font-black">0{i + 1} · {tool.name}</span>
                          <span className="text-[#0052FF] font-black tai-tabular">
                            <CountUpNumber target={tool.count} slideKey={slide} />
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slide === 5 && (
                  <div className="relative z-10 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 tw-bounce">
                      <span
                        className="inline-block px-2.5 py-1 rounded-md border-2 font-mono text-[11px] font-black text-white"
                        style={{ ...gumCardStyle, backgroundColor: tok.accentHex }}
                      >
                        06 / 2026 BEST EMPLOYEES · {d.archetype.toUpperCase()}
                      </span>
                    </div>

                    {/* Kraft Paper Lanyard Badges Workbench */}
                    <div
                      className={`rounded-2xl border-2 grid justify-center ${
                        isMobile ? "grid-cols-2 gap-2 px-2 py-2.5" : "grid-cols-2 gap-6 px-6 py-4 max-w-xl mx-auto"
                      }`}
                      style={{
                        borderColor: "#1C1917",
                        backgroundColor: "#E9DFCF",
                        boxShadow: "3px 3px 0 #1C1917",
                        backgroundImage:
                          "radial-gradient(rgba(28,25,23,0.16) 0.6px, transparent 0.7px)",
                        backgroundSize: "14px 14px",
                      }}
                    >
                      <RusticLanyardBadge
                        testId="wrapped-badge-ai"
                        serial="00001"
                        brandTitle="CLAUDE"
                        subtitle={isVi ? "NHÂN VIÊN TỐT NHẤT · 2026" : "BEST EMPLOYEE · 2026"}
                        companyLine={cleanUser}
                        roleTag="BEST AI EMPLOYEE"
                        trackLine="92.3% CACHE · 18.4K TURNS"
                        admitLabel="ADMIT ONE"
                        footerLine="24/7 SHIPPING · ZERO PTO"
                        serialCode="4 127 0806 22619"
                        strapLabel={isVi ? "SỔ CÔNG · 2026" : "LEDGER · 2026"}
                        compact={isMobile}
                        delayMs={80}
                      />

                      <RusticLanyardBadge
                        testId="wrapped-badge-user"
                        serial="00002"
                        brandTitle={cleanUser}
                        subtitle="FOUNDER & LEAD · 2026"
                        companyLine={cleanUser}
                        roleTag={d.archetype.toUpperCase()}
                        trackLine="24D STREAK · 8 CLIS"
                        admitLabel="BOSS PASS"
                        footerLine="LOCAL TELEMETRY · 100% PRIVATE"
                        serialCode="8 826 2026 00148"
                        strapLabel={isVi ? "SỔ CÔNG · 2026" : "LEDGER · 2026"}
                        compact={isMobile}
                        delayMs={180}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Frame Bottom Navigation */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="wrapped-slide-prev"
                    onClick={prev}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 font-mono text-[11px] font-extrabold cursor-pointer transition-transform active:translate-y-0.5"
                    style={{
                      borderColor: tok.ink,
                      boxShadow: `2px 2px 0 ${tok.ink}`,
                      backgroundColor: tok.bezelBg,
                      color: theme === "obsidian" ? "#F8FAFC" : "#06122B",
                    }}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>{isVi ? "Trước" : "Prev"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? (isVi ? "Dừng tự động chuyển" : "Pause autoplay") : (isVi ? "Bật tự động chuyển" : "Play autoplay")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 font-mono text-[11px] font-extrabold cursor-pointer transition-transform active:translate-y-0.5"
                    style={{
                      borderColor: tok.ink,
                      boxShadow: `2px 2px 0 ${tok.ink}`,
                      backgroundColor: tok.bezelBg,
                      color: theme === "obsidian" ? "#F8FAFC" : "#06122B",
                    }}
                  >
                    {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{playing ? (isVi ? "Dừng" : "Pause") : isVi ? "Chạy" : "Play"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="wrapped-slide-next"
                  onClick={next}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border-2 font-mono text-[11px] font-black cursor-pointer transition-transform active:translate-y-0.5"
                  style={{
                    borderColor: tok.ink,
                    boxShadow: `2px 2px 0 ${tok.ink}`,
                    backgroundColor: tok.accentHex,
                    color: theme === "obsidian" ? "#050811" : "#FFFFFF",
                  }}
                >
                  <span>{isVi ? "Tiếp" : "Next Slide"}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* iPhone Home Bar */}
            {isMobile && (
              <div className="w-28 h-1 rounded-full mx-auto mt-3 mb-0.5 opacity-70" style={{ backgroundColor: tok.ink }} />
            )}

            {/* Desktop Monitor Chin */}
            {!isMobile && (
              <div
                className="border-t-2 px-5 py-2 flex items-center justify-between font-mono text-[11px] font-black tracking-widest"
                style={{
                  borderColor: tok.ink,
                  backgroundColor: tok.chinBg,
                  color: theme === "obsidian" ? "#F8FAFC" : "#06122B",
                }}
              >
                <span>{isVi ? "SỔ CÔNG · MÀN HÌNH STUDIO" : "WORK LEDGER · STUDIO DISPLAY"}</span>
                <span>{isVi ? "TÂN THỔ MỘC · ẤN BẢN THỦ CÔNG" : "NEO-RUSTIC · HANDMADE EDITION"}</span>
              </div>
            )}
          </div>

          {/* Desktop Monitor Stand Neck & Pedestal */}
          {!isMobile && (
            <div className="flex flex-col items-center" aria-hidden="true">
              <div
                className="w-20 h-7 border-x-[3px]"
                style={{ borderColor: tok.ink, backgroundColor: tok.chinBg }}
              />
              <div
                data-impeccable-ignore="hard-offset-shadow"
                className="w-56 h-3.5 rounded-md border-[3px]"
                style={{
                  borderColor: tok.ink,
                  backgroundColor: tok.bezelBg,
                  boxShadow: `5px 5px 0 ${tok.ink}`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
