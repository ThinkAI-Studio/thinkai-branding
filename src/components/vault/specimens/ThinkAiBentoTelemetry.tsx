"use client";

/*
  ThinkAI Asymmetric Bento Telemetry — adapted from Tailark "dusk/blocks/features/four.tsx" (MIT License)
  Upstream: https://github.com/tailark/blocks/blob/main/registry/bases/base/dusk/blocks/features/four.tsx
  ThinkAI v2 Transformation:
    - Stripped 100% of external Unsplash imagery and upstream SaaS personas
    - Replaced glassmorphism blur blobs with Obsidian & Light Paper surfaces, concentric radii, and procedural telemetry
*/

import React from "react";
import { Activity, AlertTriangle, CheckCircle2, Cpu } from "lucide-react";
import { useDocumentTheme } from "./webgl2-engine";

const CLUSTER_NODES = [
  { name: "gateway-rs-01", latency: "8.4ms", status: "HEALTHY" },
  { name: "core-go-01", latency: "4.1ms", status: "HEALTHY" },
  { name: "pg17-primary", latency: "1.9ms", status: "SYNCED" },
] as const;

export function ThinkAiBentoTelemetry() {
  const isLight = useDocumentTheme() === "light";

  return (
    <section
      data-vault-specimen-view="thinkai-bento-telemetry"
      data-tone={isLight ? "light" : "dark"}
      className={`tai-micro-bevel rounded-2xl border p-6 sm:p-10 space-y-8 transition-colors ${
        isLight
          ? "bg-white border-slate-900/12 text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.08)]"
          : "bg-[#090b10] border-white/[0.1] text-[#ededed]"
      }`}
    >
      <div className="max-w-3xl space-y-2">
        <span
          className={`block font-mono text-[11px] uppercase tracking-[0.16em] ${
            isLight ? "text-[#b91c1c]" : "text-[#7dd3fc]"
          }`}
        >
          RUNTIME BENTO ARCHITECTURE · MIT SPECIMEN
        </span>
        <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-tight">
          Deterministic cluster state without dashboard noise.
        </h2>
      </div>

      {/* Asymmetric 2:1 Editorial Bento Grid (avoids 3-equal column SaaS cliche) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Span 2: Control Plane Topology & Request Trace */}
        <div
          className={`lg:col-span-2 rounded-xl border p-6 flex flex-col justify-between gap-6 ${
            isLight ? "bg-slate-50 border-slate-900/10" : "bg-[#050609] border-white/[0.08]"
          }`}
        >
          <div className="space-y-2 max-w-lg">
            <div
              className={`inline-flex items-center gap-2 font-mono text-[11px] ${
                isLight ? "text-emerald-700" : "text-[#4ade80]"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>ZERO-DOWNTIME HANDOFF</span>
            </div>
            <p className={`text-sm sm:text-base leading-relaxed ${isLight ? "text-slate-600" : "text-neutral-300"}`}>
              Rootless containers reconcile through explicit advisory locks and immutable health gates before shifting traffic.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CLUSTER_NODES.map((node) => (
              <div
                key={node.name}
                className={`rounded-lg border p-3.5 space-y-2 ${
                  isLight ? "bg-white border-slate-900/10" : "bg-[#090b10] border-white/[0.08]"
                }`}
              >
                <div
                  className={`flex items-center justify-between font-mono text-[10px] ${
                    isLight ? "text-slate-500" : "text-neutral-400"
                  }`}
                >
                  <span className="truncate">{node.name}</span>
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-[#4ade80]"}`} />
                </div>
                <div className="font-mono text-lg font-bold tai-tabular">{node.latency}</div>
                <div
                  className={`font-mono text-[10px] tracking-wider ${
                    isLight ? "text-[#b91c1c]" : "text-[#7dd3fc]"
                  }`}
                >
                  {node.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Span 1: Proactive Drift Capsule (Concentric Nested Geometry) */}
        <div
          className={`rounded-xl border p-6 flex flex-col justify-between gap-6 ${
            isLight ? "bg-slate-50 border-slate-900/10" : "bg-[#050609] border-white/[0.08]"
          }`}
        >
          <div className="space-y-2">
            <div
              className={`inline-flex items-center gap-2 font-mono text-[11px] ${
                isLight ? "text-amber-700" : "text-amber-400"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>CONFIG DRIFT GUARD</span>
            </div>
            <p className={`text-sm leading-relaxed ${isLight ? "text-slate-600" : "text-neutral-300"}`}>
              Surface TLS expiry, permission changes, and quota ceilings inside concentric diagnostic cards.
            </p>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-2.5 ${
              isLight ? "bg-white border-slate-900/12" : "bg-[#090b10] border-white/[0.1]"
            }`}
          >
            <div
              className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                isLight ? "bg-slate-50 border-slate-900/10" : "bg-white/[0.04] border-white/[0.08]"
              }`}
            >
              <div className="flex items-center gap-2">
                <Cpu className={`w-4 h-4 ${isLight ? "text-[#b91c1c]" : "text-[#7dd3fc]"}`} />
                <div>
                  <div className="font-mono text-xs font-semibold">tai-gateway-rs</div>
                  <div className={`font-mono text-[10px] ${isLight ? "text-slate-500" : "text-neutral-400"}`}>
                    p99 12.1ms · 0 err
                  </div>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded border font-mono text-[10px] ${
                  isLight
                    ? "bg-emerald-50 border-emerald-600/30 text-emerald-700"
                    : "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                }`}
              >
                OK
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono">
              <div
                className={`rounded-lg border px-3 py-2 ${
                  isLight ? "bg-slate-50 border-slate-900/10" : "bg-white/[0.03] border-white/[0.06]"
                }`}
              >
                <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-neutral-400"}`}>MEM RSS</div>
                <div className="text-xs font-bold tai-tabular mt-0.5">18.4 MiB</div>
              </div>
              <div
                className={`rounded-lg border px-3 py-2 ${
                  isLight ? "bg-slate-50 border-slate-900/10" : "bg-white/[0.03] border-white/[0.06]"
                }`}
              >
                <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-neutral-400"}`}>UPTIME</div>
                <div className="text-xs font-bold tai-tabular mt-0.5">99.98%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
