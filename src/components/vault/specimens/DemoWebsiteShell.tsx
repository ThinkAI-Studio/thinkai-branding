"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy } from "@/components/tai-ui/icons";
import { VAULT_SPECIMENS } from "@/data/vault-specimens";
import { useLanguage } from "@/context/LanguageContext";

interface DemoWebsiteShellProps {
  slug: string;
  background: React.ReactNode;
  hasShader?: boolean;
  animate?: boolean;
  onToggleAnimate?: () => void;
  interactiveControls?: React.ReactNode;
  showcaseContent?: React.ReactNode;
}

async function writeClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function DemoWebsiteShell({
  slug,
  background,
  interactiveControls,
  showcaseContent,
}: DemoWebsiteShellProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [copied, setCopied] = useState(false);

  const specimen = useMemo(
    () => VAULT_SPECIMENS.find((item) => item.slug === slug) ?? VAULT_SPECIMENS[0],
    [slug]
  );

  const isSeasonal = specimen.nativeMode === "seasonal";

  const handleCopy = async () => {
    const ok = await writeClipboard(specimen.masterPrompt);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      data-vault-specimen-view={slug}
      data-tone={specimen.nativeMode}
      className={`min-h-screen relative overflow-hidden flex flex-col ${
        isSeasonal ? "bg-[#FAF8F5] text-[#141414]" : "bg-[#010103] text-[#f5f5f7]"
      }`}
    >
      {/* Full-bleed Native Background Layer */}
      <div className="fixed inset-0 z-0 overflow-hidden">{background}</div>

      {/* Flat Frameless Minimal Top Navigation */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-6 pb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link
            href="/moc-ban"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="1.5"
                y="1.5"
                width="15"
                height="15"
                rx="4"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M5.5 11.5C7 8 11 8 12.5 11.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span>YourSite</span>
          </Link>

          <nav
            aria-label={isVi ? "Điều hướng trang mẫu" : "Sample template navigation"}
            className={`hidden sm:flex items-center gap-6 text-[13px] ${
              isSeasonal ? "text-neutral-500" : "text-neutral-400"
            }`}
          >
            <a href="#customize" className={isSeasonal ? "hover:text-black" : "hover:text-white"}>
              {isVi ? "Sản phẩm" : "Product"}
            </a>
            <a href="#customize" className={isSeasonal ? "hover:text-black" : "hover:text-white"}>
              {isVi ? "Khách hàng" : "Customers"}
            </a>
            <a href="#customize" className={isSeasonal ? "hover:text-black" : "hover:text-white"}>
              {isVi ? "Bảng giá" : "Pricing"}
            </a>
            <a href="#customize" className={isSeasonal ? "hover:text-black" : "hover:text-white"}>
              {isVi ? "Tài liệu" : "Docs"}
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/moc-ban"
            className={`hidden sm:inline-flex items-center gap-1 text-[13px] transition-colors ${
              isSeasonal ? "text-neutral-600 hover:text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isVi ? "Mộc Bản" : "Woodblock"}</span>
          </Link>

          <button
            type="button"
            data-preview-copy-prompt={slug}
            data-copied={copied ? "true" : "false"}
            onClick={() => void handleCopy()}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-opacity hover:opacity-90 ${
              isSeasonal ? "bg-[#141414] text-white" : "bg-white text-[#09090b]"
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? (isVi ? "Đã sao chép" : "Copied") : isVi ? "Sao chép prompt" : "Copy Prompt"}</span>
          </button>
        </div>
      </header>

      {/* Centered Editorial Hero */}
      <main
        id="customize"
        className="relative z-10 w-full max-w-2xl mx-auto px-6 pt-10 sm:pt-14 pb-10 text-center flex flex-col items-center gap-5 pointer-events-none"
      >
        <h1 className="text-4xl sm:text-[56px] font-medium tracking-[-0.035em] leading-[1.06]">
          {isVi ? (
            <>
              Bắt đầu tùy biến{" "}
              <br />
              website của bạn
            </>
          ) : (
            <>
              Let&apos;s customize{" "}
              <br />
              your website
            </>
          )}
        </h1>

        <p
          className={`text-sm sm:text-[15px] leading-relaxed max-w-md ${
            isSeasonal ? "text-neutral-600" : "text-neutral-400"
          }`}
        >
          {isVi
            ? "Khởi tạo từ nền động này, thay nội dung sản phẩm của riêng bạn và triển khai ngay."
            : "Start from this live background, swap the copy for your own product, and ship cleanly."}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1 pointer-events-auto">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-medium cursor-pointer transition-opacity hover:opacity-90 ${
              isSeasonal ? "bg-[#141414] text-white" : "bg-white text-[#09090b]"
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? (isVi ? "Đã copy" : "Copied") : "Copy Prompt"}</span>
          </button>

          <Link
            href="/moc-ban"
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-medium border transition-colors ${
              isSeasonal
                ? "border-black/15 text-[#141414] hover:bg-black/5"
                : "border-white/20 text-neutral-200 hover:bg-white/10"
            }`}
          >
            <span>{isVi ? "Quay lại Mộc Bản" : "Back to Woodblock"}</span>
          </Link>
        </div>
      </main>

      {/* Optional Bento Component Showcase */}
      {showcaseContent && (
        <section className="relative z-10 w-full max-w-5xl mx-auto px-6 pt-2 pb-12 pointer-events-auto">
          {showcaseContent}
        </section>
      )}

      {/* Compact Floating Control Dock for Interactive Backgrounds */}
      {interactiveControls && (
        <div className="fixed bottom-5 right-5 z-20 pointer-events-auto max-w-[calc(100vw-2.5rem)]">
          {interactiveControls}
        </div>
      )}
    </div>
  );
}
