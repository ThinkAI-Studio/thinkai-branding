"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown } from "@/components/tai-ui/icons";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock, StaggerContainer, StaggerCard } from "@/components/tai-ui/MotionPrimitives";
import { safeJsonLd } from "@/lib/security";
import { FAQ_DATA, type FAQItem } from "@/data/faqs";

export type { FAQItem };
export { FAQ_DATA };

export function FaqSection() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [liveFaqs, setLiveFaqs] = useState<FAQItem[]>(FAQ_DATA);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/studio", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { faqs?: Array<{ id: string; questionEn: string; questionVi: string; answerEn: string; answerVi: string }> } | null) => {
        if (cancelled || !data?.faqs?.length) return;
        setLiveFaqs(
          data.faqs.map((f) => ({
            id: f.id,
            question: { en: f.questionEn, vi: f.questionVi },
            answer: { en: f.answerEn, vi: f.answerVi },
          }))
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: liveFaqs.map((item) => ({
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
        className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="tai-content-stage lg:mr-auto lg:w-[82%] p-6 sm:p-10 lg:p-12 space-y-10">
          <RevealBlock className="text-center space-y-3">
            <h2
              id="faq-heading"
              className="text-3xl sm:text-5xl font-medium text-[#ededed] tracking-[-0.03em]"
            >
              {isVi ? "Giải đáp thắc mắc về Studio" : "Studio Inquiries & FAQ"}
            </h2>
            <p className="max-w-xl mx-auto text-neutral-400 text-sm sm:text-base font-light">
              {isVi
                ? "Thông tin chi tiết về năng lực kỹ thuật, quy trình làm việc và cam kết của ThinkAI Studio."
                : "Core capabilities, response velocity, technical stack, and direct founder engineering."}
            </p>
          </RevealBlock>

          <SpotlightGroup>
            <StaggerContainer className="space-y-4">
              {liveFaqs.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <StaggerCard key={item.id}>
                    <div
                      data-spotlight-card=""
                      className={`tai-spotlight-card tai-micro-bevel rounded-xl bg-[#090b10] border transition-colors ${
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
                  </StaggerCard>
                );
              })}
            </StaggerContainer>
          </SpotlightGroup>
          </div>
        </div>
      </section>
    </>
  );
}

export default FaqSection;
