"use client";

import React, { useState } from "react";
import { Search, Layers, Bot } from "lucide-react";
import { PlatformPageShell, SkeletonCardGrid } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";

export default function VaultPage() {
  const [tab, setTab] = useState<"templates" | "skills">("templates");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <PlatformPageShell
      eyebrow="ThinkAI Vault"
      title="Design Templates & AI Agent Skills"
      subtitle="Production-grade Next.js templates, Figma kits, and portable SKILL.md agent playbooks. Connect to the Go Vault API to unlock downloads."
      endpointPath={PLATFORM_ENDPOINTS.vault}
    >
      {/* Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="inline-flex p-1 rounded-xl bg-[#08090c] border border-white/[0.08] tai-micro-bevel self-start">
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
            <Bot className="w-3.5 h-3.5" />
            <span>AI Agent Skills</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tab === "templates" ? "Filter templates..." : "Filter agent skills..."}
            aria-label="Filter vault items"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#08090c] border border-white/[0.1] text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#2985b8]"
          />
        </div>
      </div>

      <SkeletonCardGrid
        count={6}
        actionLabel={tab === "templates" ? "Download Template" : "Install Skill"}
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
