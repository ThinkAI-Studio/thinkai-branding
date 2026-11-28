"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, Server, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { PLATFORM_API_BASE } from "@/lib/platform/contracts";

interface ApiPendingModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
  endpointPath: string;
}

/**
 * Status modal for Phase 1 skeleton actions awaiting Go + PostgreSQL backend (Phase 2).
 */
export function ApiPendingModal({
  isOpen,
  onClose,
  featureName,
  endpointPath,
}: ApiPendingModalProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-pending-title"
      onClick={onClose}
    >
      <div
        className="tai-beam-border max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative rounded-[11px] bg-[#08090c] p-6 sm:p-7 text-white tai-micro-bevel space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#2985b8]/15 border border-[#2985b8]/40 font-mono text-[11px] text-[#7dd3fc] uppercase tracking-wider">
              <Server className="w-3.5 h-3.5" />
              <span>Phase 2 · Go API Pending</span>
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
                ? "Khung giao diện đã sẵn sàng. Tính năng này đang chờ nối với dịch vụ Go + PostgreSQL (qua Cloudflare Tunnel) ở Phase 2."
                : "The UI skeleton is ready. This action will connect to the Go + PostgreSQL service (via Cloudflare Tunnel) in Phase 2."}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#030305] border border-white/[0.08] font-mono text-xs space-y-1.5">
            <div className="text-neutral-500 uppercase text-[10px] tracking-widest">
              Target Endpoint
            </div>
            <div className="text-[#e8f6ff] break-all">
              {PLATFORM_API_BASE}
              {endpointPath}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {isVi
                ? "Zero client secrets · Extended Query Protocol + RBAC"
                : "Zero client secrets · Extended Query Protocol + RBAC"}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-mono font-semibold text-neutral-200 cursor-pointer transition-colors"
            >
              {isVi ? "Đóng" : "Close"}
            </button>
            <Link
              href="/#contact"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white text-black hover:bg-neutral-200 text-xs font-mono font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{isVi ? "Liên hệ Studio" : "Contact Studio"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
