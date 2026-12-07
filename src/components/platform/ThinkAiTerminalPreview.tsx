"use client";

import React, { useState } from "react";
import { Terminal, CornerDownLeft } from "@/components/tai-ui/icons";
import { motion, useReducedMotion } from "motion/react";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import { PixelBitmapWord, PixelCaret, PixelDecodeText } from "@/components/tai-ui/PixelMotion";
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
      "[studio] frontend: Next.js 16 + CALIPSO 3D + Monochrome Specimen active",
      "[upcoming] platform-sync: Automated Vault & Course delivery (Coming Soon)",
      "[guard] webgl single-context + strict CSP 'self': OK",
    ];
  }
  if (cmd === "tai vault --list") {
    return [
      "MODULE /moc-ban -> Design Templates & SKILL.md Playbooks",
      isVi
        ? "Trang thai: Giao dien da san sang, tinh nang tai xuong sap trien khai."
        : "Status: Showcase ready, direct downloads coming soon.",
    ];
  }
  if (cmd === "tai skill inspect") {
    return [
      "SKILL SPEC -> Portable SKILL.md + verification gates",
      "Targets: Codex / Claude / Antigravity / CI agents",
      "Bundle distribution: /moc-ban (Coming Soon)",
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
 * ThinkAI CRT Hardware Terminal with Pixel Bitmap Header & Live Diagnostics.
 * Pure local React state with Tab autocomplete and zero unsafe eval/HTML injection.
 */
export function ThinkAiTerminalPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const prefersReduced = useReducedMotion();

  const [input, setInput] = useState("");
  const [scanlinesOn, setScanlinesOn] = useState(true);
  const [phosphorMode, setPhosphorMode] = useState<"ocean" | "emerald">("ocean");
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      cmd: "tai infra status",
      lines: [
        "ThinkAI CRT terminal online (Phase 1 Local Preview).",
        "Inspect Vault contracts, security headers, or press TAB to autocomplete.",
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

  const cmdTint = phosphorMode === "emerald" ? "text-[#6ee7b7]" : "text-[#7dd3fc]";
  const screenGlow =
    phosphorMode === "emerald"
      ? "radial-gradient(85% 75% at 50% 25%, rgba(16, 185, 129, 0.14), rgba(5, 10, 14, 0.96) 72%)"
      : "radial-gradient(85% 75% at 50% 25%, rgba(41, 133, 184, 0.18), rgba(5, 10, 18, 0.96) 72%)";

  return (
    <section
      id="terminal"
      className="relative z-20 bg-transparent py-16 sm:py-24 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <RevealBlock className="tai-content-stage lg:ml-auto lg:w-[84%] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & Quick Command Chips */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7dd3fc]">
              <Terminal className="w-3.5 h-3.5" />
              <PixelDecodeText text={isVi ? "CHẾ ĐỘ LỆNH KỸ THUẬT" : "AI COMMAND MODE"} />
            </span>

            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#ededed] leading-tight">
              {isVi
                ? "Kiểm tra hệ thống trực tiếp. Không đoán mò."
                : "Inspect skills. Audit systems. Ship without guesswork."}
            </h2>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              {isVi
                ? "Chạy nhanh các lệnh kiểm tra hợp đồng API, security headers và cấu trúc Vault trên màn hình CRT tương tác."
                : "Run quick diagnostic commands to inspect Vault contracts, security headers, and studio readiness inside the CRT console."}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_COMMANDS.map((cmd) => (
                <motion.button
                  key={cmd}
                  type="button"
                  whileHover={prefersReduced ? undefined : { y: -2 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                  onClick={() => runCommand(cmd)}
                  className="px-3 py-1.5 rounded-lg bg-[#101216] hover:bg-white/[0.08] border border-white/[0.1] hover:border-[#38bdf8]/45 font-mono text-[11px] text-neutral-200 cursor-pointer transition-colors"
                >
                  $ {cmd}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Right Minimalist CLI/TUI Engineering Workbench */}
          <div className="lg:col-span-7">
            <div
              data-preserve-dark="true"
              className="relative rounded-xl tai-surface-card overflow-hidden flex flex-col justify-between"
              style={{ background: screenGlow }}
            >
              {scanlinesOn && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 tai-crt-scanlines opacity-65"
                />
              )}

              {/* Top Session Bar & Compact Mechanical Toggles */}
              <div className="relative z-10 px-4 py-3.5 border-b border-white/[0.08] bg-[#0a0d12]/90 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-neutral-400">
                  <span className="inline-flex items-center gap-2 text-[#ededed]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        phosphorMode === "emerald" ? "bg-[#4ade80]" : "bg-[#38bdf8]"
                      }`}
                    />
                    <span>thinkai@edge · /v1/diagnostics</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setScanlinesOn((v) => !v)}
                      aria-pressed={scanlinesOn}
                      className={`px-2.5 py-1 rounded-md border font-mono text-[10px] font-semibold cursor-pointer transition-colors ${
                        scanlinesOn
                          ? "bg-white/[0.08] border-[#38bdf8]/45 text-[#e8f6ff]"
                          : "bg-[#101318] border-white/[0.08] text-neutral-400 hover:text-white"
                      }`}
                    >
                      Scanlines {scanlinesOn ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhosphorMode((m) => (m === "ocean" ? "emerald" : "ocean"))}
                      className="px-2.5 py-1 rounded-md bg-[#101318] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.2] font-mono text-[10px] font-semibold text-neutral-200 cursor-pointer transition-colors"
                    >
                      {phosphorMode === "ocean" ? "Ion" : "Emerald"}
                    </button>
                  </div>
                </div>

                <PixelBitmapWord word="THINKAI" tone={phosphorMode} />
              </div>

              {/* Scrollable Log Output */}
              <div
                data-testid="terminal-output-log"
                className="relative z-10 p-4 sm:p-5 space-y-3.5 font-mono text-xs min-h-[190px] max-h-[240px] overflow-y-auto"
              >
                {logs.map((entry, idx) => (
                  <motion.div
                    key={`${entry.cmd}-${idx}`}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-1"
                  >
                    <div className={cmdTint}>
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
                className="relative z-10 flex items-center gap-2 px-4 py-3 border-t border-white/[0.08] bg-[#06080b]"
              >
                <span className={`font-mono text-xs select-none ${cmdTint}`}>&gt;</span>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  aria-label="ThinkAI Terminal Input"
                  placeholder={isVi ? "Nhấn TAB để điền gợi ý..." : "Press TAB to autocomplete..."}
                  className="flex-1 min-w-0 bg-transparent text-xs font-mono text-[#ededed] placeholder:text-neutral-500 focus:outline-none"
                />
                <PixelCaret className="h-3.5 w-1.5 hidden sm:inline-block" />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black hover:bg-neutral-200 font-mono text-[11px] font-bold cursor-pointer transition-colors active:scale-95 shrink-0"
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
