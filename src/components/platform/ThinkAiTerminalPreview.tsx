"use client";

import React, { useState } from "react";
import { Terminal, CornerDownLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import { useLanguage } from "@/context/LanguageContext";

const QUICK_COMMANDS = [
  "tai infra status",
  "tai vault --list",
  "tai skill inspect",
  "tai security headers",
] as const;

interface LogEntry {
  cmd: string;
  lines: string[];
}

function evaluateLocalCommand(rawCmd: string, isVi: boolean): string[] {
  const cmd = rawCmd.trim().toLowerCase();
  if (cmd === "tai infra status") {
    return [
      "[phase-1] frontend: Next.js 16 + Three.js 3D Ocean active",
      "[phase-2] api.thinkai.id.vn: Go 1.24 + PostgreSQL 17 (Cloudflare Tunnel pending)",
      "[guard] webgl context mutual-exclusion: HERO <-> FOOTER OK",
    ];
  }
  if (cmd === "tai vault --list") {
    return [
      "MODULE /vault -> Design Templates & SKILL.md Playbooks",
      isVi
        ? "Trang thai: Skeleton UI da san sang, cho noi GET /v1/vault o Phase 2."
        : "Status: Skeleton UI ready, awaiting GET /v1/vault in Phase 2.",
    ];
  }
  if (cmd === "tai skill inspect") {
    return [
      "SKILL SPEC -> Portable SKILL.md + verification gates",
      "Targets: Codex / Claude / Antigravity / CI agents",
      "Signed R2 bundle endpoint: /v1/vault?kind=skill (pending)",
    ];
  }
  if (cmd === "tai security headers") {
    return [
      "CSP: default-src 'self'; object-src 'none'; frame-ancestors 'none'",
      "HSTS: max-age=31536000; includeSubDomains; preload",
      "X-Powered-By: stripped | SourceMaps: 404 | JSON-LD: safeJsonLd()",
    ];
  }
  if (cmd === "help") {
    return [
      "Available Phase 1 commands:",
      "  tai infra status     - inspect architecture & phase status",
      "  tai vault --list     - inspect vault skeleton contract",
      "  tai skill inspect    - inspect AI agent skill spec",
      "  tai security headers - inspect enforced HTTP hardening",
    ];
  }
  return [
    `[phase-1-local] unknown command "${rawCmd.trim()}"`,
    isVi
      ? "Goi y: thu 'tai infra status', 'tai vault --list' hoac 'help'."
      : "Hint: try 'tai infra status', 'tai vault --list', or 'help'.",
  ];
}

/**
 * DesignCode-inspired interactive AI/Engineering Terminal section for ThinkAI Studio.
 * Pure local React state with Tab autocomplete and zero unsafe eval/HTML injection.
 */
export function ThinkAiTerminalPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion();

  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      cmd: "tai infra status",
      lines: [
        "ThinkAI Terminal online (Phase 1 Local Preview).",
        "Ask about architecture, inspect Vault contracts, or press TAB to autocomplete.",
      ],
    },
  ]);

  const runCommand = (commandText: string) => {
    const trimmed = commandText.trim();
    if (!trimmed) return;
    const output = evaluateLocalCommand(trimmed, isVi);
    setLogs((prev) => [...prev.slice(-4), { cmd: trimmed, lines: output }]);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const match =
        QUICK_COMMANDS.find((c) => c.startsWith(input.trim().toLowerCase())) ||
        QUICK_COMMANDS[0];
      setInput(match);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runCommand(input);
    }
  };

  return (
    <section
      id="terminal"
      className="relative z-20 bg-[#030305] py-20 sm:py-28 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & Quick Command Chips */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7dd3fc]">
              <Terminal className="w-3.5 h-3.5" />
              <span>{isVi ? "CHẾ ĐỘ LỆNH KỸ THUẬT" : "AI COMMAND MODE"}</span>
            </span>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              {isVi
                ? "Kiểm tra hệ thống trực tiếp. Không đoán mò."
                : "Inspect skills. Audit systems. Ship without guesswork."}
            </h2>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              {isVi
                ? "Chạy nhanh các lệnh kiểm tra hợp đồng API, security headers và cấu trúc Vault ngay trên trình duyệt."
                : "Run quick diagnostic commands to inspect Vault contracts, security headers, and Phase 2 API readiness."}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCommand(cmd)}
                  className="px-3 py-1.5 rounded-lg bg-[#101216] hover:bg-white/[0.08] border border-white/[0.1] hover:border-[#38bdf8]/45 font-mono text-[11px] text-neutral-200 cursor-pointer transition-colors"
                >
                  $ {cmd}
                </button>
              ))}
            </div>
          </div>

          {/* Right Interactive Obsidian Terminal */}
          <div className="lg:col-span-7">
            <div className="rounded-xl bg-[#08090c] border border-white/[0.1] tai-micro-bevel overflow-hidden">
              {/* Terminal Top Bar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-[#101216]">
                <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-300">
                  <span className="w-2 h-2 rounded-full bg-[#4ade80]" />
                  <span className="font-bold tracking-wider">THINKAI TERMINAL</span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  READY · PHASE 1 LOCAL
                </span>
              </div>

              {/* Log Output */}
              <div
                data-testid="terminal-output-log"
                className="p-4 sm:p-5 space-y-4 font-mono text-xs min-h-[210px] max-h-[260px] overflow-y-auto"
              >
                {logs.map((entry, idx) => (
                  <motion.div
                    key={`${entry.cmd}-${idx}`}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-1.5"
                  >
                    <div className="text-[#7dd3fc]">
                      <span className="text-neutral-500 mr-2">$</span>
                      <span>{entry.cmd}</span>
                    </div>
                    {entry.lines.map((line, lIdx) => (
                      <div key={lIdx} className="text-neutral-300 pl-4 leading-relaxed">
                        {line}
                      </div>
                    ))}
                  </motion.div>
                ))}
              </div>

              {/* Interactive Prompt */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runCommand(input);
                }}
                className="flex items-center gap-2 px-4 py-3 border-t border-white/[0.08] bg-[#030305]"
              >
                <span className="font-mono text-xs text-[#38bdf8] select-none">&gt;</span>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  aria-label="ThinkAI Terminal Input"
                  placeholder={isVi ? "Nhấn TAB để điền gợi ý..." : "Press TAB to autocomplete..."}
                  className="flex-1 bg-transparent text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black hover:bg-neutral-200 font-mono text-[11px] font-bold cursor-pointer transition-colors"
                >
                  <span>{isVi ? "Chạy" : "Send"}</span>
                  <CornerDownLeft className="w-3 h-3" />
                </button>
              </form>
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
