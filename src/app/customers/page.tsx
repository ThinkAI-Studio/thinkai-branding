"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PlatformPageShell, SkeletonCardGrid } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";

export default function CustomersPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <PlatformPageShell
      eyebrow="Production Proof"
      title="Customers & Telemetry Case Studies"
      subtitle="Verified deployments and engineering teams running ThinkAI Studio architectures. External customer stories will hydrate from Go API in Phase 2."
      endpointPath={PLATFORM_ENDPOINTS.customers}
    >
      <div className="mb-8 p-5 rounded-xl bg-[#101216] border border-white/[0.08] tai-micro-bevel flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-xs text-[#7dd3fc] uppercase tracking-wider font-bold">
            Published Case Studies Available Now
          </div>
          <p className="text-sm text-neutral-300">
            Explore our existing live production architectures while external customer telemetry loads in Phase 2.
          </p>
        </div>
        <Link
          href="/#products"
          className="px-4 py-2 rounded-lg bg-white text-black hover:bg-neutral-200 font-mono text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
        >
          <span>View Live Systems</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <SkeletonCardGrid count={6} actionLabel="Read Case Study" onAction={() => setModalOpen(true)} />

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName="Customer Telemetry Case Study"
        endpointPath={PLATFORM_ENDPOINTS.customers}
      />
    </PlatformPageShell>
  );
}
