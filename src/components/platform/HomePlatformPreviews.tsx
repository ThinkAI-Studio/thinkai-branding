"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Cpu, Check, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock, StaggerContainer, StaggerCard } from "@/components/tai-ui/MotionPrimitives";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { useLanguage } from "@/context/LanguageContext";

type BillingCycle = "monthly" | "annual" | "lifetime";

const COURSE_TRACKS = [
  {
    code: "01",
    level: "SYSTEMS",
    endpoint: "/v1/courses",
    en: {
      title: "Production Systems & K3s",
      desc: "Container hardening, Cloudflare Tunnel routing, Go API architecture, and PostgreSQL RLS.",
      cta: "Preview Track",
    },
    vi: {
      title: "Hệ Thống Production & K3s",
      desc: "Hardening container, định tuyến Cloudflare Tunnel, Go API và phân quyền PostgreSQL RLS.",
      cta: "Xem lộ trình",
    },
  },
  {
    code: "02",
    level: "AGENTS",
    endpoint: "/v1/courses",
    en: {
      title: "AI Agent Skills & MCP",
      desc: "Author portable SKILL.md playbooks, verification gates, and deterministic multi-agent flows.",
      cta: "Preview Track",
    },
    vi: {
      title: "AI Agent Skills & MCP",
      desc: "Thiết kế SKILL.md chuẩn xác, cổng kiểm chứng chất lượng và luồng multi-agent ổn định.",
      cta: "Xem lộ trình",
    },
  },
  {
    code: "03",
    level: "SPATIAL",
    endpoint: "/v1/courses",
    en: {
      title: "Spatial Web & Three.js GLSL",
      desc: "Custom vertex/fragment ocean shaders, ordered dithering, and GPU-composited motion.",
      cta: "Preview Track",
    },
    vi: {
      title: "Spatial Web & Three.js GLSL",
      desc: "Lập trình vertex/fragment shader đại dương, ordered dithering và chuyển động GPU.",
      cta: "Xem lộ trình",
    },
  },
];

const PRICING_TIERS = [
  {
    id: "starter",
    highlight: false,
    en: {
      name: "Starter",
      desc: "Open UI primitives and public engineering notes.",
      cta: "Choose Starter",
    },
    vi: {
      name: "Starter",
      desc: "Dùng thử UI primitives mở và tài liệu kỹ thuật công khai.",
      cta: "Chọn Starter",
    },
  },
  {
    id: "pro",
    highlight: true,
    en: {
      name: "Studio Pro",
      desc: "Full Vault templates, AI Agent Skills, and systems courses.",
      cta: "Choose Studio Pro",
    },
    vi: {
      name: "Studio Pro",
      desc: "Toàn bộ Vault templates, AI Agent Skills và khóa học hệ thống.",
      cta: "Chọn Studio Pro",
    },
  },
  {
    id: "team",
    highlight: false,
    en: {
      name: "Engineering Team",
      desc: "Multi-seat licenses, private skills, and architecture reviews.",
      cta: "Choose Team",
    },
    vi: {
      name: "Engineering Team",
      desc: "Bản quyền nhiều thành viên, private skills và review kiến trúc.",
      cta: "Chọn Gói Team",
    },
  },
];

export function HomeCoursesPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section
      id="courses-preview"
      className="relative z-20 bg-[#030305] py-20 sm:py-28 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 space-y-10">
        <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7dd3fc]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
              <span>{isVi ? "CHƯƠNG TRÌNH ĐÀO TẠO · /V1/COURSES" : "CURRICULUM · /V1/COURSES"}</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {isVi ? "Làm chủ kỹ năng đúng trọng tâm." : "Master the right systems to stay ahead."}
            </h2>
          </div>

          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] hover:border-[#38bdf8]/45 font-mono text-xs font-semibold text-white transition-all self-start sm:self-auto"
          >
            <span>{isVi ? "Xem toàn bộ Courses" : "Browse all courses"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </RevealBlock>

        <SpotlightGroup>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {COURSE_TRACKS.map((track) => {
              const copyTrack = isVi ? track.vi : track.en;
              return (
                <StaggerCard key={track.code}>
                  <div
                    data-spotlight-card=""
                    className="tai-spotlight-card tai-micro-bevel h-full rounded-xl bg-[#101216] border border-white/[0.08] p-6 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-neutral-400 tai-tabular">{track.code}</span>
                        <span className="px-2 py-0.5 rounded bg-[#2985b8]/15 border border-[#2985b8]/35 text-[#7dd3fc]">
                          {track.level} · API PENDING
                        </span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white tracking-tight">{copyTrack.title}</h3>
                        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{copyTrack.desc}</p>
                      </div>
                      <div className="space-y-2 pt-2">
                        <div className="h-3 w-full rounded tai-shimmer" />
                        <div className="h-3 w-4/5 rounded tai-shimmer" />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                      <span className="font-mono text-[11px] text-neutral-500">GO API PHASE 2</span>
                      <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="px-3.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-white cursor-pointer transition-colors active:scale-95"
                      >
                        {copyTrack.cta}
                      </button>
                    </div>
                  </div>
                </StaggerCard>
              );
            })}
          </StaggerContainer>
        </SpotlightGroup>
      </div>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName={isVi ? "Lộ trình Courses & Video Stream" : "Courses Curriculum & Video Stream"}
        endpointPath="/v1/courses"
      />
    </section>
  );
}

export function HomeVaultPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [tab, setTab] = useState<"templates" | "skills">("templates");
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section
      id="vault-preview"
      className="relative z-20 bg-[#08090c] py-20 sm:py-28 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Copy */}
          <RevealBlock className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7dd3fc]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
              <span>THINKAI VAULT · /V1/VAULT</span>
            </span>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              {isVi
                ? "Skills cho AI Agent. Templates để ship nhanh."
                : "Skills behind real systems. Templates to ship faster."}
            </h2>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              {isVi
                ? "Kho tài nguyên chuẩn sản xuất gồm Next.js templates, Figma kits và gói SKILL.md. Dữ liệu tải xuống sẽ nối trực tiếp R2 signed URL qua Go API ở Phase 2."
                : "Production Next.js templates, Figma kits, and portable SKILL.md bundles. Downloads connect to R2 signed URLs via Go API in Phase 2."}
            </p>

            {/* Spring-Animated Tab Switcher */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#030305] border border-white/[0.1]">
              <button
                type="button"
                onClick={() => setTab("templates")}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  tab === "templates" ? "text-black" : "text-neutral-400 hover:text-white"
                }`}
              >
                {tab === "templates" && (
                  <motion.span
                    layoutId="home-vault-tab"
                    transition={{ type: "spring", stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-white"
                  />
                )}
                <Layers className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Design Templates</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("skills")}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  tab === "skills" ? "text-black" : "text-neutral-400 hover:text-white"
                }`}
              >
                {tab === "skills" && (
                  <motion.span
                    layoutId="home-vault-tab"
                    transition={{ type: "spring", stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-white"
                  />
                )}
                <Cpu className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">AI Agent Skills</span>
              </button>
            </div>

            <div>
              <Link
                href="/vault"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#7dd3fc] hover:text-white transition-colors"
              >
                <span>{isVi ? "Mở trang Vault đầy đủ" : "Open full Vault workspace"}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealBlock>

          {/* Right 2x2 Skeleton Grid */}
          <SpotlightGroup className="lg:col-span-7">
            <StaggerContainer key={tab} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <StaggerCard key={`${tab}-${i}`}>
                  <div
                    data-spotlight-card=""
                    className="tai-spotlight-card tai-micro-bevel h-full rounded-xl bg-[#101216] border border-white/[0.08] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-lg tai-shimmer border border-white/[0.06]" />
                      <div className="flex items-center justify-between">
                        <div className="h-3.5 w-28 rounded tai-shimmer" />
                        <span className="font-mono text-[10px] text-[#7dd3fc] uppercase">
                          {tab === "templates" ? "NEXT.JS" : "SKILL.MD"}
                        </span>
                      </div>
                      <div className="h-2.5 w-4/5 rounded tai-shimmer" />
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                      <span className="font-mono text-[10px] text-neutral-500">SIGNED R2 PENDING</span>
                      <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-200 cursor-pointer transition-colors active:scale-95"
                      >
                        {tab === "templates"
                          ? isVi ? "Tải Template" : "Download"
                          : isVi ? "Cài Skill" : "Install Skill"}
                      </button>
                    </div>
                  </div>
                </StaggerCard>
              ))}
            </StaggerContainer>
          </SpotlightGroup>
        </div>
      </div>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName={tab === "templates" ? "ThinkAI Vault Templates" : "ThinkAI AI Agent Skills"}
        endpointPath={tab === "templates" ? "/v1/vault?kind=template" : "/v1/vault?kind=skill"}
      />
    </section>
  );
}

export function HomePricingSection() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  return (
    <section
      id="pricing-preview"
      className="relative z-20 bg-[#08090c] py-20 sm:py-28 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 space-y-10">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7dd3fc]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
              <span>{isVi ? "GÓI THÀNH VIÊN · /V1/PRICING" : "MEMBERSHIP · /V1/PRICING"}</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {isVi ? "Bảng giá minh bạch, sẵn sàng mở rộng." : "Transparent access, built to scale."}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#030305] border border-white/[0.1]">
              {(
                [
                  { id: "monthly", label: isVi ? "Tháng" : "Monthly" },
                  { id: "annual", label: isVi ? "Năm (-25%)" : "Annual (-25%)" },
                  { id: "lifetime", label: isVi ? "Trọn đời" : "Lifetime" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCycle(item.id)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                    cycle === item.id ? "text-black" : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {cycle === item.id && (
                    <motion.span
                      layoutId="home-pricing-cycle"
                      transition={{ type: "spring", stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              ))}
            </div>

            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 font-mono text-xs text-[#7dd3fc] hover:text-white transition-colors"
            >
              <span>{isVi ? "Chi tiết" : "Full pricing"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealBlock>

        <SpotlightGroup>
          <StaggerContainer className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {PRICING_TIERS.map((tier) => {
              const copyTier = isVi ? tier.vi : tier.en;
              return (
                <StaggerCard key={tier.id}>
                  <div
                    data-spotlight-card=""
                    className={`tai-spotlight-card tai-micro-bevel h-full rounded-xl p-6 flex flex-col justify-between gap-6 border ${
                      tier.highlight
                        ? "bg-[#101216] border-[#38bdf8]/45"
                        : "bg-[#101216] border-white/[0.08]"
                    }`}
                  >
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-white">{copyTier.name}</h3>
                        {tier.highlight && (
                          <span className="px-2.5 py-0.5 rounded-md bg-[#2985b8]/20 border border-[#38bdf8]/40 font-mono text-[10px] font-bold uppercase text-[#e8f6ff]">
                            {isVi ? "Khuyên dùng" : "Recommended"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-neutral-400">{copyTier.desc}</p>

                      <div className="py-4 border-y border-white/[0.08] space-y-2">
                        <div className="h-8 w-28 rounded-lg tai-shimmer" />
                        <div className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider">
                          {cycle} · GO API PRICING TABLE PENDING
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {Array.from({ length: 3 }).map((_, idx) => (
                          <div key={idx} className="flex items-center gap-2.5">
                            <Check className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                            <div className="h-2.5 w-full rounded tai-shimmer" />
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedTier(copyTier.name)}
                      className={`w-full py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-all active:scale-[0.98] ${
                        tier.highlight
                          ? "bg-white text-black hover:bg-neutral-200"
                          : "bg-white/[0.06] text-white hover:bg-white/[0.12] border border-white/[0.12]"
                      }`}
                    >
                      {copyTier.cta}
                    </button>
                  </div>
                </StaggerCard>
              );
            })}
          </StaggerContainer>
        </SpotlightGroup>

        <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
          <ShieldCheck className="w-4 h-4 text-[#4ade80]" />
          <span>
            {isVi
              ? "Thanh toán idempotent qua Go Webhook (Phase 2) · Không lưu dữ liệu thẻ ở trình duyệt."
              : "Idempotent Go Webhook checkout (Phase 2) · Zero card telemetry stored client-side."}
          </span>
        </div>
      </div>

      <ApiPendingModal
        isOpen={Boolean(selectedTier)}
        onClose={() => setSelectedTier(null)}
        featureName={selectedTier ? `Membership Checkout: ${selectedTier}` : "Membership Checkout"}
        endpointPath="/v1/pricing/checkout"
      />
    </section>
  );
}
