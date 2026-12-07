"use client";

import React, { useState } from "react";
import { notFound, useParams } from "next/navigation";
import { VAULT_SPECIMENS } from "@/data/vault-specimens";
import { ArrowLeft } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";
import { ThinkAiOrbitalRadar } from "@/components/vault/specimens/ThinkAiOrbitalRadar";
import { ThinkAiTopographicContours } from "@/components/vault/specimens/ThinkAiTopographicContours";
import { ThinkAiBentoTelemetry } from "@/components/vault/specimens/ThinkAiBentoTelemetry";
import { ThinkAiAlpinePeaksPreview } from "@/components/vault/specimens/ThinkAiAlpinePeaksPreview";
import { ThinkAiOverchargePreview } from "@/components/vault/specimens/ThinkAiOverchargePreview";
import { ThinkAiSatelliteBeamPreview } from "@/components/vault/specimens/ThinkAiSatelliteBeamPreview";
import { ThinkAiHalftoneOceanPreview } from "@/components/vault/specimens/ThinkAiHalftoneOceanPreview";
import { ThinkAiHomelabRackPreview } from "@/components/vault/specimens/ThinkAiHomelabRackPreview";
import { ThinkAiFourSeasonsPreview } from "@/components/vault/specimens/ThinkAiFourSeasonsPreview";
import { ThinkAiGlyphMatrixPreview } from "@/components/vault/specimens/ThinkAiGlyphMatrixPreview";

export default function VaultSpecimenPreviewPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const exists = VAULT_SPECIMENS.some((item) => item.slug === slug);
  const [animateShader, setAnimateShader] = useState(true);

  if (!exists) {
    notFound();
  }

  const toggleAnimate = () => setAnimateShader((prev) => !prev);

  return (
    <>
      {slug === "thinkai-orbital-radar" && (
        <ThinkAiOrbitalRadar animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-topographic-contours" && (
        <ThinkAiTopographicContours animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-bento-telemetry" && <ThinkAiBentoTelemetry />}
      {slug === "thinkai-alpine-3d-peaks" && (
        <ThinkAiAlpinePeaksPreview animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-overcharge-ignition" && (
        <ThinkAiOverchargePreview animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-orbital-satellite-beam" && (
        <ThinkAiSatelliteBeamPreview animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-halftone-ocean-canvas" && (
        <ThinkAiHalftoneOceanPreview animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-homelab-3d-rack" && (
        <ThinkAiHomelabRackPreview animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-four-seasons-atmosphere" && (
        <ThinkAiFourSeasonsPreview animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-glyph-matrix-canvas" && (
        <ThinkAiGlyphMatrixPreview animate={animateShader} onToggleAnimate={toggleAnimate} />
      )}
      {slug === "thinkai-research" && <ThinkAiResearchPreview />}
    </>
  );
}

function ThinkAiResearchPreview() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const steps = [
    ["01", isVi ? "Xác định câu hỏi" : "Scope the question", isVi ? "Làm rõ quyết định, đối tượng, địa điểm, thời gian và mức độ nghiên cứu." : "Set the decision, audience, place, timeframe, and depth."],
    ["02", isVi ? "Tìm nhiều loại nguồn" : "Search across sources", isVi ? "Đối chiếu nghiên cứu, hồ sơ công khai, bằng sáng chế, báo cáo thường niên và tài liệu kỹ thuật." : "Compare research, public records, patents, annual reports, and engineering sources."],
    ["03", isVi ? "Kiểm chứng từng luận điểm" : "Verify each claim", isVi ? "Truy vết luận điểm tới bằng chứng, ghi nhận giới hạn và tìm chứng cứ ngược." : "Trace important claims to evidence, record limitations, and seek counter-evidence."],
    ["04", isVi ? "Tổng hợp minh bạch" : "Synthesize transparently", isVi ? "Tách bạch điều đã biết, suy luận, tranh luận và điểm còn bỏ ngỏ." : "Separate what is known, inferred, disputed, and still unknown."],
  ];

  return (
    <main className="min-h-screen bg-[#010103] text-white px-5 py-10 sm:px-10 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <a href="/moc-ban" className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300 hover:text-white">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isVi ? "Mộc Bản" : "Woodblock"}</span>
        </a>
        <div className="mt-16 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-300">
            {isVi ? "Kỹ năng Research · MCP Sắp ra mắt" : "Research Skill · MCP Coming Soon"}
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">
            {isVi ? "Bằng chứng trước kết luận." : "Evidence before certainty."}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-400 sm:text-lg">
            {isVi
              ? "Quy trình nghiên cứu thực tiễn: kiểm chứng nguồn, cân bằng góc nhìn và nêu rõ điều chưa chắc chắn. Không tuyên bố có kết nối nào nếu thực tế chưa khả dụng."
              : "A practical research workflow that checks sources, balances perspectives, and makes uncertainty visible. No connector is claimed unless it is actually available."}
          </p>
        </div>
        <ol className="mt-12 grid gap-3 sm:grid-cols-2">
          {steps.map(([number, title, detail]) => (
            <li key={number} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <span className="font-mono text-xs text-sky-300">{number}</span>
              <h2 className="mt-4 text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-400">{detail}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 rounded-xl border border-sky-300/20 bg-sky-300/[0.05] p-4 font-mono text-xs leading-6 text-sky-100">
          {isVi
            ? "KẾT NỐI MCP RESEARCH: SẮP RA MẮT · CHỈ DÙNG CÔNG CỤ DUYỆT WEB HIỆN CÓ VÀ TÀI LIỆU NGƯỜI DÙNG CUNG CẤP"
            : "MCP RESEARCH CONNECTORS: COMING SOON · USE ONLY AVAILABLE BROWSING TOOLS AND USER-PROVIDED MATERIALS"}
        </p>
      </div>
    </main>
  );
}
