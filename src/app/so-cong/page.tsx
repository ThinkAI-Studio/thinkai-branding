"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Plug,
  ShieldCheck,
  Terminal,
} from "@/components/tai-ui/icons";
import { PlatformPageShell } from "@/components/platform/PlatformSkeleton";
import { WrappedStoryPreview } from "@/components/wrapped/WrappedStoryPreview";
import {
  getWrappedMcpInstallPrompt,
  getWrappedRunOncePrompt,
  WRAPPED_SUPPORTED_AGENTS,
} from "@/data/wrapped-prompts";
import { useLanguage } from "@/context/LanguageContext";

export default function WrappedPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [promptMode, setPromptMode] = useState<"once" | "mcp">("once");
  const [copied, setCopied] = useState(false);
  const [instructionOpen, setInstructionOpen] = useState(false);

  const instructionText =
    promptMode === "once"
      ? getWrappedRunOncePrompt(language)
      : getWrappedMcpInstallPrompt(language);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(instructionText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard might be unavailable in restricted contexts
    }
  };

  return (
    <PlatformPageShell
      eyebrow={isVi ? "Sổ Công · 2026" : "Work Ledger · 2026"}
      statusBadge={isVi ? "MIỄN PHÍ (MIT) · 100% LOCAL · 0 DATA UPLOAD" : "FREE (MIT) · 100% LOCAL · ZERO UPLOAD"}
      title={
        isVi
          ? "Năm qua bạn & AI Agent đã code cùng nhau thế nào?"
          : "See how you & your coding agents shipped in 2026."
      }
      subtitle={
        isVi
          ? "Không cần tự cài hay cấu hình phức tạp. Copy đoạn Agent Instruction bên dưới và dán thẳng vào Claude Code, Codex, Antigravity, OpenCode hoặc Cursor để agent tự chạy local và dựng Spotify Wrapped cho bạn."
          : "Zero manual setup required. Copy the Agent Instruction below and paste it directly into Claude Code, Codex, Antigravity, OpenCode, or Cursor — your agent runs it locally and builds your Wrapped Story."
      }
    >
      {/* 1. Zero-Install Copyable Agent Instructions */}
      <section className="tai-surface-card tai-micro-bevel rounded-2xl bg-[#090b10] border border-white/[0.1] p-5 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#050609] border border-white/[0.08] self-start gap-1">
            <button
              type="button"
              data-testid="wrapped-tab-once"
              onClick={() => setPromptMode("once")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-mono text-xs font-semibold cursor-pointer transition-colors ${
                promptMode === "once" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>{isVi ? "Chạy ngay + Cài MCP" : "Run + Auto-Install MCP"}</span>
            </button>
            <button
              type="button"
              data-testid="wrapped-tab-mcp"
              onClick={() => setPromptMode("mcp")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-mono text-xs font-semibold cursor-pointer transition-colors ${
                promptMode === "mcp" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
              }`}
            >
              <Plug className="w-3.5 h-3.5" />
              <span>{isVi ? "Cài MCP Server + /wrap" : "Install MCP + /wrap"}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://github.com/ThinkAI-Studio/tai-wrapped"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] font-mono text-xs font-semibold text-neutral-200 hover:text-white transition-colors"
            >
              <span>GitHub · ThinkAI-Studio/tai-wrapped</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              data-testid="wrapped-copy-instruction"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copied
                  ? isVi ? "Đã chép Instruction" : "Copied Instruction"
                  : isVi ? "Copy Instruction cho Agent" : "Copy Agent Instruction"}
              </span>
            </button>
          </div>
        </div>

        <button
          type="button"
          data-testid="wrapped-instruction-toggle"
          aria-expanded={instructionOpen}
          aria-controls="wrapped-instruction-body"
          onClick={() => setInstructionOpen((open) => !open)}
          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#050609] border border-white/[0.08] font-mono text-xs font-semibold text-neutral-300 hover:text-white cursor-pointer transition-colors"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Terminal className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0" />
            <span className="truncate">
              {isVi ? "Xem Agent Instruction đầy đủ" : "View full Agent Instruction"}
            </span>
            <span className="hidden sm:inline text-neutral-400 shrink-0">
              · {instructionText.split("\n").length} {isVi ? "dòng" : "lines"}
            </span>
          </span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform ${instructionOpen ? "rotate-180" : ""}`}
          />
        </button>

        <div id="wrapped-instruction-body" hidden={!instructionOpen}>
          <pre
            data-testid="wrapped-instruction-text"
            className="rounded-xl bg-[#050609] border border-white/[0.08] p-4 sm:p-5 font-mono text-xs leading-relaxed text-neutral-200 whitespace-pre-wrap overflow-x-auto"
          >
            {instructionText}
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-neutral-400">
          <div className="inline-flex items-center gap-2 text-emerald-300">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {isVi
                ? "0 dependencies · Chỉ đọc log JSONL/SQLite cục bộ · Không gửi source code hoặc prompt thô ra ngoài"
                : "Zero dependencies · Strictly read-only local JSONL/SQLite · Never uploads raw prompts or source code"}
            </span>
          </div>
          <span>MIT LICENSE</span>
        </div>
      </section>

      {/* 2. Interactive 6-Slide Story Preview */}
      <WrappedStoryPreview />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#090b10] p-5">
        <div>
          <h2 className="font-semibold">{isVi ? "Chạy trực tiếp trong trình duyệt" : "Run directly in your browser"}</h2>
          <p className="mt-1 text-sm text-neutral-400">
            {isVi ? "Chọn log cục bộ — không cần cài MCP và không tải dữ liệu lên." : "Select local logs — no MCP install and no data upload."}
          </p>
        </div>
        <Link
          href="/so-cong/studio"
          className="rounded-lg border border-sky-300/35 bg-sky-300/10 px-4 py-2.5 font-mono text-xs font-bold text-sky-100 hover:bg-sky-300/20"
        >
          {isVi ? "Mở Studio cục bộ" : "Open Local Studio"}
        </Link>
      </div>

      {/* 3. Supported 8 Coding Agent CLIs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {isVi ? "8 Agent CLIs được hỗ trợ tự động" : "8 Supported Agent CLIs Out of the Box"}
          </h2>
          <span className="font-mono text-xs text-[#7dd3fc]">
            {isVi ? "MỘT MCP & CLI · KHÔNG BUILD NATIVE" : "SINGLE MCP & CLI · ZERO NATIVE BUILD"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {WRAPPED_SUPPORTED_AGENTS.map((agent) => (
            <div
              key={agent.id}
              data-wrapped-agent={agent.id}
              className="tai-surface-card rounded-xl bg-[#090b10] border border-white/[0.08] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs font-bold text-white">{agent.name}</h3>
                <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] font-mono text-[11px] text-[#7dd3fc]">
                  {agent.format}
                </span>
              </div>
              <p className="font-mono text-[11px] text-neutral-400 truncate" title={agent.sourcePath}>
                {agent.sourcePath}
              </p>
              <p className="font-mono text-[11px] text-neutral-300">{agent.metrics}</p>
            </div>
          ))}
        </div>

        <div className="pt-2 font-mono text-xs text-neutral-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            {isVi
              ? "Đang tìm thêm prompt UI & shader chuẩn ThinkAI?"
              : "Looking for ThinkAI UI & shader prompts?"}
          </span>
          <Link href="/moc-ban" className="text-[#7dd3fc] hover:text-white underline underline-offset-4">
            {isVi ? "Khám phá ThinkAI Mộc Bản (MIT) ->" : "Open ThinkAI Woodblock (MIT) ->"}
          </Link>
        </div>
      </section>
    </PlatformPageShell>
  );
}
