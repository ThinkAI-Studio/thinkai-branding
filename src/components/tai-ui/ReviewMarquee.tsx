"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/tai-ui/icons";
import { reviews } from "@/data/reviews";
import { useLanguage } from "@/context/LanguageContext";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import { cn } from "@/lib/utils";

const LOOPS = 2;

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function ReviewCard({
  review,
  language,
  indexLabel,
}: {
  review: (typeof reviews)[number];
  language: "en" | "vi";
  indexLabel: string;
}) {
  const authorName = review.author[language];
  return (
    <figure
      data-spotlight-card=""
      className="tai-spotlight-card tai-micro-bevel w-[85vw] max-w-[420px] shrink-0 sm:w-[410px] rounded-xl border border-white/[0.08] bg-[#090b10]/90 backdrop-blur-md p-6 flex flex-col justify-between gap-5 transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-[#2985b8]/15 border border-[#38bdf8]/30 flex items-center justify-center font-mono text-[11px] font-bold text-[#e8f6ff] shrink-0 transition-transform duration-200 group-hover:scale-105">
            {getInitials(authorName)}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-400 truncate">
            {review.role[language]}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] font-mono text-[11px] text-[#7dd3fc] shrink-0">
          {review.product}
        </span>
      </div>

      <blockquote className="text-sm sm:text-[15px] leading-[1.65] text-neutral-100 font-light">
        “{review.quote[language]}”
      </blockquote>

      <figcaption className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-white">{authorName}</span>
        <span className="font-mono text-[11px] text-neutral-400 tai-tabular">
          {indexLabel}
        </span>
      </figcaption>
    </figure>
  );
}

export function ReviewMarquee() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [isPaused, setIsPaused] = useState(false);
  const duplicated = Array.from({ length: LOOPS }, () => reviews).flat();

  return (
    <section
      aria-label={isVi ? "Đánh giá" : "Reviews"}
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] overflow-hidden tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:ml-auto lg:w-[84%] p-6 sm:p-10 lg:p-12 space-y-8">
          <RevealBlock>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.03em]">
                  {isVi ? "Phản hồi từ kỹ sư & người dùng thực tế" : "Trusted by engineers shipping real systems"}
                </h2>
              </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/customers"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] font-mono text-xs text-neutral-200 hover:text-white transition-colors"
            >
              <span>{isVi ? "Tất cả phản hồi" : "All stories"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setIsPaused((v) => !v)}
              aria-pressed={isPaused}
              aria-label={isPaused ? (isVi ? "Tiếp tục chuyển động" : "Resume motion") : (isVi ? "Dừng chuyển động" : "Pause motion")}
              className="min-h-[40px] min-w-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 text-xs font-mono font-semibold text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              {isPaused ? (
                <span aria-hidden="true" className="text-[11px]">▶</span>
              ) : (
                <span aria-hidden="true" className="flex gap-0.5">
                  <span className="block w-1 h-3 bg-current rounded-sm" />
                  <span className="block w-1 h-3 bg-current rounded-sm" />
                </span>
              )}
              <span>{isPaused ? (isVi ? "Tiếp tục" : "Resume") : (isVi ? "Dừng" : "Pause")}</span>
            </button>
          </div>
        </div>
      </RevealBlock>

      {/* Fixed-height band for CLS 0 */}
      <SpotlightGroup className="relative h-[285px] sm:h-[295px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-14 sm:w-28 z-10 bg-gradient-to-r from-[#030305]/95 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-14 sm:w-28 z-10 bg-gradient-to-l from-[#030305]/95 to-transparent"
        />

        {/* Marquee track (motion) */}
        <div
          className="absolute inset-0 flex items-stretch gap-4 px-6 sm:px-10 lg:px-14 overflow-hidden"
          aria-hidden={false}
        >
          <div
            className={cn(
              "flex gap-4 will-change-transform items-stretch",
              "review-marquee-track",
              isPaused && "review-marquee-paused"
            )}
          >
            {duplicated.map((review, idx) => (
              <ReviewCard
                key={`${review.id}-${idx}`}
                review={review}
                language={language}
                indexLabel={`0${(idx % reviews.length) + 1} / 0${reviews.length}`}
              />
            ))}
          </div>
        </div>

        {/* Static vertical stack (reduced-motion) */}
        <div className="review-marquee-static absolute inset-0 overflow-y-auto px-6 sm:px-10 lg:px-14 hidden">
          <div className="flex flex-col gap-4 pb-2">
            {reviews.map((review, idx) => (
              <ReviewCard
                key={review.id}
                review={review}
                language={language}
                indexLabel={`0${idx + 1} / 0${reviews.length}`}
              />
            ))}
          </div>
        </div>
      </SpotlightGroup>
        </div>
      </div>

      <style>{`
        .review-marquee-track {
          animation: review-marquee 58s linear infinite;
        }
        .review-marquee-paused {
          animation-play-state: paused !important;
        }
        .review-marquee-track:hover,
        .review-marquee-track:focus-within {
          animation-play-state: paused;
        }
        @keyframes review-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .review-marquee-track { animation: none; }
          .review-marquee-static { display: block !important; }
        }
      `}</style>
    </section>
  );
}
