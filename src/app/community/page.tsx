"use client";

import React, { useState } from "react";
import { PlatformPageShell, SkeletonCardGrid, SkeletonCourseList } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

export default function CommunityPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <PlatformPageShell
      eyebrow={isVi ? "Cộng đồng kỹ sư" : "Builders Network"}
      title={isVi ? "Cộng đồng & Phiên kỹ thuật trực tiếp" : "Community & Live Engineering Sessions"}
      subtitle={
        isVi
          ? "Review kiến trúc hàng tuần, livestream xây dựng hệ thống và chia sẻ dự án từ thành viên."
          : "Weekly architecture reviews, livestream builds, and member showcases."
      }
      endpointPath={PLATFORM_ENDPOINTS.community}
    >
      <div className="space-y-12">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-widest text-neutral-300 font-bold">
              Upcoming Livestreams &amp; Events
            </h2>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-xs text-white cursor-pointer"
            >
              Join Discord / RSVP
            </button>
          </div>
          <SkeletonCourseList count={3} actionLabel="RSVP Event" onAction={() => setModalOpen(true)} />
        </section>

        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-widest text-neutral-300 font-bold">
            Member Showcases
          </h2>
          <SkeletonCardGrid count={3} actionLabel="Inspect Thread" onAction={() => setModalOpen(true)} />
        </section>
      </div>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName="Community RSVP & Threads"
        endpointPath={PLATFORM_ENDPOINTS.community}
      />
    </PlatformPageShell>
  );
}
