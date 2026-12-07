"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import type { TaiActionChip, TaiChatResponse, TaiProviderId } from "@/lib/tai-harness/types";

interface ThoughtSummary {
  durationSec: string;
  steps: string[];
}

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: TaiActionChip[];
  sources?: Array<{ id: string; title: string; href?: string }>;
  provider?: TaiProviderId;
  latencyMs?: number;
  thoughtSummary?: ThoughtSummary;
}

interface AssistantStatusPayload {
  enabled: boolean;
  assistantName: string;
  modelAlias: string;
  welcomeEn: string;
  welcomeVi: string;
  status: "online" | "grounded-local" | "paused";
}

const SESSION_KEY = "tai_assistant_session_v1";
const ORB_GLYPHS = ["$", ">", "<", "{", "}", "[", "]", "|", "~", ";", "#", "_"] as const;
const SPIN_GLYPHS = ["{", "}", "[", "]"] as const;

const QUICK_PROMPTS = {
  en: [
    "What does ThinkAI Studio build?",
    "Show live booking slots this week",
    "Explain TAI Harness Vault plugin",
    "What is Binh Minh's tech stack?",
  ],
  vi: [
    "ThinkAI Studio xây dựng những gì?",
    "Xem lịch trống tuần này để đặt hẹn",
    "TAI Harness plugin trong Vault có gì?",
    "Tech stack chính của Bình Minh?",
  ],
};

const THINKING_STAGES = {
  en: [
    "Researching ThinkAI context...",
    "Thinking through architecture...",
    "Generating response...",
  ],
  vi: [
    "Đang tra cứu tri thức ThinkAI...",
    "Đang suy luận & đối chiếu...",
    "Đang tạo câu trả lời...",
  ],
};

const COMPLETED_STEP_LABELS = {
  en: [
    "Researched verified ThinkAI context",
    "Reasoned against live schedule & studio policies",
    "Generated grounded reply via tai-v1-small",
  ],
  vi: [
    "Đã tra cứu tri thức ThinkAI đã kiểm chứng",
    "Đã đối chiếu lịch trống & thông tin studio",
    "Đã tạo câu trả lời chuẩn qua tai-v1-small",
  ],
};

let orbTick = 0;
let orbInterval: number | null = null;
const orbListeners = new Set<() => void>();

function ensureOrbClock() {
  if (typeof window === "undefined") return;
  if (orbInterval !== null || orbListeners.size === 0) return;

  orbInterval = window.setInterval(() => {
    if (document.hidden) return;
    orbTick = (orbTick + 1) % 10000;
    orbListeners.forEach((cb) => cb());
  }, 180);
}

function subscribeOrbTick(listener: () => void) {
  orbListeners.add(listener);
  ensureOrbClock();
  return () => {
    orbListeners.delete(listener);
    if (orbListeners.size === 0 && orbInterval !== null) {
      window.clearInterval(orbInterval);
      orbInterval = null;
    }
  };
}

function getOrbSnapshot() {
  return orbTick;
}

function getOrbServerSnapshot() {
  return 0;
}

function formatPonytailArc(seed: string, tick: number, offset: number): string {
  if (tick === 0) return seed;
  let out = "";
  for (let i = 0; i < seed.length; i += 1) {
    const ch = seed[i];
    if (ch === " ") {
      out += " ";
      continue;
    }
    const idx = Math.abs(i * 3 + offset + tick) % ORB_GLYPHS.length;
    out += (i + tick) % 2 === 0 ? ORB_GLYPHS[idx] : ch;
  }
  return out;
}

export function TaiAssistantWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const { language } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isVi = language === "vi";

  const rawTick = useSyncExternalStore(subscribeOrbTick, getOrbSnapshot, getOrbServerSnapshot);
  const tick = prefersReduced ? 0 : rawTick;

  const [status, setStatus] = useState<AssistantStatusPayload | null>(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [thinkingExpanded, setThinkingExpanded] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [streamingMsg, setStreamingMsg] = useState<{
    id: string;
    fullText: string;
    visibleLen: number;
    actions: TaiActionChip[];
    sources: Array<{ id: string; title: string; href?: string }>;
    provider?: TaiProviderId;
    latencyMs?: number;
    thoughtSummary: ThoughtSummary;
  } | null>(null);
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const isHiddenRoute = Boolean(
    pathname?.startsWith("/admin") || pathname?.startsWith("/moc-ban/preview")
  );

  // Load assistant status & restore session messages
  useEffect(() => {
    if (isHiddenRoute) return;
    let cancelled = false;

    fetch("/api/assistant/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AssistantStatusPayload | null) => {
        if (!cancelled && data) {
          setStatus(data);
        }
      })
      .catch(() => {});

    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as UiMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => {
            if (!cancelled) setMessages(parsed.slice(-12));
          });
        }
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      cancelled = true;
    };
  }, [isHiddenRoute]);

  // Cleanup active fetch on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Persist session messages
  useEffect(() => {
    if (messages.length === 0) return;
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-12)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  // Auto-scroll message viewport
  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, messages, isSending, thinkingStep, streamingMsg?.visibleLen]);

  // Progressive chunked text reveal ("Generating")
  useEffect(() => {
    if (!streamingMsg) return;

    if (prefersReduced || streamingMsg.visibleLen >= streamingMsg.fullText.length) {
      const finalized: UiMessage = {
        id: streamingMsg.id,
        role: "assistant",
        content: streamingMsg.fullText,
        actions: streamingMsg.actions,
        sources: streamingMsg.sources,
        provider: streamingMsg.provider,
        latencyMs: streamingMsg.latencyMs,
        thoughtSummary: streamingMsg.thoughtSummary,
      };
      const doneTimer = setTimeout(() => {
        setMessages((prev) => [...prev, finalized]);
        setStreamingMsg(null);
      }, 0);
      return () => clearTimeout(doneTimer);
    }

    const timer = setTimeout(() => {
      setStreamingMsg((prev) =>
        prev
          ? {
              ...prev,
              visibleLen: Math.min(prev.fullText.length, prev.visibleLen + 24),
            }
          : null
      );
    }, 18);
    return () => clearTimeout(timer);
  }, [streamingMsg, prefersReduced]);

  // Global keyboard shortcuts: Cmd/Ctrl + J toggles drawer, Esc closes
  useEffect(() => {
    if (isHiddenRoute) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isHiddenRoute, open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [open]);

  const welcomeMessage = useMemo(() => {
    if (status) {
      return isVi ? status.welcomeVi : status.welcomeEn;
    }
    return isVi
      ? "Chào bạn! Mình là TAI (tai-v1-small). Bạn có thể hỏi về kiến trúc ThinkAI Studio, dự án, Vault plugin hoặc lịch trống tuần này."
      : "Hi! I'm TAI (tai-v1-small). Ask me about ThinkAI Studio architecture, projects, Vault plugins, or live booking slots.";
  }, [status, isVi]);

  const finalizeStreamingNow = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (streamingMsg) {
      const partial = streamingMsg.fullText.slice(0, Math.max(1, streamingMsg.visibleLen));
      setMessages((prev) => [
        ...prev,
        {
          id: streamingMsg.id,
          role: "assistant",
          content: streamingMsg.visibleLen >= streamingMsg.fullText.length ? streamingMsg.fullText : `${partial}...`,
          actions: streamingMsg.actions,
          sources: streamingMsg.sources,
          provider: streamingMsg.provider,
          latencyMs: streamingMsg.latencyMs,
          thoughtSummary: streamingMsg.thoughtSummary,
        },
      ]);
      setStreamingMsg(null);
    }
    setIsSending(false);
  }, [streamingMsg]);

  const sendPrompt = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSending || streamingMsg) return;

      const userMsg: UiMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content: trimmed,
      };
      const nextHistory = [...messages, userMsg].slice(-8);
      setMessages(nextHistory);
      setInput("");
      setThinkingStep(0);
      setThinkingExpanded(false);
      setElapsedMs(0);
      setIsSending(true);

      const startedAt = Date.now();
      const stageTimer = window.setInterval(() => {
        const dt = Date.now() - startedAt;
        setElapsedMs(dt);
        if (dt < 1700) setThinkingStep(0);
        else if (dt < 3400) setThinkingStep(1);
        else setThinkingStep(2);
      }, 90);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const minPacingMs = prefersReduced ? 0 : 5000;
        const [res] = await Promise.all([
          fetch("/api/assistant/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              lang: language,
              messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
            }),
          }),
          minPacingMs > 0 ? new Promise((r) => setTimeout(r, minPacingMs)) : Promise.resolve(),
        ]);

        const data = (await res.json()) as TaiChatResponse & { error?: string };
        const replyText =
          data.answer ||
          data.error ||
          (isVi ? "Không nhận được phản hồi từ TAI." : "No response received from TAI.");
        const totalDurationSec = ((Date.now() - startedAt) / 1000).toFixed(1);
        const completedSteps = isVi ? COMPLETED_STEP_LABELS.vi : COMPLETED_STEP_LABELS.en;
        const msgId = `a_${Date.now()}`;

        setIsSending(false);

        if (prefersReduced) {
          setMessages((prev) => [
            ...prev,
            {
              id: msgId,
              role: "assistant",
              content: replyText,
              actions: data.actions ?? [],
              sources: data.sources ?? [],
              provider: data.provider,
              latencyMs: data.latencyMs,
              thoughtSummary: { durationSec: totalDurationSec, steps: completedSteps },
            },
          ]);
        } else {
          setStreamingMsg({
            id: msgId,
            fullText: replyText,
            visibleLen: Math.min(replyText.length, 24),
            actions: data.actions ?? [],
            sources: data.sources ?? [],
            provider: data.provider,
            latencyMs: data.latencyMs,
            thoughtSummary: { durationSec: totalDurationSec, steps: completedSteps },
          });
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          return;
        }
        setIsSending(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: "assistant",
            content: isVi
              ? "Kết nối tạm thời gián đoạn. Bạn có thể thử lại hoặc mở mục Lịch để đặt hẹn trực tiếp."
              : "Connection interrupted. Please retry or open the Calendar section directly.",
            actions: [{ label: isVi ? "Mở Lịch" : "Open Calendar", href: "/#calendar" }],
          },
        ]);
      } finally {
        window.clearInterval(stageTimer);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [isSending, isVi, language, messages, prefersReduced, streamingMsg]
  );

  const handleReset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsSending(false);
    setThinkingExpanded(false);
    setStreamingMsg(null);
    setMessages([]);
    setExpandedThoughts({});
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleNavigateAction = (href: string) => {
    setOpen(false);
    if (href.startsWith("/#")) {
      const targetId = href.slice(2);
      if (pathname === "/") {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    router.push(href);
  };

  if (isHiddenRoute || (status && !status.enabled)) {
    return null;
  }

  const assistantName = status?.assistantName || "TAI";
  const modelAlias = status?.modelAlias || "tai-v1-small";
  const quickPrompts = isVi ? QUICK_PROMPTS.vi : QUICK_PROMPTS.en;
  const stages = isVi ? THINKING_STAGES.vi : THINKING_STAGES.en;

  const topArc = formatPonytailArc("{$>}", tick, 1);
  const bottomArc = formatPonytailArc("[~|]", tick, 5);
  const spinChar = SPIN_GLYPHS[tick % SPIN_GLYPHS.length];
  const isBusy = isSending || Boolean(streamingMsg);

  return (
    <>
      {open && (
        <section
          data-tai-assistant="true"
          role="dialog"
          aria-label={`${assistantName} AI Assistant`}
          className="fixed left-3 right-3 sm:right-auto sm:left-6 bottom-36 md:bottom-24 z-50 sm:w-[400px] max-h-[72vh] flex flex-col rounded-2xl border border-white/[0.14] bg-[#0a0d14] text-[#ededed] shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden"
        >
          {/* Header (pure typography, zero icon clutter) */}
          <header
            data-tai-assistant-header="true"
            className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.1] bg-[#07090f]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white">
                  {assistantName}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.08] border border-white/[0.12] font-mono text-[10px] text-sky-300">
                  {modelAlias}
                </span>
              </div>
              <p className="font-mono text-[10px] text-neutral-400 mt-0.5">
                {isVi ? "Trợ lý ThinkAI Studio" : "ThinkAI Studio Assistant"}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {(messages.length > 0 || isBusy) && (
                <button
                  type="button"
                  onClick={handleReset}
                  title={isVi ? "Làm mới hội thoại" : "Reset conversation"}
                  aria-label={isVi ? "Làm mới hội thoại" : "Reset conversation"}
                  className="px-2 py-1 rounded-lg border border-white/[0.12] font-mono text-[10px] text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  CLR
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={isVi ? "Đóng trợ lý TAI" : "Close TAI assistant"}
                className="w-7 h-7 rounded-lg border border-white/[0.12] font-mono text-sm leading-none text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer flex items-center justify-center"
              >
                ×
              </button>
            </div>
          </header>

          {/* Messages viewport (data-lenis-prevent keeps wheel scroll local) */}
          <div
            ref={listRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 min-h-[240px]"
          >
            {/* Welcome bubble */}
            <div className="rounded-xl border border-white/[0.09] bg-[#111622] px-3.5 py-2.5 text-[13px] leading-relaxed text-neutral-200">
              {welcomeMessage}
            </div>

            {/* Quick prompt chips when empty */}
            {messages.length === 0 && !isBusy && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendPrompt(prompt)}
                    className="text-left px-2.5 py-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.1] text-[11px] font-mono text-neutral-200 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Conversation history */}
            {messages.map((msg) => {
              const isExpanded = Boolean(expandedThoughts[msg.id]);
              return (
                <div
                  key={msg.id}
                  className={msg.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"}
                >
                  {msg.role === "assistant" && msg.thoughtSummary && (
                    <div className="w-full max-w-[95%]">
                      <button
                        type="button"
                        data-tai-thought-summary="true"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedThoughts((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? "▾" : "▸"}</span>
                        <span>
                          {isVi
                            ? `Đã suy luận ${msg.thoughtSummary.durationSec}s · ${msg.thoughtSummary.steps.length} bước`
                            : `Thought for ${msg.thoughtSummary.durationSec}s · ${msg.thoughtSummary.steps.length} steps`}
                        </span>
                      </button>

                      {isExpanded && (
                        <div
                          data-tai-thought-body="true"
                          className="mt-1.5 rounded-lg border border-white/[0.08] bg-[#070a11] px-3 py-2 space-y-1 font-mono text-[10px] text-neutral-400"
                        >
                          {msg.thoughtSummary.steps.map((stepLabel) => (
                            <div key={stepLabel} className="flex items-center gap-1.5">
                              <span className="text-emerald-400">✓</span>
                              <span>{stepLabel}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div
                    data-tai-role={msg.role}
                    className={
                      msg.role === "user"
                        ? "max-w-[85%] rounded-xl px-3.5 py-2 text-[13px] leading-relaxed bg-[#ededed] text-[#05070a] font-medium"
                        : "max-w-[95%] rounded-xl border border-white/[0.1] bg-[#111622] px-3.5 py-2.5 text-[13px] leading-relaxed text-neutral-100 whitespace-pre-line"
                    }
                  >
                    {msg.content}
                  </div>

                  {msg.role === "assistant" && msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.actions.map((action) => (
                        <button
                          key={`${msg.id}-${action.href}`}
                          type="button"
                          onClick={() => handleNavigateAction(action.href)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-400/35 bg-sky-500/15 hover:bg-sky-500/25 font-mono text-[11px] font-semibold text-sky-200 transition-colors cursor-pointer"
                        >
                          <span>{action.label} ↗</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.role === "assistant" && typeof msg.latencyMs === "number" && (
                    <span className="font-mono text-[10px] text-neutral-500">
                      {modelAlias} · {msg.latencyMs}ms
                    </span>
                  )}
                </div>
              );
            })}

            {/* Compact clickable Thinking pill; clicking opens detail floatbox below */}
            {isSending && (
              <div className="space-y-2 font-mono">
                <button
                  type="button"
                  data-tai-thinking="true"
                  aria-expanded={thinkingExpanded}
                  onClick={() => setThinkingExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-400/25 bg-[#0d1320] hover:border-sky-400/45 px-3 py-1.5 text-xs transition-colors cursor-pointer"
                >
                  <span className="inline-block w-[1ch] text-center text-sky-400" aria-hidden="true">
                    {spinChar}
                  </span>
                  <span className="tai-shimmer-text">
                    {isVi ? "Đang suy luận" : "Thinking"}
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    {(elapsedMs / 1000).toFixed(1)}s
                  </span>
                  <span className="text-[10px] text-neutral-400" aria-hidden="true">
                    {thinkingExpanded ? "▾" : "▸"}
                  </span>
                </button>

                {thinkingExpanded && (
                  <div
                    data-tai-thinking-detail="true"
                    className="rounded-xl border border-white/[0.1] bg-[#070a11] px-3.5 py-2.5 space-y-1.5 text-[10px] shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                  >
                    {stages.map((label, idx) => {
                      const done = idx < thinkingStep;
                      const active = idx === thinkingStep;
                      return (
                        <div
                          key={label}
                          className={`flex items-center gap-1.5 ${
                            active ? "text-sky-300" : done ? "text-emerald-400/90" : "text-neutral-500"
                          }`}
                        >
                          <span className="w-[1ch] text-center">{done ? "✓" : active ? "›" : "·"}</span>
                          <span>{label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Live chunked text generation bubble */}
            {streamingMsg && (
              <div className="flex flex-col items-start gap-2">
                <div className="font-mono text-[10px] text-sky-300/90 flex items-center gap-1.5">
                  <span className="w-[1ch] text-center" aria-hidden="true">
                    {spinChar}
                  </span>
                  <span className="tai-shimmer-text">
                    {isVi ? "Đang xuất câu trả lời..." : "Generating response..."}
                  </span>
                </div>
                <div
                  data-tai-role="assistant"
                  data-tai-streaming="true"
                  className="max-w-[95%] rounded-xl border border-white/[0.1] bg-[#111622] px-3.5 py-2.5 text-[13px] leading-relaxed text-neutral-100 whitespace-pre-line"
                >
                  {streamingMsg.fullText.slice(0, streamingMsg.visibleLen)}
                  <span className="inline-block ml-0.5 font-mono text-sky-400 animate-pulse" aria-hidden="true">
                    ▍
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Input composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isBusy) {
                finalizeStreamingNow();
              } else {
                void sendPrompt(input);
              }
            }}
            className="p-3 border-t border-white/[0.1] bg-[#07090f] flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendPrompt(input);
                }
              }}
              placeholder={
                isVi ? "Hỏi TAI về ThinkAI hoặc lịch trống..." : "Ask TAI about ThinkAI or schedule..."
              }
              maxLength={1000}
              className="flex-1 resize-none rounded-xl border border-white/[0.14] bg-[#0f1420] px-3 py-2 text-[13px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-sky-400/60"
            />
            {isBusy ? (
              <button
                type="submit"
                aria-label={isVi ? "Dừng tạo" : "Stop generating"}
                className="h-9 px-3.5 rounded-xl border border-white/[0.2] bg-white/[0.08] hover:bg-white/[0.16] text-white font-mono text-[11px] font-bold tracking-wider transition-colors cursor-pointer shrink-0"
              >
                {isVi ? "DỪNG" : "STOP"}
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label={isVi ? "Gửi tin nhắn" : "Send message"}
                className="h-9 px-3.5 rounded-xl bg-[#ededed] hover:bg-white disabled:opacity-40 text-[#05070a] font-mono text-[11px] font-bold tracking-wider transition-opacity cursor-pointer shrink-0"
              >
                {isVi ? "GỬI" : "SEND"}
              </button>
            )}
          </form>
        </section>
      )}

      {/* Left-aligned circular orbital Ponytail float button (zero icons, zero overlap) */}
      <div className="fixed left-4 md:left-6 bottom-20 md:bottom-6 z-40 group flex items-center gap-2.5">
        <button
          type="button"
          data-tai-assistant-fab="true"
          data-tai-model={modelAlias}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={isVi ? `Mở trợ lý ${assistantName}` : `Ask ${assistantName}`}
          className="relative w-14 h-14 !rounded-full border border-white/[0.22] bg-[#070a10] text-white shadow-[0_14px_36px_rgba(0,0,0,0.55)] hover:border-[#38bdf8]/75 transition-[transform,border-color,background-color] active:scale-[0.96] cursor-pointer flex flex-col items-center justify-center gap-0.5 overflow-hidden select-none"
        >
          <span
            data-tai-orb-ring="true"
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px] rounded-full border border-[#38bdf8]/35"
          />
          <span
            data-tai-orb-glyph="top"
            aria-hidden="true"
            className="font-mono text-[7.5px] leading-none tracking-[0.14em] text-[#38bdf8]/80"
          >
            {topArc}
          </span>
          <span className="font-mono text-[11px] font-bold tracking-[0.14em] leading-none text-white">
            {open ? "×" : assistantName}
          </span>
          <span
            data-tai-orb-glyph="bottom"
            aria-hidden="true"
            className="font-mono text-[7.5px] leading-none tracking-[0.14em] text-neutral-400"
          >
            {bottomArc}
          </span>
        </button>

        {!open && (
          <span
            aria-hidden="true"
            className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full border border-white/[0.12] bg-[#070a10] font-mono text-[10px] text-neutral-300 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none whitespace-nowrap"
          >
            {modelAlias} · ⌘J
          </span>
        )}
      </div>
    </>
  );
}
