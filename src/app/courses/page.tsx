"use client";

import React, { useMemo, useState } from "react";
import { ShieldCheck } from "@/components/tai-ui/icons";
import { PlatformPageShell, SkeletonCourseList } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { PonytailTextLine } from "@/components/tai-ui/PonytailPlaceholder";
import { COURSE_CATALOG, type CourseTrackCategory } from "@/data/courses";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

type CourseFilter = "all" | CourseTrackCategory;

export default function CoursesPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [track, setTrack] = useState<CourseFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);

  const filters: { id: CourseFilter; label: string }[] = [
    { id: "all", label: isVi ? "Tất cả lộ trình" : "All Tracks" },
    { id: "game", label: isVi ? "Làm game & Unreal" : "Game Dev & Unreal" },
    { id: "systems", label: isVi ? "AI Agent & Hệ thống" : "Agents & Systems" },
    { id: "ui", label: isVi ? "Spatial Web & Giao diện" : "Spatial Web & UI" },
  ];

  const visibleCourses = useMemo(() => {
    if (track === "all") return COURSE_CATALOG;
    return COURSE_CATALOG.filter((course) => course.category === track);
  }, [track]);

  return (
    <PlatformPageShell
      eyebrow={isVi ? "Lộ trình học" : "Curriculum"}
      statusBadge={isVi ? "SẮP TRIỂN KHAI" : "COMING SOON"}
      title={isVi ? "Khóa học Làm Game, AI Agent & Hệ thống" : "Game Dev, AI Agent & Systems Courses"}
      subtitle={
        isVi
          ? "Gồm lộ trình học làm game cùng Unreal Engine & MCP cùng các khóa thực chiến về AI Agent Skills, WebGL Shader và hạ tầng Go/DevOps — đang hoàn thiện."
          : "Featuring the Unreal Engine & MCP game development track alongside hands-on courses in AI Agent Skills, WebGL shaders, and Go/DevOps systems — currently in progress."
      }
      endpointPath={PLATFORM_ENDPOINTS.courses}
    >
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            data-course-filter={item.id}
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

      <SpotlightGroup>
        <div className="space-y-4">
          {visibleCourses.map((course) => {
            const copy = isVi ? course.vi : course.en;
            return (
              <article
                key={course.slug}
                data-course-track={course.slug}
                data-spotlight-card=""
                className="tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border border-white/[0.08] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-16 h-16 rounded-lg bg-[#040507] border border-white/[0.08] flex items-center justify-center font-mono text-xs font-semibold text-[#7dd3fc] shrink-0">
                    +{course.code}+
                  </div>

                  <div className="space-y-2.5 flex-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.1] text-neutral-300">
                        {course.level}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#2985b8]/15 border border-[#2985b8]/35 text-[#7dd3fc] font-semibold">
                        {isVi ? "SẮP TRIỂN KHAI" : "COMING SOON"}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                      {copy.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                      {copy.desc}
                    </p>

                    <div className="space-y-1.5 pt-1">
                      <PonytailTextLine pattern={`:: + / ${course.code} · [SYLLABUS MODULES]`} />
                      <PonytailTextLine pattern="+ : . - / = : . [HANDS-ON LABS]" />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {course.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] text-neutral-400"
                        >
                          [{tag}]
                        </span>
                      ))}
                    </div>

                    {copy.note && (
                      <div className="flex items-start gap-2 pt-2 border-t border-white/[0.06] text-xs text-neutral-400">
                        <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                        <span>{copy.note}</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  data-coming-soon={copy.title}
                  data-coming-soon-slug={course.slug}
                  onClick={() => setModalOpen(true)}
                  className="px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-xs font-semibold text-white transition-colors cursor-pointer shrink-0 self-start lg:self-center active:scale-95"
                >
                  {copy.cta}
                </button>
              </article>
            );
          })}
        </div>

        {track === "all" && (
          <div className="mt-10 pt-8 border-t border-white/[0.08] space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-400">
              {isVi
                ? "CÁC LỘ TRÌNH MÔ PHỎNG KHÁC · SẮP RA MẮT"
                : "MORE UPCOMING TRACKS · IN THE PIPELINE"}
            </div>
            <SkeletonCourseList
              count={2}
              actionLabel={isVi ? "Xem lộ trình" : "Preview Track"}
              onAction={() => setModalOpen(true)}
            />
          </div>
        )}
      </SpotlightGroup>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName={isVi ? "Đăng ký khóa học & Video Stream" : "Course Enrollment & Video Stream"}
        endpointPath={PLATFORM_ENDPOINTS.courses}
      />
    </PlatformPageShell>
  );
}
