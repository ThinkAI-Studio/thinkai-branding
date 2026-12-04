"use client";

import React, { useState } from "react";
import { notFound, useParams } from "next/navigation";
import { VAULT_SPECIMENS } from "@/data/vault-specimens";
import { ThinkAiOrbitalRadar } from "@/components/vault/specimens/ThinkAiOrbitalRadar";
import { ThinkAiTopographicContours } from "@/components/vault/specimens/ThinkAiTopographicContours";
import { ThinkAiBentoTelemetry } from "@/components/vault/specimens/ThinkAiBentoTelemetry";
import { ThinkAiAlpinePeaksPreview } from "@/components/vault/specimens/ThinkAiAlpinePeaksPreview";
import { ThinkAiOverchargePreview } from "@/components/vault/specimens/ThinkAiOverchargePreview";
import { ThinkAiSatelliteBeamPreview } from "@/components/vault/specimens/ThinkAiSatelliteBeamPreview";
import { ThinkAiMoonlitOceanPreview } from "@/components/vault/specimens/ThinkAiMoonlitOceanPreview";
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
      {slug === "thinkai-moonlit-3d-ocean" && (
        <ThinkAiMoonlitOceanPreview animate={animateShader} onToggleAnimate={toggleAnimate} />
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
    </>
  );
}
