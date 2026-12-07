"use client";

import React, { useState } from "react";
import { KeyRound, User, Bookmark, CreditCard } from "@/components/tai-ui/icons";
import { PlatformPageShell } from "@/components/platform/PlatformSkeleton";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { PonytailCanvasFrame, PonytailTextLine } from "@/components/tai-ui/PonytailPlaceholder";
import { PLATFORM_ENDPOINTS } from "@/lib/platform/contracts";
import { useLanguage } from "@/context/LanguageContext";

export default function AccountPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [section, setSection] = useState<"profile" | "plan" | "saved" | "tokens">("profile");
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <PlatformPageShell
      eyebrow={isVi ? "Không gian thành viên" : "Member Workspace"}
      title={isVi ? "Tài khoản Studio & CLI Tokens" : "Studio Account & CLI Tokens"}
      subtitle={
        isVi
          ? "Quản lý gói thành viên, mục Vault đã lưu và CLI tokens có giới hạn quyền."
          : "Manage active entitlements, saved Vault templates, and scoped CLI tokens."
      }
      endpointPath={PLATFORM_ENDPOINTS.account}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-2">
          {(
            [
              { id: "profile", label: isVi ? "Hồ sơ & Phiên" : "Profile & Session", icon: User },
              { id: "plan", label: isVi ? "Gói & Thanh toán" : "Active Plan & Billing", icon: CreditCard },
              { id: "saved", label: isVi ? "Mục Mộc Bản đã lưu" : "Saved Woodblock Items", icon: Bookmark },
              { id: "tokens", label: isVi ? "Token CLI & API" : "CLI & API Tokens", icon: KeyRound },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border font-mono text-xs font-semibold transition-colors cursor-pointer ${
                  section === item.id
                    ? "bg-[#101216] border-[#2985b8]/60 text-white tai-micro-bevel"
                    : "bg-[#08090c] border-white/[0.06] text-neutral-400 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 text-[#38bdf8]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Account Skeleton Panel */}
        <div
          data-spotlight-card=""
          className="lg:col-span-8 tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border border-white/[0.08] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider">
                Active View · {section}
              </div>
              <h2 className="text-xl font-bold text-white mt-1">Authentication Required</h2>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer self-start"
            >
              {isVi ? "Đăng ký truy cập sớm" : "Request Early Access"}
            </button>
          </div>

          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[#040507] border border-white/[0.08]">
              <PonytailTextLine pattern=":: + / SESSION-IDENTITY · [AUTH REQUIRED]" />
            </div>
            <div className="p-3.5 rounded-lg bg-[#040507] border border-white/[0.08]">
              <PonytailTextLine pattern=". : + / ENTITLEMENT-LEDGER · [STANDBY]" />
            </div>
            <PonytailCanvasFrame code="CLI-KEY" label="SCOPED TOKEN VAULT" heightClass="h-24" rows={3} />
          </div>
        </div>
      </div>

      <ApiPendingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        featureName="Studio Account & OAuth2 / Magic Link"
        endpointPath={PLATFORM_ENDPOINTS.account}
      />
    </PlatformPageShell>
  );
}
