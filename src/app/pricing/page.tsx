"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { PlatformPageShell } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PonytailMetricSlot, PonytailTextLine } from "@/components/tai-ui/PonytailPlaceholder";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

type BillingCycle = "monthly" | "annual" | "lifetime";

const PLANS = [
  {
    id: "free",
    name: "Starter",
    tagline: "Open primitives and public documentation.",
    recommended: false,
  },
  {
    id: "pro",
    name: "Studio Pro",
    tagline: "Full Vault templates, Agent Skills, and courses.",
    recommended: true,
  },
  {
    id: "team",
    name: "Engineering Team",
    tagline: "Multi-seat licenses, private skills, and priority reviews.",
    recommended: false,
  },
] as const;

export default function PricingPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string>("Studio Pro");

  return (
    <PlatformPageShell
      eyebrow={isVi ? "Gói thành viên" : "Membership Plans"}
      title={isVi ? "Bảng giá minh bạch, sẵn sàng mở rộng" : "Simple, Transparent Platform Access"}
      subtitle={
        isVi
          ? "Truy cập trọn bộ Vault templates, AI Agent Skills và các khóa học hệ thống. Thanh toán qua PayOS / Polar."
          : "Outcome-focused access to Vault templates, AI Agent Skills, and production systems courses. Checkout connects to PayOS / Polar."
      }
      endpointPath={PLATFORM_ENDPOINTS.pricing}
    >
      {/* Billing Cycle Toggle (pricing-page skill) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div className="inline-flex p-1 rounded-xl bg-[#08090c] border border-white/[0.08] tai-micro-bevel self-start">
          {(
            [
              { id: "monthly", label: "Monthly" },
              { id: "annual", label: "Annual · Save 25%" },
              { id: "lifetime", label: "Lifetime" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCycle(item.id)}
              className={`px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
                cycle === item.id ? "bg-white text-black" : "text-neutral-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-xs text-neutral-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Idempotent webhook checkout · Cancel anytime</span>
        </div>
      </div>

      {/* 3-Tier Pricing Skeleton Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            data-spotlight-card=""
            className={`tai-spotlight-card tai-micro-bevel rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6 border ${
              plan.recommended
                ? "bg-[#121620] border-[#2985b8]/60"
                : "bg-[#101216] border-white/[0.08]"
            }`}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                {plan.recommended && (
                  <span className="px-2.5 py-1 rounded-md bg-[#2985b8]/20 border border-[#2985b8]/50 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7dd3fc]">
                    Recommended
                  </span>
                )}
              </div>

              <p className="text-sm text-neutral-400">{plan.tagline}</p>

              {/* Price Slot */}
              <div className="py-4 border-y border-white/[0.06] space-y-2">
                <PonytailMetricSlot
                  placeholder={plan.id === "free" ? "$00.00" : "$--.--"}
                  label={`${cycle.toUpperCase()} · STUDIO TIER`}
                />
              </div>

              {/* Feature Quotas */}
              <div className="space-y-2.5">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="font-mono text-[10px] text-[#38bdf8]">+</span>
                    <PonytailTextLine pattern={`. : + / ENTITLEMENT-0${idx + 1} · = - . :`} />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedPlan(`${plan.name} (${cycle})`);
                setModalOpen(true);
              }}
              className={`w-full py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                plan.recommended
                  ? "bg-white text-black hover:bg-neutral-200"
                  : "bg-white/[0.06] text-white hover:bg-white/[0.12] border border-white/[0.12]"
              }`}
            >
              Choose {plan.name}
            </button>
          </div>
        ))}
      </div>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName={`Checkout: ${selectedPlan}`}
        endpointPath={PLATFORM_ENDPOINTS.pricing}
      />
    </PlatformPageShell>
  );
}
