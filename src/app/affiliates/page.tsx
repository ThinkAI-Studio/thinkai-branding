"use client";

import React, { useState } from "react";
import { PlatformPageShell, SkeletonCardGrid } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PonytailMetricSlot } from "@/components/tai-ui/PonytailPlaceholder";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

export default function AffiliatesPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [referrals, setReferrals] = useState(20);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <PlatformPageShell
      eyebrow={isVi ? "Chương trình đối tác" : "Partner Program"}
      title={isVi ? "Đối tác & Chia sẻ doanh thu" : "Affiliates & Creator Revenue Share"}
      subtitle={
        isVi
          ? "Giới thiệu kỹ sư và studio đến ThinkAI Platform với sổ cái hoa hồng minh bạch."
          : "Refer engineers and studios to ThinkAI Platform with transparent commission tracking."
      }
      endpointPath={PLATFORM_ENDPOINTS.affiliates}
    >
      <div
        data-spotlight-card=""
        className="tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border border-white/[0.08] p-6 sm:p-8 mb-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Partner Referral Estimator</h2>
            <p className="text-xs font-mono text-neutral-400">
              Projected referrals: {referrals} members / month (partner ledger launching soon)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer self-start"
          >
            Apply as Partner
          </button>
        </div>

        <input
          type="range"
          min={5}
          max={200}
          value={referrals}
          onChange={(e) => setReferrals(Number(e.target.value))}
          aria-label="Estimated monthly referrals"
          className="w-full accent-[#2985b8] cursor-pointer"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {[
            { label: "Monthly Referrals", val: `${referrals}` },
            { label: "Estimated Payout", val: "$--.--" },
            { label: "Payout Ledger", val: "00 TX" },
          ].map((item) => (
            <div key={item.label} className="p-4 rounded-xl bg-[#040507] border border-white/[0.06] space-y-2">
              <div className="font-mono text-[11px] text-neutral-500 uppercase">{item.label}</div>
              <PonytailMetricSlot placeholder={item.val} label="[LEDGER]" />
            </div>
          ))}
        </div>
      </div>

      <SkeletonCardGrid count={3} actionLabel="View Partner Tier" onAction={() => setModalOpen(true)} />

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName="Affiliate Partner Registration"
        endpointPath={PLATFORM_ENDPOINTS.affiliates}
      />
    </PlatformPageShell>
  );
}
