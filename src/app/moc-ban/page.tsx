"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  Grid2x2,
  Layers,
  Search,
  Terminal,
} from "@/components/tai-ui/icons";
import { PlatformPageShell } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import {
  PonytailCanvasFrame,
  PonytailTextLine,
} from "@/components/tai-ui/PonytailPlaceholder";
import { VAULT_SPECIMENS } from "@/data/vault-specimens";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

type VaultTab = "all" | "templates" | "skills";

const UPCOMING_VAULT_BUNDLES = [
  {
    code: "MOD-01",
    kind: "templates" as const,
    labelEn: "NEXT.JS CONTROL PLANE",
    labelVi: "BẢNG ĐIỀU KHIỂN NEXT.JS",
    titleEn: "Go + Rust Gateway Starter Kit",
    titleVi: "Go + Rust Gateway Starter Kit",
  },
  {
    code: "SKL-01",
    kind: "skills" as const,
    labelEn: "SKILL.MD BUNDLE",
    labelVi: "GÓI SKILL.MD",
    titleEn: "Rootless Podman & TLS Hardening Skill",
    titleVi: "Skill Hardening Podman & TLS",
  },
] as const;

async function copyPromptToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback to textarea copy below
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export default function VaultPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [tab, setTab] = useState<VaultTab>("all");
  const [query, setQuery] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [pendingModalOpen, setPendingModalOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramTab = params.get("tab");
    if (paramTab === "skills" || paramTab === "templates" || paramTab === "all") {
      queueMicrotask(() => setTab(paramTab));
    }
  }, []);

  const handleCopyPrompt = async (slug: string, prompt: string) => {
    const ok = await copyPromptToClipboard(prompt);
    if (ok) {
      setCopiedSlug(slug);
      window.setTimeout(() => {
        setCopiedSlug((cur) => (cur === slug ? null : cur));
      }, 2000);
    }
  };

  const filteredSpecimens = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VAULT_SPECIMENS.filter((item) => {
      if (tab === "skills" && item.category !== "skills") return false;
      if (tab === "templates" && item.category !== "backgrounds" && item.category !== "templates") {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.titleEn,
        item.titleVi,
        item.summaryEn,
        item.summaryVi,
        item.badgeLabel,
        ...item.stack,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [tab, query]);

  return (
    <PlatformPageShell
      eyebrow={isVi ? "ThinkAI Mộc Bản" : "ThinkAI Woodblock"}
      statusBadge={isVi ? "TÀI NGUYÊN MIỄN PHÍ · XEM GIẤY PHÉP TỪNG MỤC" : "FREE RESOURCES · PER-ITEM LICENSES"}
      title={isVi ? "Mộc Bản · Background, UI & AI Agent Skills" : "Woodblock · Background, UI & AI Agent Skills"}
      subtitle={
        isVi
          ? "Bấm Copy Prompt dùng ngay cho agent CLI, hoặc mở Live Demo để xem background vận hành trên website mẫu toàn màn hình."
          : "Click Copy Prompt to build directly with your coding agent, or open Live Demo to preview each background inside a customizable sample website."
      }
      endpointPath={PLATFORM_ENDPOINTS.vault}
    >
      {/* Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#050609] border border-white/[0.08] tai-micro-bevel self-start gap-1">
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
              tab === "all" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
            <span>{isVi ? "Tất cả tài nguyên" : "All Resources"}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("templates")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
              tab === "templates" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isVi ? "Nền & UI" : "Backgrounds & UI"}</span>
          </button>
          <button
            type="button"
            data-testid="vault-tab-skills"
            onClick={() => setTab("skills")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
              tab === "skills" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>{isVi ? "Skill cho AI Agent" : "AI Agent Skills"}</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            data-testid="vault-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isVi ? "Tìm shader, background, skill..." : "Filter shaders, backgrounds, skills..."
            }
            aria-label={isVi ? "Lọc danh mục Mộc Bản" : "Filter Woodblock items"}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#050609] border border-white/[0.1] text-xs font-mono text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#38bdf8]"
          />
        </div>
      </div>

      {/* Live Native Vault Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-neutral-400">
          <span>
            {isVi
              ? `HIỂN THỊ ${filteredSpecimens.length}/${VAULT_SPECIMENS.length} TÀI NGUYÊN`
              : `SHOWING ${filteredSpecimens.length}/${VAULT_SPECIMENS.length} RESOURCES`}
          </span>
          {query.trim() && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-[#7dd3fc] hover:text-white cursor-pointer"
            >
              {isVi ? "Xóa bộ lọc" : "Clear filter"}
            </button>
          )}
        </div>

        {filteredSpecimens.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSpecimens.map((specimen) => {
              const isCopied = copiedSlug === specimen.slug;
              return (
                <article
                  key={specimen.slug}
                  data-vault-specimen={specimen.slug}
                  data-spotlight-card=""
                  className="tai-spotlight-card tai-surface-card tai-micro-bevel rounded-2xl bg-[#090b10] border border-white/[0.1] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Single Native Sample Website Thumbnail */}
                    <Link
                      href={specimen.previewPath}
                      className="block aspect-[16/10] w-full overflow-hidden border-b border-white/[0.08] bg-[#050609]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={specimen.previewImage}
                        alt={isVi ? specimen.titleVi : specimen.titleEn}
                        className="w-full h-full object-cover block transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </Link>

                    <div className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold">
                          {specimen.license === "MIT"
                            ? "FREE · MIT"
                            : specimen.license}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#2985b8]/15 border border-[#38bdf8]/30 text-[#7dd3fc]">
                          {specimen.badgeLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-neutral-300">
                          {specimen.nativeMode === "seasonal" ? (isVi ? "4 MÙA" : "4 SEASONS NATIVE") : isVi ? "NỀN TỐI" : "DARK NATIVE"}
                        </span>
                      </div>

                      <h2 className="text-lg font-bold tracking-tight text-white">
                        {isVi ? specimen.titleVi : specimen.titleEn}
                      </h2>
                      <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed line-clamp-2">
                        {isVi ? specimen.summaryVi : specimen.summaryEn}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {specimen.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-md bg-[#050609] border border-white/[0.08] font-mono text-[11px] text-neutral-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      data-vault-copy-prompt={specimen.slug}
                      data-copied={isCopied ? "true" : "false"}
                      onClick={() => void handleCopyPrompt(specimen.slug, specimen.masterPrompt)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isCopied
                          ? isVi
                            ? "Đã copy"
                            : "Copied"
                          : isVi
                            ? "Sao chép prompt"
                            : "Copy Prompt"}
                      </span>
                    </button>

                    <Link
                      href={specimen.previewPath}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-200 hover:text-white transition-colors"
                    >
                      <span>{isVi ? "Xem demo" : "Live Demo"}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-[#090b10] border border-dashed border-white/[0.14] p-6 text-center space-y-2 font-mono text-xs text-neutral-400">
            <p>
              {tab === "skills"
                ? isVi
                  ? "Các gói AI Agent SKILL.md đang được đóng gói và sẽ phát hành bên dưới."
                  : "Original AI Agent SKILL.md packs are currently queued in the pipeline below."
                : isVi
                  ? "Không tìm thấy specimen phù hợp với từ khóa."
                  : "No Woodblock specimens matched your current filter."}
            </p>
            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="px-3 py-1.5 rounded-lg bg-white/[0.08] text-white cursor-pointer"
              >
                {isVi ? "Xóa bộ lọc" : "Reset filter"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Next in Pipeline */}
      <div className="pt-8 mt-8 border-t border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
          <span>{isVi ? "SẮP PHÁT HÀNH MIỄN PHÍ (MIT)" : "NEXT IN PIPELINE · FREE MIT"}</span>
          <span>{isVi ? "ĐANG NHẬN ĐĂNG KÝ" : "WAITLIST OPEN"}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {UPCOMING_VAULT_BUNDLES.map((item) => (
            <div
              key={item.code}
              data-spotlight-card=""
              className="tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border border-white/[0.08] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <PonytailCanvasFrame
                  code={item.code}
                  label={isVi ? item.labelVi : item.labelEn}
                  heightClass="h-28"
                  rows={4}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-white">
                    {isVi ? item.titleVi : item.titleEn}
                  </span>
                  <span className="font-mono text-[11px] text-[#7dd3fc] shrink-0">
                    {isVi ? "[SẮP RA MẮT]" : "[COMING SOON]"}
                  </span>
                </div>
                <PonytailTextLine pattern=":: + / THINKAI WOODBLOCK" />
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <span className="font-mono text-[11px] text-neutral-400">
                  {isVi ? "ẤN BẢN MÃ NGUỒN MỞ" : "OPEN-SOURCE EDITION"}
                </span>
                <button
                  type="button"
                  data-coming-soon={isVi ? item.titleVi : item.titleEn}
                  data-coming-soon-slug={item.code.toLowerCase()}
                  onClick={() => setPendingModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-200 transition-colors cursor-pointer active:scale-95"
                >
                  {item.kind === "templates"
                    ? isVi
                      ? "Tải Template"
                      : "Download Template"
                    : isVi
                      ? "Cài Skill"
                      : "Install Skill"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ApiPendingModal
        isOpen={pendingModalOpen}
        onClose={() => setPendingModalOpen(false)}
        featureName={isVi ? "Bộ Mộc Bản Mã Nguồn Mở ThinkAI" : "ThinkAI Open-Source Woodblock Bundle"}
        endpointPath={PLATFORM_ENDPOINTS.vault}
      />
    </PlatformPageShell>
  );
}
