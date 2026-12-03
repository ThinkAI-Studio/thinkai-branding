"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useDialogTrap } from "@/hooks/use-dialog-trap";
import { useDocumentTheme } from "@/components/vault/specimens/webgl2-engine";
import type { VaultSpecimen } from "@/data/vault-specimens";

interface VaultPromptModalProps {
  specimen: VaultSpecimen | null;
  onClose: () => void;
}

export function VaultPromptModal({ specimen, onClose }: VaultPromptModalProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion();
  const siteTheme = useDocumentTheme();
  const dialogRef = useRef<HTMLDivElement>(null);

  const [previewMode, setPreviewMode] = useState<"auto" | "dark" | "light">("auto");
  const [copied, setCopied] = useState(false);

  useDialogTrap(specimen !== null, dialogRef, onClose);

  const activeTheme = previewMode === "auto" ? siteTheme : previewMode;

  const handleCopyPrompt = async () => {
    if (!specimen) return;
    try {
      await navigator.clipboard.writeText(specimen.masterPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard might be unavailable in restricted contexts
    }
  };

  const handleDownloadMd = () => {
    if (!specimen) return;
    const blob = new Blob([specimen.masterPrompt], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${specimen.slug}-master-prompt.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {specimen && (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-prompt-modal-title"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-[#090b10] border border-white/[0.12] p-5 sm:p-7 text-white shadow-[0_28px_80px_rgba(0,0,0,0.95)] tai-micro-bevel space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold">
                    FREE · MIT LICENSE
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#2985b8]/15 border border-[#38bdf8]/30 text-[#7dd3fc]">
                    {specimen.code}
                  </span>
                  <span className="text-neutral-400">REA RUNTIME VERIFIED</span>
                </div>
                <h3 id="vault-prompt-modal-title" className="text-xl sm:text-2xl font-bold tracking-tight">
                  {isVi ? specimen.titleVi : specimen.titleEn}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={isVi ? "Đóng hộp thoại" : "Close modal"}
                className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Preview + Controls */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <div className="inline-flex items-center gap-1 rounded-lg bg-[#050609] border border-white/[0.1] p-0.5">
                  {(["dark", "light"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPreviewMode(mode)}
                      className={`px-2.5 py-1 rounded-md uppercase cursor-pointer transition-colors ${
                        activeTheme === mode
                          ? "bg-white text-black font-bold"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <Link
                  href={specimen.previewPath}
                  className="inline-flex items-center gap-1.5 text-[#7dd3fc] hover:text-white transition-colors"
                >
                  <span>{isVi ? "Mở Live Sandbox" : "Open Live Sandbox"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="rounded-xl overflow-hidden border border-white/[0.1] bg-[#050609]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeTheme === "light" ? specimen.previewImages.light : specimen.previewImages.dark}
                  alt={`${specimen.titleEn} (${activeTheme} theme preview)`}
                  className="w-full h-auto block"
                />
              </div>
            </div>

            {/* REA Runtime Evidence Strip */}
            <div className="rounded-xl bg-[#050609] border border-white/[0.08] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[#4ade80] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>REA RUNTIME &amp; ORIGINALITY AUDIT</span>
                </span>
                <span className="text-emerald-300">{specimen.reaEvidence.auditStatus}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                <div className="rounded-lg bg-[#090b10] border border-white/[0.06] px-2.5 py-1.5">
                  <div className="text-neutral-500 text-[10px]">DOM / AX</div>
                  <div className="font-bold tai-tabular">
                    {specimen.reaEvidence.domNodes} / {specimen.reaEvidence.axNodes}
                  </div>
                </div>
                <div className="rounded-lg bg-[#090b10] border border-white/[0.06] px-2.5 py-1.5">
                  <div className="text-neutral-500 text-[10px]">CONSOLE ERR</div>
                  <div className="font-bold text-[#4ade80] tai-tabular">
                    {specimen.reaEvidence.consoleErrors}
                  </div>
                </div>
                <div className="rounded-lg bg-[#090b10] border border-white/[0.06] px-2.5 py-1.5">
                  <div className="text-neutral-500 text-[10px]">3P ORIGINS</div>
                  <div className="font-bold text-[#4ade80] tai-tabular">
                    {specimen.reaEvidence.externalOrigins}
                  </div>
                </div>
                <div className="rounded-lg bg-[#090b10] border border-white/[0.06] px-2.5 py-1.5">
                  <div className="text-neutral-500 text-[10px]">REDUCED MOTION</div>
                  <div className="font-bold">
                    {specimen.reaEvidence.reducedMotionSupported ? "PASS" : "N/A"}
                  </div>
                </div>
              </div>
              <div className="font-mono text-[11px] text-neutral-400">
                Listeners: {specimen.reaEvidence.listenersSummary}
              </div>
            </div>

            {/* MIT Provenance */}
            <div className="rounded-xl bg-[#050609] border border-white/[0.08] p-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-neutral-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0" />
                <span>
                  Upstream MIT: <strong>{specimen.provenance.sourceName}</strong> ({specimen.provenance.author})
                </span>
              </div>
              <a
                href={specimen.provenance.licenseUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#7dd3fc] hover:text-white"
              >
                <span>MIT License</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Master Prompt Box */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-200">
                  {isVi ? "Master Prompt chuẩn 6 tầng" : "6-Layer Reproducible Master Prompt"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="vault-download-md"
                    onClick={handleDownloadMd}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] font-mono text-[11px] font-semibold cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>.md</span>
                  </button>
                  <button
                    type="button"
                    data-testid="vault-copy-prompt"
                    onClick={() => void handleCopyPrompt()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>
                      {copied
                        ? isVi ? "Đã chép Prompt" : "Copied Prompt"
                        : isVi ? "Copy Master Prompt" : "Copy Master Prompt"}
                    </span>
                  </button>
                </div>
              </div>

              <pre
                data-testid="vault-master-prompt-text"
                className="max-h-72 overflow-auto rounded-xl bg-[#050609] border border-white/[0.08] p-4 font-mono text-xs leading-relaxed text-neutral-200 whitespace-pre-wrap"
              >
                {specimen.masterPrompt}
              </pre>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
