"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/admin") || raw.startsWith("/admin/login") || raw.startsWith("//")) {
    return "/admin";
  }
  return raw;
}

export default function AdminLoginPage() {
  const { language, toggleLanguage } = useLanguage();
  const isVi = language === "vi";

  const [token, setToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim() }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(
          json.error ??
            (isVi ? "Passkey quản trị không hợp lệ." : "Invalid admin passkey.")
        );
        return;
      }
      const nextParam = new URLSearchParams(window.location.search).get("next");
      window.location.assign(sanitizeNextPath(nextParam));
    } catch {
      setErrorMsg(isVi ? "Không thể kết nối máy chủ." : "Network error while authenticating.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tai-studio-root min-h-screen bg-[#010103] text-[#ededed] flex items-center justify-center p-6">
      <div className="tai-surface-card w-full max-w-md rounded-2xl bg-[#090b10] border border-white/[0.1] p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.85)] space-y-6">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#2985b8]/15 border border-[#38bdf8]/35 font-mono text-[11px] uppercase tracking-wider text-[#7dd3fc]">
            <Lock className="w-3.5 h-3.5" />
            <span>{isVi ? "KHU VỰC QUẢN TRỊ" : "RESTRICTED CONSOLE"}</span>
          </span>
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] font-mono text-xs font-bold text-neutral-300 cursor-pointer"
          >
            {language === "en" ? "VI" : "EN"}
          </button>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {isVi ? "Đăng nhập ThinkAI ERP" : "ThinkAI ERP Sign In"}
          </h1>
          <p className="text-xs font-mono text-neutral-400 leading-relaxed">
            {isVi
              ? "Nhập Admin Passkey (ADMIN_API_TOKEN) để mở khóa bảng điều khiển vận hành."
              : "Enter your Admin Passkey (ADMIN_API_TOKEN) to unlock studio operations."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-passkey" className="block font-mono text-[11px] uppercase tracking-wider text-neutral-400">
              {isVi ? "Passkey quản trị" : "Admin Passkey"}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-passkey"
                name="token"
                type="password"
                required
                autoComplete="current-password"
                data-testid="admin-passkey-input"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#050609] border border-white/[0.12] font-mono text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#38bdf8]"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              data-testid="admin-login-error"
              className="px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/35 font-mono text-xs text-red-400"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            data-testid="admin-login-submit"
            className="w-full py-2.5 px-4 rounded-xl bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? isVi
                ? "Đang xác thực..."
                : "Authenticating..."
              : isVi
                ? "Mở khóa Admin"
                : "Unlock Admin"}
          </button>
        </form>

        <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-neutral-400">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isVi ? "Về trang chủ" : "Back to site"}</span>
          </Link>
          <span className="text-[10px] text-neutral-500">HttpOnly HMAC Session</span>
        </div>
      </div>
    </div>
  );
}
