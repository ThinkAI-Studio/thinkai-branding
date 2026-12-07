"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bell, CheckCircle2, Clock, X } from "@/components/tai-ui/icons";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import { useDialogTrap } from "@/hooks/use-dialog-trap";

interface ApiPendingModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
  endpointPath?: string;
}

export function ApiPendingModal({
  isOpen,
  onClose,
  featureName,
}: ApiPendingModalProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useDialogTrap(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (!isOpen) {
      queueMicrotask(() => {
        setSubmitted(false);
        setErrorMsg(null);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleForceClose = () => {
      onClose();
    };
    window.addEventListener("thinkai:close-pending-modals", handleForceClose);
    return () => {
      window.removeEventListener("thinkai:close-pending-modals", handleForceClose);
    };
  }, [onClose]);

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), feature: featureName }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error ?? (isVi ? "Vui lòng nhập email hợp lệ." : "Please enter a valid email."));
      } else {
        setSubmitted(true);
        setEmail("");
        window.dispatchEvent(
          new CustomEvent("thinkai:coming-soon-prompt", {
            detail: { label: featureName, mode: "notified" },
          })
        );
      }
    } catch {
      setErrorMsg(isVi ? "Không thể gửi đăng ký lúc này." : "Network error while saving request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="api-pending-title"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-md w-full rounded-xl bg-[#090b10] border border-white/[0.1] p-6 sm:p-7 text-white shadow-[0_28px_80px_rgba(0,0,0,0.95)] tai-micro-bevel space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#2985b8]/15 border border-[#2985b8]/40 font-mono text-[11px] text-[#7dd3fc] uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5" />
                <span>{isVi ? "SẮP TRIỂN KHAI" : "COMING SOON"}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isVi ? "Đóng hộp thoại" : "Close dialog"}
                className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 id="api-pending-title" className="text-xl font-bold tracking-tight text-white">
                {featureName}
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {isVi
                  ? "Tính năng này đang được hoàn thiện và sẽ sớm triển khai trên ThinkAI Studio. Để lại email bên dưới để nhận thông báo ngay khi mở truy cập sớm."
                  : "This feature is being finalized and will launch soon on ThinkAI Studio. Leave your email below to get notified as soon as early access opens."}
              </p>
            </div>

            {submitted ? (
              <div
                data-testid="waitlist-confirmation"
                className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/35 flex items-start gap-2.5 text-xs font-mono text-emerald-400"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {isVi
                    ? "Đã ghi nhận! ThinkAI Studio sẽ gửi thông báo ngay khi tính năng mở."
                    : "You're on the list! We'll notify you as soon as this feature launches."}
                </span>
              </div>
            ) : (
              <form onSubmit={handleJoinWaitlist} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isVi ? "Email nhận thông báo..." : "Enter your email..."}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#38bdf8]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] text-xs font-mono font-bold cursor-pointer transition-colors disabled:opacity-50 shrink-0"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>{submitting ? "..." : isVi ? "Nhận thông báo" : "Notify Me"}</span>
                  </button>
                </div>
                {errorMsg && <div className="text-xs font-mono text-red-400">{errorMsg}</div>}
              </form>
            )}

            <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-mono font-semibold text-neutral-200 cursor-pointer transition-colors"
              >
                {isVi ? "Đóng" : "Close"}
              </button>
              <Link
                href="/#calendar"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white text-black hover:bg-neutral-200 text-xs font-mono font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{isVi ? "Đặt lịch trao đổi" : "Book a Session"}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const ComingSoonModal = ApiPendingModal;
