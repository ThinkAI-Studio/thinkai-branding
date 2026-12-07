"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, X } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";

type NoticeMode = "coming-soon" | "notified";

type Notice = {
  id: number;
  label: string;
  mode: NoticeMode;
};

let noticeSeq = 0;

function ComingSoonPromptCard({
  notice,
  isVi,
  onPlay,
  onStay,
}: {
  notice: Notice;
  isVi: boolean;
  onPlay: () => void;
  onStay: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) {
      queueMicrotask(() => setReducedMotion(true));
      return;
    }

    const started = Date.now();
    const interval = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - started) / 1000);
      setSecondsLeft(Math.max(1, 4 - elapsedSec));
    }, 250);

    const timer = window.setTimeout(onPlay, 4000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
    };
  }, [onPlay]);

  return (
    <aside
      role="status"
      aria-live="polite"
      data-testid="coming-soon-floatbox"
      className="fixed bottom-5 right-5 z-[140] w-[min(25rem,calc(100vw-2.5rem))] overflow-hidden rounded-xl border border-white/15 bg-[#090b10]/95 p-4 text-white shadow-[0_20px_60px_rgba(0,0,0,.6)] backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[.14em] text-sky-300">
            <span className="text-[#fda4af]" aria-hidden="true">
              (\ (\
            </span>
            <span>
              {notice.mode === "notified"
                ? isVi
                  ? "ĐÃ LƯU THÔNG BÁO"
                  : "NOTIFY SAVED"
                : isVi
                  ? "ĐANG HOÀN THIỆN"
                  : "IN THE PIPELINE"}
            </span>
          </div>

          <p className="text-sm font-semibold text-white leading-snug">
            {notice.mode === "notified"
              ? isVi
                ? `Đã ghi nhận email cho ${notice.label}.`
                : `Saved early-access alert for ${notice.label}.`
              : `${notice.label} · ${isVi ? "chưa phát hành" : "coming soon"}`}
          </p>

          <p className="text-xs text-neutral-300 leading-relaxed">
            {reducedMotion
              ? isVi
                ? "Bạn có muốn ghé chơi mini-game ASCII trong lúc chờ không?"
                : "Want to play our ASCII mini-game while we finish shipping?"
              : isVi
                ? `Ghé chơi mini-game ASCII trong lúc chờ nhé? Tự chuyển sau ${secondsLeft}s…`
                : `Jump into our ASCII mini-game while waiting? Redirecting in ${secondsLeft}s…`}
          </p>
        </div>

        <button
          type="button"
          aria-label={isVi ? "Đóng thông báo" : "Dismiss notice"}
          onClick={onStay}
          className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white cursor-pointer transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPlay}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/45 bg-sky-300/15 px-3 py-2 font-mono text-xs font-bold text-sky-100 hover:bg-sky-300/25 cursor-pointer transition-colors"
        >
          <span>{isVi ? "Chơi ngay" : "Play now"}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          data-testid="coming-soon-stay-btn"
          onClick={onStay}
          className="inline-flex items-center rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 font-mono text-xs font-semibold text-neutral-300 hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
        >
          {isVi ? "Ở lại" : "Stay here"}
        </button>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-white/10 motion-reduce:hidden"
      >
        <div
          key={notice.id}
          className="h-full origin-left bg-sky-400"
          style={{ animation: "tai-coming-soon-bar 4s linear forwards" }}
        />
      </div>
      <style>{`@keyframes tai-coming-soon-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }`}</style>
    </aside>
  );
}

export function ComingSoonRedirect() {
  const router = useRouter();
  const pathname = usePathname();
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (pathname === "/offline") {
      queueMicrotask(() => setNotice(null));
    }
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest<HTMLElement>("[data-coming-soon]");
      if (!trigger) return;
      event.preventDefault();
      event.stopPropagation();
      noticeSeq += 1;
      setNotice({
        id: noticeSeq,
        label: trigger.dataset.comingSoon || (isVi ? "Tính năng này" : "This feature"),
        mode: "coming-soon",
      });
    };

    const onPrompt = (event: Event) => {
      const detail = (event as CustomEvent<{ label?: string; mode?: NoticeMode }>).detail;
      noticeSeq += 1;
      setNotice({
        id: noticeSeq,
        label: detail?.label || (isVi ? "Tính năng này" : "This feature"),
        mode: detail?.mode === "notified" ? "notified" : "coming-soon",
      });
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("thinkai:coming-soon-prompt", onPrompt);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("thinkai:coming-soon-prompt", onPrompt);
    };
  }, [isVi]);

  const goPlay = useCallback(() => {
    setNotice(null);
    window.dispatchEvent(new Event("thinkai:close-pending-modals"));
    router.push("/offline");
  }, [router]);

  const handleStay = useCallback(() => {
    setNotice(null);
  }, []);

  if (!notice || pathname === "/offline") return null;

  return (
    <ComingSoonPromptCard
      key={notice.id}
      notice={notice}
      isVi={isVi}
      onPlay={goPlay}
      onStay={handleStay}
    />
  );
}
