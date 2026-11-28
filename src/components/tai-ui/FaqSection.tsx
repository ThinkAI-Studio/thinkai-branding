"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import { safeJsonLd } from "@/lib/security";

export interface FAQItem {
  id: string;
  question: {
    en: string;
    vi: string;
  };
  answer: {
    en: string;
    vi: string;
  };
}

export const FAQ_DATA: FAQItem[] = [
  {
    id: "faq-1",
    question: {
      en: "What does ThinkAI Studio build?",
      vi: "ThinkAI Studio xây những gì?",
    },
    answer: {
      en: "High-performance web applications, precision UI design systems, and resilient cloud delivery pipelines.",
      vi: "Ứng dụng web hiệu năng cao, hệ thống thiết kế UI chính xác và đường triển khai cloud ổn định.",
    },
  },
  {
    id: "faq-2",
    question: {
      en: "How fast do you reply?",
      vi: "Bao lâu thì được phản hồi?",
    },
    answer: {
      en: "Within 4-8 hours on working days.",
      vi: "Trong vòng 4-8 giờ vào ngày làm việc.",
    },
  },
  {
    id: "faq-3",
    question: {
      en: "Which stack do you use?",
      vi: "Bạn dùng công nghệ gì?",
    },
    answer: {
      en: "Next.js, React and TypeScript on the front; Go, Docker, Kubernetes and Argo CD on the delivery side.",
      vi: "Next.js, React và TypeScript ở phía giao diện; Go, Docker, Kubernetes và Argo CD ở phía triển khai.",
    },
  },
  {
    id: "faq-4",
    question: {
      en: "Are you available for new work?",
      vi: "Hiện có nhận dự án mới không?",
    },
    answer: {
      en: "Yes - currently available for systems and web engineering work.",
      vi: "Có - hiện đang nhận các dự án hệ thống và web.",
    },
  },
  {
    id: "faq-5",
    question: {
      en: "Who runs ThinkAI Studio?",
      vi: "Ai đứng sau ThinkAI Studio?",
    },
    answer: {
      en: "Bình Minh, a DevOps and systems engineer. The studio stays small so the engineering does not get handed off.",
      vi: "Bình Minh, kỹ sư DevOps và hệ thống. Studio giữ quy mô nhỏ để phần kỹ thuật không bị chuyển tay qua lại.",
    },
  },
];

export function FaqSection() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_DATA.map((item) => ({
      "@type": "Question",
      name: item.question[language],
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer[language],
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="relative z-20 bg-[#08090c] py-20 sm:py-28 border-t border-white/[0.08] tai-container-lines"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-10">
          <RevealBlock className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-neutral-300 font-mono text-xs font-bold tracking-widest uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{isVi ? "CÂU HỎI THƯỜNG GẶP" : "FREQUENTLY ASKED QUESTIONS"}</span>
            </div>
            <h2
              id="faq-heading"
              className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight"
            >
              {isVi ? "Giải đáp thắc mắc về Studio" : "Studio Inquiries & FAQ"}
            </h2>
            <p className="max-w-xl mx-auto text-neutral-400 text-sm sm:text-base font-light">
              {isVi
                ? "Thông tin chi tiết về năng lực kỹ thuật, quy trình làm việc và cam kết của ThinkAI Studio."
                : "Core capabilities, response velocity, technical stack, and direct founder engineering."}
            </p>
          </RevealBlock>

          <SpotlightGroup className="space-y-4">
            {FAQ_DATA.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.id}
                  data-spotlight-card=""
                  className={`tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border transition-colors ${
                    isOpen ? "border-[#38bdf8]/40" : "border-white/[0.08]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${item.id}-panel`}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer text-left font-bold text-white text-base sm:text-lg select-none"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-neutral-500 tai-tabular">
                        0{idx + 1}
                      </span>
                      <span>{item.question[language]}</span>
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={prefersReduced ? { duration: 0 } : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="shrink-0"
                    >
                      <ChevronDown className={`w-4 h-4 ${isOpen ? "text-[#38bdf8]" : "text-neutral-400"}`} />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${item.id}-panel`}
                        initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        transition={prefersReduced ? { duration: 0 } : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 text-sm sm:text-base text-neutral-300 leading-relaxed font-light border-t border-white/[0.06] ml-7 mr-5">
                          {item.answer[language]}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </SpotlightGroup>
        </div>
      </section>
    </>
  );
}

export default FaqSection;
