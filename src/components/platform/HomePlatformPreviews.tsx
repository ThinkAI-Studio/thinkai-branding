"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Cpu, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock, StaggerContainer, StaggerCard } from "@/components/tai-ui/MotionPrimitives";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import {
  PonytailCanvasFrame,
  PonytailTextLine,
  PonytailMetricSlot,
} from "@/components/tai-ui/PonytailPlaceholder";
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
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:ml-auto lg:w-[84%] p-6 sm:p-10 lg:p-12 space-y-10">
          <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#ededed]">
                {isVi ? "Làm chủ kỹ năng đúng trọng tâm." : "Master the right systems to stay ahead."}
              </h2>
            </div>

            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101318] hover:bg-[#171c24] border border-white/[0.12] hover:border-[#38bdf8]/45 font-mono text-xs font-semibold text-[#ededed] transition-[border-color,background-color] self-start sm:self-auto"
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
                          {track.level} · {isVi ? "SẮP TRIỂN KHAI" : "COMING SOON"}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white tracking-tight">{copyTrack.title}</h3>
                        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{copyTrack.desc}</p>
                      </div>
                      <div className="space-y-1.5 pt-2">
                        <PonytailTextLine pattern=":: / + : = - . [SYLLABUS MODULES]" />
                        <PonytailTextLine pattern="+ : . - / = : . [HANDS-ON LABS]" />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                      <span className="font-mono text-[11px] text-neutral-500">
                        {isVi ? "BẢN STUDIO" : "STUDIO EDITION"}
                      </span>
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
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:mr-auto lg:w-[84%] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Copy */}
          <RevealBlock className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">
              THINKAI VAULT · /V1/VAULT
            </span>

            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#ededed] leading-tight">
              {isVi
                ? "Skills cho AI Agent. Templates để ship nhanh."
                : "Skills behind real systems. Templates to ship faster."}
            </h2>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              {isVi
                ? "Kho tài nguyên chuẩn sản xuất gồm Next.js templates, Figma kits và gói SKILL.md. Hệ thống tải xuống trực tiếp đang được hoàn thiện và sẽ sớm triển khai."
                : "Production Next.js templates, Figma kits, and portable SKILL.md bundles. Direct bundle downloads are being finalized and will launch soon."}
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
                      <PonytailCanvasFrame
                        code={tab === "templates" ? `TPL-0${i + 1}` : `SKL-0${i + 1}`}
                        label={tab === "templates" ? "NEXT.JS SPECIMEN" : "SKILL.MD BUNDLE"}
                        heightClass="h-28"
                      />
                      <div className="flex items-center justify-between">
                        <PonytailTextLine
                          pattern={tab === "templates" ? ":: + / UI-KIT-0" + (i + 1) : ":: + / AGENT-SPEC-0" + (i + 1)}
                        />
                        <span className="font-mono text-[10px] text-[#7dd3fc] uppercase shrink-0 ml-2">
                          {tab === "templates" ? "NEXT.JS" : "SKILL.MD"}
                        </span>
                      </div>
                      <PonytailTextLine pattern="+ . : = - . [AWAITING RELEASE]" />
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                      <span className="font-mono text-[10px] text-neutral-500">
                        {isVi ? "SẮP TRIỂN KHAI" : "COMING SOON"}
                      </span>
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
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:mr-auto lg:w-[84%] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 5 Cols: Calm Editorial Heading + Billing Cycle + Link */}
            <RevealBlock className="lg:col-span-5 space-y-6">
              <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">
                COURSES &amp; MEMBERSHIP · /V1/PRICING
              </span>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#ededed] leading-tight">
                {isVi ? "Bảng giá minh bạch, sẵn sàng mở rộng." : "Transparent access, built to scale."}
              </h2>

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

              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500 pt-2">
                <ShieldCheck className="w-4 h-4 text-[#4ade80] shrink-0" />
                <span>
                  {isVi
                    ? "Thanh toán an toàn, minh bạch (Sắp triển khai) · Không lưu dữ liệu thẻ."
                    : "Secure, transparent checkout (Coming Soon) · Zero card telemetry client-side."}
                </span>
              </div>
            </RevealBlock>

            {/* Right 7 Cols: 3 Architectural Specification Index Rows */}
            <SpotlightGroup className="lg:col-span-7">
              <StaggerContainer className="space-y-3.5">
                {PRICING_TIERS.map((tier, idx) => {
                  const copyTier = isVi ? tier.vi : tier.en;
                  const codeStr = String(idx + 1).padStart(2, "0");
                  return (
                    <StaggerCard key={tier.id}>
                      <div
                        data-spotlight-card=""
                        className={`tai-spotlight-card tai-surface-card relative rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                          tier.highlight
                            ? "bg-[#161a23] border-[#38bdf8]/45"
                            : "bg-[#101318] border-white/[0.08]"
                        }`}
                      >
                        {tier.highlight && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-4 bottom-4 w-[3px] rounded-r bg-[#38bdf8]"
                          />
                        )}
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2.5 font-mono text-[11px]">
                            <span className={tier.highlight ? "text-[#7dd3fc] font-bold" : "text-neutral-500"}>
                              {codeStr}
                            </span>
                            <h3 className="text-base sm:text-lg font-semibold text-[#ededed] tracking-tight">
                              {copyTier.name}
                            </h3>
                            {tier.highlight && (
                              <span className="px-2 py-0.5 rounded bg-[#2985b8]/20 border border-[#38bdf8]/40 text-[10px] font-bold uppercase text-[#e8f6ff]">
                                {isVi ? "Khuyên dùng" : "Pro"}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-neutral-400">{copyTier.desc}</p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right hidden sm:block">
                            <PonytailMetricSlot
                              placeholder={tier.id === "starter" ? "$00" : "$--"}
                              label={cycle.toUpperCase()}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedTier(copyTier.name)}
                            className={`px-4 py-2 rounded-lg font-mono text-xs font-bold cursor-pointer transition-[background-color,border-color,color,transform] active:scale-[0.98] whitespace-nowrap ${
                              tier.highlight
                                ? "bg-[#ededed] text-black hover:bg-white"
                                : "bg-white/[0.06] text-[#ededed] hover:bg-white/[0.12] border border-white/[0.12]"
                            }`}
                          >
                            {copyTier.cta}
                          </button>
                        </div>
                      </div>
                    </StaggerCard>
                  );
                })}
              </StaggerContainer>
            </SpotlightGroup>
          </div>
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
