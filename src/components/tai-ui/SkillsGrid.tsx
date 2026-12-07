"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { TechLogo } from "@/components/tai-ui/TechLogos";
import { SpotlightGroup } from "@/components/tai-ui/SpotlightCard";
import { RevealBlock, StaggerContainer, StaggerCard } from "@/components/tai-ui/MotionPrimitives";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

type StackLayerId = "WEB" | "DEVOPS" | "DESIGNER";
type StackFilter = "ALL" | StackLayerId;

interface StackModule {
  id: string;
  index: string;
  name: string;
  layer: StackLayerId;
  roleVi: string;
  roleEn: string;
  contextVi: string;
  contextEn: string;
  signal: string;
}

const STACK_LAYERS: { id: StackLayerId; code: string; labelVi: string; labelEn: string }[] = [
  {
    id: "WEB",
    code: "01",
    labelVi: "Giao diện & Đồ họa thời gian thực",
    labelEn: "Frontend & Real-Time Graphics",
  },
  {
    id: "DEVOPS",
    code: "02",
    labelVi: "Hạ tầng, Container & Bảo mật",
    labelEn: "Infrastructure, Containers & Security",
  },
  {
    id: "DESIGNER",
    code: "03",
    labelVi: "Hệ thống thiết kế & Chuyển động",
    labelEn: "Design Systems & Motion Craft",
  },
];

const STACK_MODULES: StackModule[] = [
  // 01. WEB
  {
    id: "nextjs-16",
    index: "01",
    name: "Next.js 16",
    layer: "WEB",
    roleVi: "App Router, RSC & Static Edge Export",
    roleEn: "App Router, RSC & Static Edge Export",
    contextVi: "Đóng gói 24 routes tĩnh/SSG cho ThinkAI Studio & hệ thống tài liệu kỹ thuật.",
    contextEn: "Powers 24 static/SSG routes for ThinkAI Studio and technical documentation.",
    signal: "24 ROUTES · SSG",
  },
  {
    id: "react-19",
    index: "02",
    name: "React 19",
    layer: "WEB",
    roleVi: "Concurrent UI & Component Architecture",
    roleEn: "Concurrent UI & Component Architecture",
    contextVi: "Kiến trúc state độc lập cho interactive terminal, vault preview và bộ lọc stack.",
    contextEn: "Drives isolated interactive state across terminal, vault previews, and stack filters.",
    signal: "CONCURRENT UI",
  },
  {
    id: "typescript",
    index: "03",
    name: "TypeScript",
    layer: "WEB",
    roleVi: "Strict Type Contracts & Zero-Any Schemas",
    roleEn: "Strict Type Contracts & Zero-Any Schemas",
    contextVi: "Kiểm soát toàn bộ contract dữ liệu i18n, pricing matrix và CLI diagnostics.",
    contextEn: "Enforces strict contracts across i18n payloads, pricing matrices, and CLI schemas.",
    signal: "STRICT · 0 ERR",
  },
  {
    id: "tailwind-v4",
    index: "04",
    name: "Tailwind CSS v4",
    layer: "WEB",
    roleVi: "CSS-First Tokens & Spatial Grid",
    roleEn: "CSS-First Tokens & Spatial Grid",
    contextVi: "Định nghĩa surface tokens (#08090c, #101318) và bố cục bất đối xứng 12-cột.",
    contextEn: "Defines obsidian surface tokens (#08090c, #101318) and 12-col asymmetric grids.",
    signal: "TOKENS · V4",
  },
  {
    id: "gsap-motion",
    index: "05",
    name: "GSAP + Motion",
    layer: "WEB",
    roleVi: "Spring Physics & Reduced-Motion Safe",
    roleEn: "Spring Physics & Reduced-Motion Safe",
    contextVi: "Điều phối shared layoutId tabs, marquee review và fallback tĩnh khi reduced motion.",
    contextEn: "Orchestrates shared layoutId tabs, marquees, and static reduced-motion fallbacks.",
    signal: "60FPS · SPRING",
  },
  {
    id: "threejs-glsl",
    index: "06",
    name: "Three.js / GLSL",
    layer: "WEB",
    roleVi: "Multi-Pass GLB Pixel & Shader World",
    roleEn: "Multi-Pass GLB Pixel & Shader World",
    contextVi: "Render vệ tinh 3D NASA CALIPSO dạng Bayer pixel/Ponytail + laser quỹ đạo đốt núi.",
    contextEn: "Renders 3D NASA CALIPSO satellite via Bayer pixel/Ponytail + orbital laser terrain.",
    signal: "WEBGL · 3-PASS",
  },

  // 02. DEVOPS
  {
    id: "linux",
    index: "07",
    name: "Linux",
    layer: "DEVOPS",
    roleVi: "Systemd Units, Cgroups & Host Hardening",
    roleEn: "Systemd Units, Cgroups & Host Hardening",
    contextVi: "Quản trị node bare-metal, cgroup resource limits và service daemon tự phục hồi.",
    contextEn: "Manages bare-metal nodes, cgroup limits, and self-healing systemd service units.",
    signal: "KERNEL · SYSTEMD",
  },
  {
    id: "go",
    index: "08",
    name: "Go",
    layer: "DEVOPS",
    roleVi: "ThinkAI CLI & Low-Latency Edge Proxy",
    roleEn: "ThinkAI CLI & Low-Latency Edge Proxy",
    contextVi: "Xây dựng binary `thinkai` CLI không phụ thuộc runtime để kiểm tra health & local AI.",
    contextEn: "Builds zero-dependency `thinkai` CLI binaries for health checks and local AI.",
    signal: "STATIC BINARY",
  },
  {
    id: "docker-podman",
    index: "09",
    name: "Docker & Podman",
    layer: "DEVOPS",
    roleVi: "Rootless Containers & Multi-Stage Builds",
    roleEn: "Rootless Containers & Multi-Stage Builds",
    contextVi: "Đóng gói service tối giản image size, tách biệt runtime và build dependencies.",
    contextEn: "Packages minimal multi-stage images with rootless isolation and strict boundaries.",
    signal: "OCI · ROOTLESS",
  },
  {
    id: "k8s-k3s",
    index: "10",
    name: "Kubernetes & K3s",
    layer: "DEVOPS",
    roleVi: "Lightweight Clusters & Declarative Rollout",
    roleEn: "Lightweight Clusters & Declarative Rollout",
    contextVi: "Vận hành K3s cluster gọn nhẹ cho workload nội bộ với rolling update không downtime.",
    contextEn: "Operates lightweight K3s clusters for internal workloads with zero-downtime rollouts.",
    signal: "K3S · HA",
  },
  {
    id: "gha-argocd",
    index: "11",
    name: "GitHub Actions + Argo CD",
    layer: "DEVOPS",
    roleVi: "CI Verification Gates & GitOps Sync",
    roleEn: "CI Verification Gates & GitOps Sync",
    contextVi: "Tự động typecheck, lint, Playwright E2E gate trước khi Argo CD đồng bộ manifest.",
    contextEn: "Automates typecheck, lint, and Playwright E2E gates prior to Argo CD GitOps sync.",
    signal: "GITOPS · CI/CD",
  },
  {
    id: "tailscale-trivy",
    index: "12",
    name: "Tailscale + Trivy",
    layer: "DEVOPS",
    roleVi: "Zero-Trust Mesh & Vulnerability Scanning",
    roleEn: "Zero-Trust Mesh & Vulnerability Scanning",
    contextVi: "Mã hóa mesh nội bộ qua WireGuard và quét CVE container/filesystem trước deploy.",
    contextEn: "Secures private mesh via WireGuard and scans container/FS CVEs before deploy.",
    signal: "ZERO-TRUST · CVE",
  },

  // 03. DESIGNER
  {
    id: "design-systems",
    index: "13",
    name: "Design Systems & Tokens",
    layer: "DESIGNER",
    roleVi: "Semantic Tokens & Accessibility Contrast",
    roleEn: "Semantic Tokens & Accessibility Contrast",
    contextVi: "Chuẩn hóa bảng màu anti-halation (#ededed trên #08090c) và focus ring tức thì.",
    contextEn: "Standardizes anti-halation contrast (#ededed on #08090c) and instant focus rings.",
    signal: "WCAG AA · TOKENS",
  },
  {
    id: "figma",
    index: "14",
    name: "Figma",
    layer: "DESIGNER",
    roleVi: "Component Specs & Spatial Blueprinting",
    roleEn: "Component Specs & Spatial Blueprinting",
    contextVi: "Dựng blueprint `.pen` / Figma trước khi đồng bộ 1:1 xuống Next.js production DOM.",
    contextEn: "Authors `.pen` / Figma spatial blueprints synced 1:1 to Next.js production DOM.",
    signal: "BLUEPRINT 1:1",
  },
  {
    id: "typography",
    index: "15",
    name: "Typography & Art Direction",
    layer: "DESIGNER",
    roleVi: "Editorial Hierarchy & Tabular Mono",
    roleEn: "Editorial Hierarchy & Tabular Mono",
    contextVi: "Kết hợp Geist & Barlow Condensed cùng JetBrains Mono cho thông số kỹ thuật.",
    contextEn: "Pairs Geist & Barlow Condensed with JetBrains Mono for technical telemetry.",
    signal: "EDITORIAL · MONO",
  },
  {
    id: "motion-design",
    index: "16",
    name: "Motion Design",
    layer: "DESIGNER",
    roleVi: "Tactile Micro-Feedback & Zero Jank",
    roleEn: "Tactile Micro-Feedback & Zero Jank",
    contextVi: "Chỉ animate transform/opacity, giữ phản hồi nút bấm và chuyển tab mượt mà.",
    contextEn: "Restricts motion to transform/opacity for crisp, jank-free state transitions.",
    signal: "TRANSFORM ONLY",
  },
  {
    id: "prototyping",
    index: "17",
    name: "Prototyping",
    layer: "DESIGNER",
    roleVi: "Interactive PoCs & Browser Verification",
    roleEn: "Interactive PoCs & Browser Verification",
    contextVi: "Thử nghiệm shader, CLI TUI và layout thực tế trực tiếp trên Chromium headless.",
    contextEn: "Validates shaders, CLI TUI concepts, and layouts live in headless Chromium.",
    signal: "LIVE PROTOTYPE",
  },
];

function renderSkillIcon(id: string): React.ReactNode {
  const wellClass =
    "w-9 h-9 rounded-lg bg-[#08090c] border border-white/[0.08] flex items-center justify-center shrink-0 text-[#ededed]";
  const iconClass = "w-5 h-5 object-contain";

  switch (id) {
    case "nextjs-16":
      return (
        <span className={wellClass}>
          <TechLogo name="Next.js 16" className={iconClass} />
        </span>
      );
    case "react-19":
      return (
        <span className={wellClass}>
          <TechLogo name="React" className={iconClass} />
        </span>
      );
    case "typescript":
      return (
        <span className={wellClass}>
          <TechLogo name="TypeScript" className={iconClass} />
        </span>
      );
    case "tailwind-v4":
      return (
        <span className={wellClass}>
          <TechLogo name="Tailwind CSS" className={iconClass} />
        </span>
      );
    case "gsap-motion":
      return (
        <div className="flex items-center gap-1.5">
          <span className={wellClass}>
            <TechLogo name="GSAP" className={iconClass} />
          </span>
          <span className={wellClass}>
            <TechLogo name="Motion" className={iconClass} />
          </span>
        </div>
      );
    case "threejs-glsl":
      return (
        <span className={wellClass}>
          <TechLogo name="Three.js" className={iconClass} />
        </span>
      );
    case "linux":
      return (
        <span className={wellClass}>
          <TechLogo name="Linux" className={iconClass} />
        </span>
      );
    case "go":
      return (
        <span className={wellClass}>
          <TechLogo name="Go" className={iconClass} />
        </span>
      );
    case "docker-podman":
      return (
        <div className="flex items-center gap-1.5">
          <span className={wellClass}>
            <TechLogo name="Docker" className={iconClass} />
          </span>
          <span className={wellClass}>
            <TechLogo name="Podman" className={iconClass} />
          </span>
        </div>
      );
    case "k8s-k3s":
      return (
        <span className={wellClass}>
          <TechLogo name="Kubernetes & K3s" className={iconClass} />
        </span>
      );
    case "gha-argocd":
      return (
        <div className="flex items-center gap-1.5">
          <span className={wellClass}>
            <TechLogo name="GitHub Actions" className={iconClass} />
          </span>
          <span className={wellClass}>
            <TechLogo name="Argo CD" className={iconClass} />
          </span>
        </div>
      );
    case "tailscale-trivy":
      return (
        <div className="flex items-center gap-1.5">
          <span className={wellClass}>
            <TechLogo name="Tailscale" className={iconClass} />
          </span>
          <span className={wellClass}>
            <TechLogo name="Trivy" className={iconClass} />
          </span>
        </div>
      );
    case "design-systems":
      return (
        <span className={wellClass}>
          <TechLogo name="Design Systems" className={iconClass} />
        </span>
      );
    case "figma":
      return (
        <span className={wellClass}>
          <TechLogo name="Figma" className={iconClass} />
        </span>
      );
    case "typography":
      return (
        <span className={wellClass}>
          <TechLogo name="Typography" className={iconClass} />
        </span>
      );
    case "motion-design":
      return (
        <span className={wellClass}>
          <TechLogo name="Motion Design" className={iconClass} />
        </span>
      );
    case "prototyping":
    default:
      return (
        <span className={wellClass}>
          <TechLogo name="Prototyping" className={iconClass} />
        </span>
      );
  }
}

export function SkillsGrid() {
  const { language } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isVi = language === "vi";

  const [activeFilter, setActiveFilter] = useState<StackFilter>("ALL");
  const [selectedId, setSelectedId] = useState<string>("threejs-glsl");

  const visibleLayers =
    activeFilter === "ALL"
      ? STACK_LAYERS
      : STACK_LAYERS.filter((layer) => layer.id === activeFilter);

  const selectedModule =
    STACK_MODULES.find((item) => item.id === selectedId) ?? STACK_MODULES[0];

  const filterOptions: { id: StackFilter; label: string; count: string }[] = [
    { id: "ALL", label: "ALL", count: "17" },
    { id: "WEB", label: "WEB", count: "06" },
    { id: "DEVOPS", label: "DEVOPS", count: "06" },
    { id: "DESIGNER", label: "DESIGNER", count: "05" },
  ];

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage lg:ml-auto lg:w-[84%] p-6 sm:p-10 lg:p-12">
          {/* Header + Interactive Layer Filter Bar */}
          <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-sky-400">
              <span>04</span>
              <span className="text-neutral-600">/</span>
              <span>{isVi ? "KIẾN TRÚC CÔNG NGHỆ" : "ENGINEERING STACK"}</span>
            </div>
            <h2
              id="skills-heading"
              className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#ededed]"
            >
              {isVi
                ? "Stack vận hành thực chiến."
                : "Production engineering stack."}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-neutral-400 leading-relaxed">
              {isVi
                ? "17 công nghệ cốt lõi chia thành 3 tầng Web, DevOps và Design — chọn hoặc rê chuột vào từng module để xem vai trò thực tế trong ThinkAI."
                : "17 core modules organized across Web, DevOps, and Design — hover or select any module to inspect its exact production role inside ThinkAI."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={isVi ? "Lọc theo tầng công nghệ" : "Filter stack by layer"}
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#08090c] p-1.5 self-start lg:self-auto"
          >
            {filterOptions.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveFilter(tab.id);
                    if (tab.id !== "ALL") {
                      const firstInLayer = STACK_MODULES.find((m) => m.layer === tab.id);
                      if (firstInLayer) setSelectedId(firstInLayer.id);
                    }
                  }}
                  className={cn(
                    "relative px-3.5 py-2 rounded-lg font-mono text-xs tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                    isActive
                      ? "text-[#030305] font-bold"
                      : "text-neutral-400 hover:text-[#ededed]"
                  )}
                >
                  {isActive &&
                    (prefersReduced ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-[#ededed]"
                      />
                    ) : (
                      <motion.span
                        layoutId="stack-filter-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-[#ededed]"
                      />
                    ))}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "text-[11px]",
                        isActive ? "text-neutral-700" : "text-neutral-400"
                      )}
                    >
                      {tab.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </RevealBlock>

        {/* 3-Layer Stack Blueprint Matrix */}
        <SpotlightGroup className="mt-7 space-y-6">
          {visibleLayers.map((layer) => {
            const modules = STACK_MODULES.filter((m) => m.layer === layer.id);
            return (
              <div key={layer.id} className="space-y-3">
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-sky-400">{layer.code}</span>
                    <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#ededed]">
                      {layer.id}
                    </span>
                    <span className="hidden sm:inline text-xs text-neutral-500">
                      — {isVi ? layer.labelVi : layer.labelEn}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-500">
                    {modules.length.toString().padStart(2, "0")} MODULES
                  </span>
                </div>

                <StaggerContainer staggerDelay={0.04} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {modules.map((mod) => {
                    const isSelected = selectedModule.id === mod.id;
                    return (
                      <StaggerCard key={mod.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setSelectedId(mod.id)}
                          onFocus={() => setSelectedId(mod.id)}
                          onClick={() => setSelectedId(mod.id)}
                          className={cn(
                            "tai-spotlight-card tai-surface-card group w-full h-full text-left rounded-2xl border p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                            isSelected
                              ? "border-sky-400/50 bg-[#10141d]"
                              : "border-white/[0.08] bg-[#090b10] hover:border-white/[0.18]"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2">
                              {renderSkillIcon(mod.id)}
                            </div>
                            <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                              {mod.index}
                            </span>
                          </div>

                          <h3 className="mt-3.5 text-sm font-semibold tracking-tight text-[#ededed] group-hover:text-white">
                            {mod.name}
                          </h3>
                          <p className="mt-1 text-xs text-neutral-400 leading-relaxed line-clamp-1">
                            {isVi ? mod.roleVi : mod.roleEn}
                          </p>
                        </button>
                      </StaggerCard>
                    );
                  })}
                </StaggerContainer>
              </div>
            );
          })}
        </SpotlightGroup>

        {/* Live Production Context Inspector Bar */}
        <div
          aria-live="polite"
          className="mt-8 rounded-2xl border border-white/[0.10] bg-[#08090c] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
              <span className="text-sky-400">[{selectedModule.index}]</span>
              <span className="text-[#ededed] font-bold">{selectedModule.name}</span>
              <span className="text-neutral-600">·</span>
              <span className="text-neutral-400">{selectedModule.layer}</span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              {isVi ? selectedModule.contextVi : selectedModule.contextEn}
            </p>
          </div>
          <div className="shrink-0 font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-lg border border-sky-400/30 bg-sky-500/10 text-sky-300 self-start sm:self-center">
            {selectedModule.signal}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

export default SkillsGrid;
