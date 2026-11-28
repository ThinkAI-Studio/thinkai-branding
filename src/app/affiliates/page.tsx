"use client";

import React, { useState } from "react";
import { PlatformPageShell, SkeletonCardGrid } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";

export default function AffiliatesPage() {
  const [referrals, setReferrals] = useState(20);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <PlatformPageShell
      eyebrow="Partner Program"
      title="Affiliates & Creator Revenue Share"
      subtitle="Refer engineers and studios to ThinkAI Platform. Commission ledger and payout automation connect to Go API in Phase 2."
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
              Projected referrals: {referrals} members / month (final commission rates hydrate from Go API)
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
          {["Monthly Referrals", "Estimated Payout", "Payout Ledger"].map((label) => (
            <div key={label} className="p-4 rounded-xl bg-[#08090c] border border-white/[0.06] space-y-2">
              <div className="font-mono text-[11px] text-neutral-500 uppercase">{label}</div>
              <div className="h-6 w-28 rounded tai-shimmer" />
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
