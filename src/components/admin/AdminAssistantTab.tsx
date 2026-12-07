"use client";

import React, { useState } from "react";
import { Activity, Cpu, Gauge, RefreshCw, Send, ShieldAlert } from "@/components/tai-ui/icons";
import type { StudioAssistantConfig } from "@/lib/studio-store";
import type {
  TaiChatResponse,
  TaiRoutePreference,
  TaiTelemetrySnapshot,
} from "@/lib/tai-harness/types";

export interface AdminAssistantEnvStatus {
  wrapperConfigured: boolean;
  googleKeyConfigured: boolean;
  googlePrimaryModel: string;
  googleFallbackModel: string;
}

interface AdminAssistantTabProps {
  isVi: boolean;
  config: StudioAssistantConfig;
  envStatus: AdminAssistantEnvStatus;
  telemetry: TaiTelemetrySnapshot;
  onSaveConfig: (patch: StudioAssistantConfig) => Promise<void>;
  onRefreshTelemetry: () => Promise<void>;
}

export function AdminAssistantTab({
  isVi,
  config,
  envStatus,
  telemetry,
  onSaveConfig,
  onRefreshTelemetry,
}: AdminAssistantTabProps) {
  const [enabled, setEnabled] = useState(config.enabled);
  const [preferredRoute, setPreferredRoute] = useState<TaiRoutePreference>(config.preferredRoute);
  const [maxOutputTokens, setMaxOutputTokens] = useState(config.maxOutputTokens);
  const [welcomeEn, setWelcomeEn] = useState(config.welcomeEn);
  const [welcomeVi, setWelcomeVi] = useState(config.welcomeVi);
  const [isSaving, setIsSaving] = useState(false);

  const [testPrompt, setTestPrompt] = useState(
    isVi ? "ThinkAI Studio xây dựng những gì?" : "What does ThinkAI Studio build?"
  );
  const [testResult, setTestResult] = useState<TaiChatResponse | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveConfig({
        ...config,
        enabled,
        preferredRoute,
        maxOutputTokens,
        welcomeEn,
        welcomeVi,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRunSandbox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPrompt.trim() || isTesting) return;
    setIsTesting(true);
    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: isVi ? "vi" : "en",
          messages: [{ role: "user", content: testPrompt.trim() }],
        }),
      });
      const data = (await res.json()) as TaiChatResponse;
      setTestResult(data);
      await onRefreshTelemetry();
    } finally {
      setIsTesting(false);
    }
  };

  const fallbackRate =
    telemetry.totalRequests > 0
      ? Math.round((telemetry.fallbackHits / telemetry.totalRequests) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Telemetry KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/[0.1] bg-[#0a0d14] p-4">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-[11px]">
            <span>{isVi ? "TỔNG REQUESTS" : "TOTAL REQUESTS"}</span>
            <Activity className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{telemetry.totalRequests}</p>
          <p className="mt-1 font-mono text-[11px] text-neutral-400">
            Upstream: {telemetry.upstreamHits} · Fallback: {fallbackRate}%
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.1] bg-[#0a0d14] p-4">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-[11px]">
            <span>LATENCY (AVG / P95)</span>
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {telemetry.avgLatencyMs}ms{" "}
            <span className="text-sm text-neutral-400">/ {telemetry.p95LatencyMs}ms</span>
          </p>
          <p className="mt-1 font-mono text-[11px] text-neutral-400">
            Alias: {config.modelAlias}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.1] bg-[#0a0d14] p-4">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-[11px]">
            <span>GUARDRAIL & RATE LIMIT</span>
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {telemetry.guardrailBlocks + telemetry.rateLimited}
          </p>
          <p className="mt-1 font-mono text-[11px] text-neutral-400">
            Injection: {telemetry.guardrailBlocks} · 429: {telemetry.rateLimited}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.1] bg-[#0a0d14] p-4">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-[11px]">
            <span>UPSTREAM ADAPTERS</span>
            <Cpu className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="mt-2 space-y-1 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-neutral-300">Custom Wrapper</span>
              <span className={envStatus.wrapperConfigured ? "text-emerald-400" : "text-neutral-500"}>
                {envStatus.wrapperConfigured ? "READY" : "UNSET"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-300">Google AI ({envStatus.googlePrimaryModel})</span>
              <span className={envStatus.googleKeyConfigured ? "text-emerald-400" : "text-neutral-500"}>
                {envStatus.googleKeyConfigured ? "READY" : "UNSET"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Control Plane Config & Sandbox Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.1] bg-[#0a0d14] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-sky-400" />
                <span>{isVi ? "Cấu hình TAI Harness" : "TAI Harness Control Plane"}</span>
              </h2>
              <p className="font-mono text-xs text-neutral-400 mt-0.5">
                {isVi
                  ? "Quản lý kill-switch, dual-adapter routing và thông điệp chào."
                  : "Manage kill-switch, dual-adapter routing, and welcome copy."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setEnabled((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                enabled
                  ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                  : "bg-red-500/15 border-red-400/35 text-red-300"
              }`}
            >
              {enabled ? "ENABLED" : "KILL-SWITCH ON"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-neutral-400 mb-1.5">
                {isVi ? "Chiến lược Upstream Route" : "Upstream Route Strategy"}
              </label>
              <select
                value={preferredRoute}
                onChange={(e) => setPreferredRoute(e.target.value as TaiRoutePreference)}
                className="w-full px-3 py-2 rounded-xl bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
              >
                <option value="auto">auto (Wrapper → Gemma 4 31B → Local)</option>
                <option value="custom-wrapper">custom-wrapper → local fallback</option>
                <option value="google-ai-studio">google-ai-studio → local fallback</option>
                <option value="local-knowledge">local-knowledge only (0 token)</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-neutral-400 mb-1.5">
                Max Output Tokens
              </label>
              <select
                value={maxOutputTokens}
                onChange={(e) => setMaxOutputTokens(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
              >
                <option value={384}>384 tokens (Fast)</option>
                <option value={640}>640 tokens (Balanced)</option>
                <option value={1024}>1024 tokens (Detailed)</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-mono text-xs text-neutral-400 mb-1.5">
                Welcome Copy (EN)
              </label>
              <input
                type="text"
                value={welcomeEn}
                onChange={(e) => setWelcomeEn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#050609] border border-white/[0.12] text-xs text-white"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-neutral-400 mb-1.5">
                Welcome Copy (VI)
              </label>
              <input
                type="text"
                value={welcomeVi}
                onChange={(e) => setWelcomeVi(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#050609] border border-white/[0.12] text-xs text-white"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSave()}
              className="px-5 py-2 rounded-xl bg-[#ededed] hover:bg-white disabled:opacity-50 text-[#05070a] font-mono text-xs font-bold cursor-pointer"
            >
              {isSaving
                ? isVi
                  ? "Đang lưu..."
                  : "Saving..."
                : isVi
                ? "Lưu cấu hình TAI"
                : "Save TAI Config"}
            </button>
          </div>
        </div>

        {/* Built-in Sandbox Tester */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.1] bg-[#0a0d14] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              {isVi ? "Sandbox Kiểm Thử Nhanh" : "Live Harness Sandbox"}
            </h3>
            <button
              type="button"
              onClick={() => void onRefreshTelemetry()}
              className="p-1.5 rounded-lg border border-white/[0.12] text-neutral-300 hover:text-white cursor-pointer"
              aria-label="Refresh telemetry"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <form onSubmit={handleRunSandbox} className="flex gap-2">
            <input
              type="text"
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              placeholder={isVi ? "Nhập prompt test..." : "Enter test prompt..."}
              className="flex-1 px-3 py-2 rounded-xl bg-[#050609] border border-white/[0.12] text-xs text-white"
            />
            <button
              type="submit"
              disabled={isTesting || !testPrompt.trim()}
              className="px-3.5 py-2 rounded-xl bg-[#ededed] hover:bg-white disabled:opacity-50 text-[#05070a] font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isTesting ? "..." : "Run"}</span>
            </button>
          </form>

          {testResult && (
            <div className="rounded-xl border border-white/[0.1] bg-[#050609] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-neutral-400">
                <span className="text-sky-300">{testResult.model}</span>
                <span>·</span>
                <span>provider: {testResult.provider}</span>
                <span>·</span>
                <span>stage: {testResult.stage}</span>
                <span>·</span>
                <span>{testResult.latencyMs}ms</span>
              </div>
              <p className="text-xs text-neutral-200 whitespace-pre-line leading-relaxed">
                {testResult.answer}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Anonymized Recent Telemetry Table */}
      <div className="rounded-2xl border border-white/[0.1] bg-[#0a0d14] p-6">
        <h3 className="text-sm font-semibold text-white mb-3">
          {isVi ? "Nhật ký Telemetry gần đây (đã ẩn PII)" : "Recent Harness Telemetry (PII-Masked)"}
        </h3>
        {telemetry.recentEvents.length === 0 ? (
          <p className="font-mono text-xs text-neutral-400">
            {isVi
              ? "Chưa có request nào trong phiên server hiện tại."
              : "No requests recorded in the current server process yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-white/[0.1] text-neutral-400">
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Provider</th>
                  <th className="py-2 pr-4">Stage</th>
                  <th className="py-2 pr-4">Latency</th>
                  <th className="py-2">Masked Prompt</th>
                </tr>
              </thead>
              <tbody>
                {telemetry.recentEvents.map((evt) => (
                  <tr key={evt.id} className="border-b border-white/[0.06] text-neutral-200">
                    <td className="py-2 pr-4 text-neutral-400">{evt.timestamp.slice(11, 19)}</td>
                    <td className="py-2 pr-4">{evt.provider}</td>
                    <td className="py-2 pr-4">{evt.stage}</td>
                    <td className="py-2 pr-4">{evt.latencyMs}ms</td>
                    <td className="py-2 truncate max-w-[340px]">{evt.maskedPrompt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
