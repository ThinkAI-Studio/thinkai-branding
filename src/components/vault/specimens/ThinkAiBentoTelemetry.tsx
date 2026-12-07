"use client";

/*
  ThinkAI Asymmetric Bento Telemetry — Dark Native Systems Bento UI (MIT License)
*/

import React from "react";
import { Activity, AlertTriangle, CheckCircle2, Cpu } from "@/components/tai-ui/icons";
import { DemoWebsiteShell } from "./DemoWebsiteShell";

const CLUSTER_NODES = [
  { name: "gateway-rs-01", latency: "8.4ms", status: "HEALTHY" },
  { name: "core-go-01", latency: "4.1ms", status: "HEALTHY" },
  { name: "pg17-primary", latency: "1.9ms", status: "SYNCED" },
] as const;

export function ThinkAiBentoTelemetry() {
  return (
    <DemoWebsiteShell
      slug="thinkai-bento-telemetry"
      background={
        <div
          aria-hidden="true"
          className="w-full h-full bg-[#010103]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 75% 22%, rgba(56, 189, 248, 0.12), transparent 45%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 40px 40px, 40px 40px",
          }}
        />
      }
      showcaseContent={
        <section className="tai-micro-bevel rounded-2xl border p-6 sm:p-8 space-y-6 bg-[#090b10]/95 border-white/[0.1] text-[#ededed]">
          <div className="max-w-3xl space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">
              RUNTIME BENTO ARCHITECTURE · MIT TEMPLATE
            </span>
            <h2 className="text-xl sm:text-3xl font-medium tracking-[-0.03em] leading-tight">
              Deterministic cluster state without dashboard noise.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-xl border p-5 flex flex-col justify-between gap-5 bg-[#050609] border-white/[0.08]">
              <div className="space-y-1.5 max-w-lg">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#4ade80]">
                  <Activity className="w-3.5 h-3.5" />
                  <span>ZERO-DOWNTIME HANDOFF</span>
                </div>
                <p className="text-sm leading-relaxed text-neutral-300">
                  Rootless containers reconcile through explicit advisory locks and immutable health gates before shifting traffic.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {CLUSTER_NODES.map((node) => (
                  <div
                    key={node.name}
                    className="rounded-lg border p-3.5 space-y-1.5 bg-[#090b10] border-white/[0.08]"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-neutral-400">
                      <span className="truncate">{node.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#4ade80]" />
                    </div>
                    <div className="font-mono text-lg font-bold tai-tabular">{node.latency}</div>
                    <div className="font-mono text-[10px] tracking-wider text-[#7dd3fc]">{node.status}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border p-5 flex flex-col justify-between gap-5 bg-[#050609] border-white/[0.08]">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>CONFIG DRIFT GUARD</span>
                </div>
                <p className="text-sm leading-relaxed text-neutral-300">
                  Surface TLS expiry, permission changes, and quota ceilings inside concentric diagnostic cards.
                </p>
              </div>

              <div className="rounded-xl border p-3 space-y-2.5 bg-[#090b10] border-white/[0.1]">
                <div className="flex items-center justify-between rounded-lg border px-3 py-2 bg-white/[0.04] border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-[#7dd3fc]" />
                    <div>
                      <div className="font-mono text-xs font-semibold">tai-gateway-rs</div>
                      <div className="font-mono text-[10px] text-neutral-400">p99 12.1ms · 0 err</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded border font-mono text-[10px] bg-emerald-500/15 border-emerald-500/35 text-emerald-300">
                    OK
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="rounded-lg border px-3 py-2 bg-white/[0.03] border-white/[0.06]">
                    <div className="text-[10px] text-neutral-400">MEM RSS</div>
                    <div className="text-xs font-bold tai-tabular mt-0.5">18.4 MiB</div>
                  </div>
                  <div className="rounded-lg border px-3 py-2 bg-white/[0.03] border-white/[0.06]">
                    <div className="text-[10px] text-neutral-400">UPTIME</div>
                    <div className="text-xs font-bold tai-tabular mt-0.5">99.98%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      }
    />
  );
}
