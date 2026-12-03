"use client";

import React, { useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { ArrowLeft, ExternalLink, Moon, Pause, Play, Sun } from "lucide-react";
import { ThinkAiOrbitalRadar } from "@/components/vault/specimens/ThinkAiOrbitalRadar";
import { ThinkAiTopographicContours } from "@/components/vault/specimens/ThinkAiTopographicContours";
import { ThinkAiBentoTelemetry } from "@/components/vault/specimens/ThinkAiBentoTelemetry";
import { useDocumentTheme } from "@/components/vault/specimens/webgl2-engine";

const SPECIMEN_META: Record<
  string,
  { title: string; sourceLabel: string; sourceUrl: string; hasShader: boolean }
> = {
  "thinkai-orbital-radar": {
    title: "ThinkAI Orbital Radar",
    sourceLabel: "PixilUI Radar (MIT)",
    sourceUrl: "https://pixilui.com/backgrounds/radar",
    hasShader: true,
  },
  "thinkai-topographic-contours": {
    title: "ThinkAI Topographic Contours",
    sourceLabel: "PixilUI Contours (MIT)",
    sourceUrl: "https://pixilui.com/backgrounds/contours",
    hasShader: true,
  },
  "thinkai-bento-telemetry": {
    title: "ThinkAI Bento Telemetry",
    sourceLabel: "Tailark Dusk Features Four (MIT)",
    sourceUrl:
      "https://github.com/tailark/blocks/blob/main/registry/bases/base/dusk/blocks/features/four.tsx",
    hasShader: false,
  },
};

export default function VaultSpecimenPreviewPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const meta = SPECIMEN_META[slug];
  const theme = useDocumentTheme();
  const [animateShader, setAnimateShader] = useState(true);

  if (!meta) {
    notFound();
  }

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("thinkai_theme", next);
    } catch {
      // ignore storage failure
    }
    window.dispatchEvent(new CustomEvent("thinkai:theme-changed", { detail: next }));
  };

  const isLight = theme === "light";

  return (
    <div
      className={`min-h-screen transition-colors px-5 sm:px-8 py-6 ${
        isLight ? "bg-[#f4f5f7] text-slate-900" : "bg-[#010103] text-[#ededed]"
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <header
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
            isLight
              ? "bg-white border-slate-900/12"
              : "bg-[#090b10] border-white/[0.1]"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/vault"
              className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold transition-colors ${
                isLight ? "text-slate-700 hover:text-slate-950" : "text-neutral-300 hover:text-white"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Vault</span>
            </Link>
            <span className="text-neutral-500">/</span>
            <h1 className="font-mono text-xs sm:text-sm font-bold">{meta.title}</h1>
            <a
              href={meta.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-[10px] ${
                isLight
                  ? "bg-slate-100 border-slate-900/12 text-slate-700 hover:text-slate-950"
                  : "bg-white/[0.05] border-white/[0.1] text-[#7dd3fc] hover:text-white"
              }`}
            >
              <span>{meta.sourceLabel}</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>

          <div className="flex items-center gap-2">
            {meta.hasShader && (
              <button
                type="button"
                onClick={() => setAnimateShader((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                  isLight
                    ? "bg-slate-100 hover:bg-slate-200 border-slate-900/12 text-slate-800"
                    : "bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.1] text-neutral-200"
                }`}
              >
                {animateShader ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{animateShader ? "Pause shader" : "Play shader"}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="preview-theme-toggle"
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Mode"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                isLight
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.12] text-white"
              }`}
            >
              {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{isLight ? "Light Paper" : "Obsidian Dark"}</span>
            </button>
          </div>
        </header>

        <main>
          {slug === "thinkai-orbital-radar" && <ThinkAiOrbitalRadar animate={animateShader} />}
          {slug === "thinkai-topographic-contours" && (
            <ThinkAiTopographicContours animate={animateShader} />
          )}
          {slug === "thinkai-bento-telemetry" && <ThinkAiBentoTelemetry />}
        </main>
      </div>
    </div>
  );
}
