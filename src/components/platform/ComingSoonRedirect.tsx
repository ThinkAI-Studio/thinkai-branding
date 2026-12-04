"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type Notice = { label: string; slug: string };

export function ComingSoonRedirect() {
  const router = useRouter();
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest<HTMLElement>("[data-coming-soon]");
      if (!trigger) return;
      event.preventDefault();
      event.stopPropagation();
      setNotice({
        label: trigger.dataset.comingSoon || (isVi ? "Tính năng này" : "This feature"),
        slug: trigger.dataset.comingSoonSlug || "feature",
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [isVi]);

  useEffect(() => {
    if (!notice || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setNotice(null);
      router.push(`/offline?from=${encodeURIComponent(notice.slug)}`);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [notice, router]);

  if (!notice) return null;
  const goPlay = () => {
    const slug = notice.slug;
    setNotice(null);
    router.push(`/offline?from=${encodeURIComponent(slug)}`);
  };

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[100] w-[min(24rem,calc(100vw-2.5rem))] overflow-hidden rounded-xl border border-white/15 bg-[#090b10]/95 p-4 text-white shadow-[0_20px_60px_rgba(0,0,0,.55)] backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.16em] text-sky-300">
            {isVi ? "Đang hoàn thiện" : "In the pipeline"}
          </p>
          <p className="mt-1 text-sm font-semibold">
            {notice.label} · {isVi ? "chưa phát hành" : "coming soon"}
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            {isVi
              ? "Sắp đưa bạn tới trò chơi nhỏ…"
              : "Taking you to a little game…"}
          </p>
        </div>
        <button
          type="button"
          aria-label={isVi ? "Đóng thông báo" : "Dismiss notice"}
          onClick={() => setNotice(null)}
          className="rounded p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <button
        type="button"
        onClick={goPlay}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-300/40 bg-sky-300/10 px-3 py-2 font-mono text-xs font-bold text-sky-100 hover:bg-sky-300/20"
      >
        {isVi ? "Chơi ngay" : "Play now"} <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </aside>
  );
}
