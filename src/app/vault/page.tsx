"use client";

import React, { useState, useEffect } from "react";
import { Search, Layers, Terminal } from "lucide-react";
import { PlatformPageShell, SkeletonCardGrid } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

export default function VaultPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [tab, setTab] = useState<"templates" | "skills">("templates");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const paramTab = new URLSearchParams(window.location.search).get("tab");
    if (paramTab === "skills" || paramTab === "templates") {
      queueMicrotask(() => setTab(paramTab));
    }
  }, []);

  return (
    <PlatformPageShell
      eyebrow="ThinkAI Vault"
      title={isVi ? "Design Templates & AI Agent Skills" : "Design Templates & AI Agent Skills"}
      subtitle={
        isVi
          ? "Kho Next.js templates, Figma kits và gói SKILL.md chuẩn sản xuất. Tính năng tải xuống trực tiếp sắp triển khai."
          : "Production-grade Next.js templates, Figma kits, and portable SKILL.md agent playbooks. Direct downloads launching soon."
      }
      endpointPath={PLATFORM_ENDPOINTS.vault}
    >
      {/* Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="inline-flex p-1 rounded-xl bg-[#050609] border border-white/[0.08] tai-micro-bevel self-start">
          <button
            type="button"
            onClick={() => setTab("templates")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
              tab === "templates" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Design Templates</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("skills")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
              tab === "skills" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>AI Agent Skills</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              tab === "templates"
                ? isVi ? "Lọc templates..." : "Filter templates..."
                : isVi ? "Lọc agent skills..." : "Filter agent skills..."
            }
            aria-label={isVi ? "Lọc danh mục Vault" : "Filter vault items"}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#050609] border border-white/[0.1] text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#38bdf8]"
          />
        </div>
      </div>

      {query.trim().length > 0 && (
        <div className="mb-6 px-3.5 py-2 rounded-lg bg-[#050609] border border-[#38bdf8]/30 font-mono text-[11px] text-[#7dd3fc] flex items-center justify-between gap-2">
          <span>
            :: {isVi ? "TỪ KHÓA LỌC" : "FILTER QUEUED"}: &ldquo;{query.trim()}&rdquo; ({tab.toUpperCase()}) ·{" "}
            {isVi ? "SẮP TRIỂN KHAI TÌM KIẾM TRỰC TIẾP" : "LIVE VAULT SEARCH COMING SOON"}
          </span>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            {isVi ? "Xóa" : "Clear"}
          </button>
        </div>
      )}

      <SkeletonCardGrid
        count={6}
        actionLabel={
          tab === "templates"
            ? isVi ? "Tải Template" : "Download Template"
            : isVi ? "Cài Skill" : "Install Skill"
        }
        onAction={() => setModalOpen(true)}
      />

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName={tab === "templates" ? "Vault Template Download" : "AI Agent Skill Bundle"}
        endpointPath={PLATFORM_ENDPOINTS.vault}
      />
    </PlatformPageShell>
  );
}
