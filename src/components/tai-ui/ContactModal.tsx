"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Copy, Download, FileText, Mail } from "@/components/tai-ui/icons";
import { ButtonTextRoll } from "./ButtonTextRoll";
import { WipeButton } from "./WipeButton";
import { useDialogTrap } from "@/hooks/use-dialog-trap";
import { profile, copy } from "@/data/portfolio";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: "vi" | "en";
}

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export function ContactModal({ isOpen, onClose, lang = "en" }: ContactModalProps) {
  const prefersReduced = useReducedMotion();
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const t = copy[lang].contact;
  const modalRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const primaryEmail = profile.email;

  useDialogTrap(isOpen, modalRef, onClose);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (email: string) => {
    try {
      if (!navigator.clipboard) return;
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(null);
      }, 2500);
    } catch {
      // Ignore clipboard rejection in restricted contexts
    }
  };

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    primaryEmail
  )}&su=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(t.mailBody)}`;

  const mailtoUrl = `mailto:${primaryEmail}?subject=${encodeURIComponent(
    t.mailSubject
  )}&body=${encodeURIComponent(t.mailBody)}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
          />

          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 16 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: {
                      type: "spring",
                      damping: 28,
                      stiffness: 300,
                      mass: 0.8,
                    },
                  }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.96,
                    y: 12,
                    transition: { duration: 0.25, ease: LUXURY_EASE },
                  }
            }
            data-lenis-prevent="true"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-[#090b10] text-[#ededed] border border-white/[0.08] rounded-xl p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.95)] tai-micro-bevel z-10 space-y-6 overflow-hidden"
          >
            {/* Header: Title + Close Button */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#38bdf8]" />
                <h3 id="contact-modal-title" className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  {t.title}
                </h3>
              </div>

              <button
                onClick={onClose}
                className="group flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.07] text-white text-xs font-mono font-bold hover:bg-white/[0.14] border border-white/[0.08] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <ButtonTextRoll text={t.close} className="font-mono text-xs font-bold leading-none" />
                <span className="text-[10px] text-neutral-400 font-mono">ESC</span>
              </button>
            </div>

            <div className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              {t.body}
            </div>

            {/* Email Card 1: Primary Studio Mail */}
            <div className="p-4 rounded-xl bg-[#050609] border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 tracking-wider">
                <span>{t.primaryLabel}</span>
                <span className="text-[#4ade80]">{t.responseSla}</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="font-mono text-sm sm:text-base font-bold text-white tracking-tight break-all select-all">
                  {primaryEmail}
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopy(primaryEmail)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors shrink-0 cursor-pointer ${
                    copiedEmail === primaryEmail
                      ? "bg-[#4ade80] text-black"
                      : "bg-white text-black hover:bg-neutral-200"
                  }`}
                >
                  {copiedEmail === primaryEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.copiedEmail}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copyEmail}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Direct Mail Actions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <WipeButton
                as="a"
                href={gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                wipeColor="#ffffff"
                textColor="#ffffff"
                hoverTextColor="#05070a"
                borderColor="rgba(255, 255, 255, 0.2)"
                hoverBorderColor="#ffffff"
                className="p-3 rounded-xl bg-[#050609] flex items-center justify-center gap-2 text-xs font-mono font-bold cursor-pointer"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{t.openGmail}</span>
                <ArrowUpRight className="w-3 h-3 text-neutral-400" />
              </WipeButton>

              <WipeButton
                as="a"
                href={mailtoUrl}
                wipeColor="#ffffff"
                textColor="#ffffff"
                hoverTextColor="#05070a"
                borderColor="rgba(255, 255, 255, 0.2)"
                hoverBorderColor="#ffffff"
                className="p-3 rounded-xl bg-[#050609] flex items-center justify-center gap-2 text-xs font-mono font-bold cursor-pointer"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{t.defaultMail}</span>
                <ArrowUpRight className="w-3 h-3 text-neutral-400" />
              </WipeButton>
            </div>

            {/* DevOps CV Download Box */}
            <div className="p-4 rounded-xl bg-[#050609] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-white tracking-wider">
                  <FileText className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>{t.cvTitle}</span>
                </div>
                <p className="text-[11px] font-mono text-neutral-400">
                  {t.cvSubtitle}
                </p>
              </div>

              <WipeButton
                as="a"
                href="/NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                target="_blank"
                rel="noopener noreferrer"
                download="NguyenBinhMinh-DevOpsEngineer-2026.pdf"
                wipeColor="#ffffff"
                textColor="#ffffff"
                hoverTextColor="#05070a"
                borderColor="rgba(255, 255, 255, 0.25)"
                hoverBorderColor="#ffffff"
                className="px-3.5 py-2 rounded-xl bg-white/[0.06] flex items-center justify-center gap-2 text-xs font-mono font-bold cursor-pointer shrink-0 select-none"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadCv}</span>
              </WipeButton>
            </div>

            {/* Social & Alternative Contact Info */}
            <div className="border-t border-white/[0.08] pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-neutral-400">
              <div className="flex items-center gap-2">
                <span>{t.phoneLabel}</span>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  className="text-neutral-200 hover:text-white font-bold transition-colors"
                >
                  {profile.phone}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" />
                </a>
                <span>·</span>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
