"use client";

import React, { useState } from "react";
import { PlatformPageShell, SkeletonCourseList } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

export default function CoursesPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [track, setTrack] = useState<"all" | "systems" | "ui">("all");
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <PlatformPageShell
      eyebrow={isVi ? "Lộ trình học" : "Curriculum"}
      title={isVi ? "Khóa học Kỹ thuật Hệ thống & Giao diện" : "Systems & Interface Engineering Courses"}
      subtitle={
        isVi
          ? "Chuỗi bài học thực chiến về Go + PostgreSQL backend, Rootless Kubernetes và kiến trúc giao diện hiệu năng cao."
          : "Structured video tracks covering Go + PostgreSQL production backends, Rootless Kubernetes, and high-craft frontend systems."
      }
      endpointPath={PLATFORM_ENDPOINTS.courses}
    >
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {(
          [
            { id: "all", label: "All Tracks" },
            { id: "systems", label: "DevOps & Go Systems" },
            { id: "ui", label: "Design Systems & WebGL" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTrack(item.id)}
            className={`px-4 py-2 rounded-xl font-mono text-xs font-semibold border transition-colors cursor-pointer ${
              track === item.id
                ? "bg-white text-black border-white"
                : "bg-[#08090c] text-neutral-300 border-white/[0.1] hover:border-white/[0.25]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <SkeletonCourseList
        count={4}
        actionLabel="Enroll / Preview"
        onAction={() => setModalOpen(true)}
      />

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName="Course Enrollment & Video Stream"
        endpointPath={PLATFORM_ENDPOINTS.courses}
      />
    </PlatformPageShell>
  );
}
