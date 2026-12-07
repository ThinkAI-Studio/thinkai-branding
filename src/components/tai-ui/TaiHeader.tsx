"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@/components/tai-ui/icons";
import { LanguageTransition } from "./LanguageTransition";
import { PonytailFlipText } from "./PixelMotion";
import { ApiPendingModal } from "@/components/platform/ApiPendingModal";
import { useDialogTrap } from "@/hooks/use-dialog-trap";
import { useLanguage } from "@/context/LanguageContext";
import { copy } from "@/data/portfolio";
import { TAI_EASE, TAI_SPRING } from "@/lib/motion";

interface TaiHeaderProps {
  onOpenAbout?: () => void;
  onOpenContact?: () => void;
}

export function TaiHeader({ onOpenAbout, onOpenContact }: TaiHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { language, toggleLanguage, setLanguage } = useLanguage();
  const prefersReduced = useReducedMotion();
  const t = copy[language];
  const [isContactHidden, setIsContactHidden] = useState(false);
  const [isFooterHidden, setIsFooterHidden] = useState(false);
  const [isSweepHidden, setIsSweepHidden] = useState(false);
  const isHeaderHidden = isContactHidden || isFooterHidden || isSweepHidden;
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthPendingOpen, setIsAuthPendingOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const logoButtonRef = useRef<HTMLButtonElement>(null);
  const headerTransition = prefersReduced
    ? { duration: 0 }
    : { duration: 0.32, ease: TAI_EASE.luxury };

  // Track scroll position for header scrim (> 24px) & same-frame footer threshold check
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 24;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));

      // Same-frame scroll gate: hide dock as soon as footer top crosses dock bottom
      const footerEl = document.querySelector("footer");
      if (footerEl) {
        const dockHeight = window.innerWidth >= 640 ? 96 : 80;
        const rect = footerEl.getBoundingClientRect();
        const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20;
        const footerCrossed = (Math.round(rect.top) <= dockHeight || isAtBottom) && rect.bottom > 0;
        setIsFooterHidden((prev) => (prev !== footerCrossed ? footerCrossed : prev));
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const sliderTransition = prefersReduced
    ? { duration: 0 }
    : TAI_SPRING.pill;

  useEffect(() => {
    queueMicrotask(() => {
      setHoveredNav(null);
      setIsMobileMenuOpen(false);
    });
  }, [pathname]);

  // Hide header when scrolling into the CTA section (#contact)
  useEffect(() => {
    const contactEl = document.getElementById("contact");
    if (!contactEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsContactHidden(entry.isIntersecting && entry.boundingClientRect.top <= 120);
      },
      {
        rootMargin: "-120px 0px 0px 0px",
        threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
      }
    );

    observer.observe(contactEl);
    return () => observer.disconnect();
  }, []);

  useDialogTrap(isMobileMenuOpen, mobileMenuRef, () => setIsMobileMenuOpen(false));

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    };
    syncTheme();

    const onThemeChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ theme?: "light" | "dark" }>).detail;
      setTheme(detail?.theme === "light" ? "light" : "dark");
    };

    const onSweepState = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean }>).detail;
      setIsSweepHidden(Boolean(detail?.active));
    };

    window.addEventListener("thinkai:theme-changed", onThemeChanged);
    window.addEventListener("thinkai:theme-sweep-state", onSweepState);
    return () => {
      window.removeEventListener("thinkai:theme-changed", onThemeChanged);
      window.removeEventListener("thinkai:theme-sweep-state", onSweepState);
    };
  }, []);

  const handleThemeToggle = () => {
    setIsMobileMenuOpen(false);
    const nextTheme = theme === "light" ? "dark" : "light";
    const rect = logoButtonRef.current?.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("thinkai:theme-sweep-start", {
        detail: {
          targetTheme: nextTheme,
          logoX: rect ? rect.left + rect.width / 2 : 44,
          logoY: rect ? rect.top + rect.height / 2 : 34,
        },
      })
    );
  };

  const handleNavClick = (anchorId?: string) => {
    setIsMobileMenuOpen(false);
    if (anchorId) {
      const el = document.getElementById(anchorId);
      if (el) {
        el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
      }
    }
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push("/");
      return;
    }
    if (typeof window !== "undefined") {
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

  return (
    <>
      {/* ─── TOP HEADER SCRIM (Always protects nav above left-logo waterfall) ─── */}
      <motion.div
        data-tai-header-scrim=""
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: isHeaderHidden ? 0 : isScrolled ? 1 : 0.82,
        }}
        transition={headerTransition}
        className="fixed top-0 inset-x-0 h-20 sm:h-24 z-40 pointer-events-none select-none"
        style={{
          background: "linear-gradient(to bottom, rgba(3, 3, 5, 0.94) 0%, rgba(3, 3, 5, 0.72) 55%, rgba(3, 3, 5, 0) 100%)",
        }}
      >
        <div className="absolute inset-x-0 bottom-0 h-px bg-white/[0.08]" />
      </motion.div>

      <motion.header
        initial={{ opacity: 1, y: 0 }}
        animate={
          isHeaderHidden && !isMobileMenuOpen
            ? {
                opacity: 0,
                y: -14,
                transition: headerTransition,
              }
            : {
                opacity: 1,
                y: 0,
                transition: headerTransition,
              }
        }
        className="fixed top-0 inset-x-0 z-50 bg-transparent px-3.5 sm:px-10 lg:px-12 py-3.5 sm:py-6 flex items-center justify-between pointer-events-none select-none"
      >
        {/* Left: Pure Floating Logo Icon */}
        <div
          className={`flex items-center sm:justify-self-start ${
            isHeaderHidden && !isMobileMenuOpen ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          <button
            ref={logoButtonRef}
            type="button"
            onClick={handleLogoClick}
            className="group cursor-pointer flex items-center justify-center p-1 select-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
            aria-label="ThinkAI Studio"
          >
            <div className="relative w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              <Image
                src="/images/thinkai_studio_logo_opt.png"
                alt="ThinkAI Studio"
                fill
                sizes="28px"
                data-tai-logo="true"
                className="object-contain"
                priority
                fetchPriority="high"
                unoptimized
              />
            </div>
          </button>
        </div>

        {/* Center: Floating Navigation Links */}
        <nav
          onMouseLeave={() => setHoveredNav(null)}
          className={`hidden lg:flex lg:absolute lg:left-1/2 lg:-translate-x-1/2 items-center gap-1 ${
            isHeaderHidden ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          <button
            type="button"
            onClick={onOpenAbout}
            onMouseEnter={() => setHoveredNav("about")}
            onFocus={() => setHoveredNav("about")}
            onBlur={() => setHoveredNav(null)}
            className="relative h-9 inline-flex items-center justify-center px-3 rounded-[10px] text-[13px] font-medium tracking-tight text-neutral-300 hover:text-white transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer select-none"
          >
            {hoveredNav === "about" && (
              <motion.span
                layoutId="header-nav-hover-pill"
                transition={sliderTransition}
                className="absolute inset-0 rounded-[10px] bg-white/[0.08] border border-white/[0.1]"
              />
            )}
            <span className="relative z-10">
              <PonytailFlipText text={t.nav.about} />
            </span>
          </button>
          {[
            { href: "/moc-ban", label: t.nav.woodblock },
            { href: "/so-cong", label: t.nav.ledger },
            { href: "/courses", label: t.nav.courses },
            { href: "/customers", label: t.nav.customers },
            { href: "/community", label: t.nav.community },
          ].map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onMouseEnter={() => setHoveredNav(item.href)}
                onFocus={() => setHoveredNav(item.href)}
                onBlur={() => setHoveredNav(null)}
                className={`relative h-9 inline-flex items-center justify-center px-3 rounded-[10px] text-[13px] font-medium tracking-tight transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive ? "text-white" : "text-neutral-300 hover:text-white"
                }`}
              >
                {hoveredNav === item.href && (
                  <motion.span
                    layoutId="header-nav-hover-pill"
                    transition={sliderTransition}
                    className="absolute inset-0 rounded-[10px] bg-white/[0.08] border border-white/[0.1]"
                  />
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 inset-x-3 h-[1.5px] rounded-full bg-[#38bdf8]"
                  />
                )}
                <span className="relative z-10">
                  <PonytailFlipText text={item.label} />
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Uniform h-9 rounded-[10px] Controls */}
        <div
          className={`flex items-center sm:justify-self-end gap-2 ${
            isHeaderHidden && !isMobileMenuOpen ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {/* Unified Utility Capsule: Segmented Language Switcher + Orbital Theme Toggle */}
          <div className="h-9 inline-flex items-center p-[3px] rounded-[10px] bg-[#0d1016]/95 border border-white/[0.12] hover:border-white/[0.24] transition-colors select-none">
            <div
              data-testid="language-toggle-button"
              role="group"
              aria-label={t.nav.switchLangAria}
              onClick={toggleLanguage}
              title={t.nav.switchLangAria}
              className="group relative h-full hidden sm:inline-flex items-center cursor-pointer active:scale-[0.98]"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (language === "en") toggleLanguage();
                  else setLanguage("en");
                }}
                data-lang="en"
                data-tai-lang-active={language === "en" ? "true" : undefined}
                aria-pressed={language === "en"}
                aria-label="EN - Switch to English"
                className={`relative z-10 h-full w-8 flex items-center justify-center font-mono text-[11px] font-bold tracking-wider rounded-[7px] transition-colors cursor-pointer ${
                  language === "en" ? "text-[#030305] font-extrabold" : "text-neutral-400 hover:text-white"
                }`}
              >
                {language === "en" && (
                  <motion.span
                    layoutId="active-header-lang-slider"
                    className="absolute inset-0 bg-[#ededed] rounded-[7px]"
                    transition={sliderTransition}
                  />
                )}
                <span className="relative z-10">EN</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (language === "vi") toggleLanguage();
                  else setLanguage("vi");
                }}
                data-lang="vi"
                data-tai-lang-active={language === "vi" ? "true" : undefined}
                aria-pressed={language === "vi"}
                aria-label="VI - Chuyển sang Tiếng Việt"
                className={`relative z-10 h-full w-8 flex items-center justify-center font-mono text-[11px] font-bold tracking-wider rounded-[7px] transition-colors cursor-pointer ${
                  language === "vi" ? "text-[#030305] font-extrabold" : "text-neutral-400 hover:text-white"
                }`}
              >
                {language === "vi" && (
                  <motion.span
                    layoutId="active-header-lang-slider"
                    className="absolute inset-0 bg-[#ededed] rounded-[7px]"
                    transition={sliderTransition}
                  />
                )}
                <span className="relative z-10">VI</span>
              </button>
            </div>

            <span className="hidden sm:block w-px h-3.5 bg-white/[0.14] mx-1" aria-hidden="true" />

            <button
              type="button"
              data-testid="theme-toggle-button"
              onClick={handleThemeToggle}
              disabled={isSweepHidden}
              aria-label={
                theme === "light"
                  ? language === "vi" ? "Chuyển sang Dark Mode" : "Switch to Dark Mode"
                  : language === "vi" ? "Chuyển sang Light Mode" : "Switch to Light Mode"
              }
              title={
                theme === "light"
                  ? language === "vi" ? "Chuyển sang Dark Mode" : "Switch to Dark Mode"
                  : language === "vi" ? "Chuyển sang Light Mode" : "Switch to Light Mode"
              }
              className="h-full w-8 inline-flex items-center justify-center rounded-[7px] text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-[background-color,color,transform] cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span
                aria-hidden="true"
                className="relative w-3.5 h-3.5 rounded-full border border-current overflow-hidden inline-flex items-center"
              >
                <span
                  className="w-1/2 h-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                  style={{ transform: theme === "light" ? "translateX(100%)" : "translateX(0%)" }}
                />
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsAuthPendingOpen(true)}
            className="hidden sm:inline-flex items-center justify-center h-9 px-3.5 rounded-[10px] bg-[#0d1016]/95 hover:bg-[#151a24] border border-white/[0.12] hover:border-white/[0.24] text-[13px] font-medium text-neutral-200 hover:text-white transition-[border-color,background-color,color] cursor-pointer active:scale-[0.98]"
          >
            <PonytailFlipText text={language === "vi" ? "Đăng nhập" : "Sign in"} />
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-[10px] bg-[#ededed] hover:bg-white border border-white text-[#030305] text-[13px] font-semibold tracking-tight transition-[transform,background-color] cursor-pointer active:scale-[0.98] shrink-0 select-none"
          >
            <PonytailFlipText text={t.hero.primary} />
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Menu / Close Text Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="sm:hidden text-white hover:text-neutral-300 font-medium text-sm tracking-tight cursor-pointer px-1 py-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] select-none"
            aria-label="Toggle navigation menu"
          >
            <div className="relative h-[1.2em] w-14 overflow-hidden text-right flex items-center justify-end">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={isMobileMenuOpen ? "Close" : "Menu"}
                  initial={{ y: prefersReduced ? 0 : isMobileMenuOpen ? 14 : -14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: prefersReduced ? 0 : isMobileMenuOpen ? -14 : 14, opacity: 0 }}
                  transition={prefersReduced ? { duration: 0 } : { duration: 0.24, ease: TAI_EASE.luxury }}
                  className="block text-sm font-medium leading-none"
                >
                  {isMobileMenuOpen ? t.nav.close : t.nav.menu}
                </motion.span>
              </AnimatePresence>
            </div>
          </button>
        </div>
      </motion.header>

      {/* ─── AUTHENTIC THINKAI MOBILE NAVIGATION DRAWER (Upper Curtain with Grab Handle) ─── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-nav-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.24, ease: TAI_EASE.luxury }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-black/55 backdrop-blur-[2px] sm:hidden"
          />
        )}
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={prefersReduced ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
            animate={prefersReduced ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
            transition={headerTransition}
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            data-testid="mobile-nav-drawer"
            className="fixed top-0 inset-x-0 z-40 bg-[#090b10]/98 backdrop-blur-3xl pt-24 pb-4 px-6 border-b border-white/[0.08] shadow-[0_30px_80px_rgba(0,0,0,0.95)] sm:hidden flex flex-col justify-between"
          >
            {/* Big Bold Vertical Links - Stable direct rendering without stuck variant trap */}
            <div className="flex flex-col gap-3 text-3xl font-bold tracking-tight text-white pt-1">
              {[
                {
                  label: t.nav.about,
                  action: () => {
                    if (onOpenAbout) onOpenAbout();
                    else router.push("/about");
                  },
                },
                { label: t.nav.work, action: () => handleNavClick("products") },
                { label: t.nav.woodblock, action: () => router.push("/moc-ban") },
                { label: t.nav.ledger, action: () => router.push("/so-cong") },
                { label: t.nav.courses, action: () => router.push("/courses") },
                { label: t.nav.customers, action: () => router.push("/customers") },
                { label: t.nav.community, action: () => router.push("/community") },
                {
                  label: t.nav.contact,
                  action: () => {
                    if (onOpenContact) onOpenContact();
                    else handleNavClick("contact");
                  },
                },
                { label: t.nav.resume, action: () => router.push("/cv") },
              ].map((item) => (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      item.action();
                    }}
                    className="text-left text-white hover:text-neutral-300 active:scale-[0.98] transition-[transform,opacity,border-color,background-color,color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none cursor-pointer font-bold select-none"
                  >
                    {item.label}
                  </button>
                </div>
              ))}
            </div>

            {/* Mobile Language Switcher Row */}
            <div className="flex items-center justify-between py-3.5 border-y border-white/[0.10] my-3 text-xs font-mono">
              <div className="flex items-center gap-2 text-neutral-400 font-bold  tracking-wider text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 tai-led-glow" />
                <LanguageTransition langKey={language}>
                  <span>{language === "vi" ? "NGÔN NGỮ" : "LANGUAGE"}</span>
                </LanguageTransition>
              </div>
              <div className="relative inline-flex items-center p-[3px] bg-[#141414] border border-white/15 rounded-xl shadow-inner">
                <button
                  type="button"
                  onClick={() => {
                    if (language === "en") toggleLanguage();
                    else setLanguage("en");
                  }}
                  data-lang-mobile="en"
                  aria-label="EN - Switch to English"
                  className={`relative z-10 w-9 h-7 flex items-center justify-center text-xs font-mono font-bold tracking-wider rounded-xl transition-colors cursor-pointer select-none ${
                    language === "en" ? "text-black font-extrabold" : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {language === "en" && (
                    <motion.span
                      layoutId="active-mobile-lang-slider"
                      className="absolute inset-0 bg-white shadow-sm rounded-xl"
                      transition={sliderTransition}
                    />
                  )}
                  <span className="relative z-10">EN</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (language === "vi") toggleLanguage();
                    else setLanguage("vi");
                  }}
                  data-lang-mobile="vi"
                  aria-label="VI - Chuyển sang Tiếng Việt"
                  className={`relative z-10 w-9 h-7 flex items-center justify-center text-xs font-mono font-bold tracking-wider rounded-xl transition-colors cursor-pointer select-none ${
                    language === "vi" ? "text-black font-extrabold" : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {language === "vi" && (
                    <motion.span
                      layoutId="active-mobile-lang-slider"
                      className="absolute inset-0 bg-white shadow-sm rounded-xl"
                      transition={sliderTransition}
                    />
                  )}
                  <span className="relative z-10">VI</span>
                </button>
              </div>
            </div>

            {/* Bottom Featured Live Product Callout Card */}
            <div className="mt-2 mb-4">
              <a
                href="https://hostdeck.thinkai.id.vn"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between gap-3 group hover:bg-white/[0.08] transition-[transform,opacity,border-color,background-color,color]"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="relative w-12 h-10 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-[#161619]">
                    <Image
                      src="/images/products/hostdeck-screen.png"
                      alt="HostDeck Console"
                      fill
                      sizes="48px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    <div className="text-xs font-bold text-white tracking-tight truncate">
                      {language === "vi" ? "HostDeck đang hoạt động — Bare-Metal CLI" : "HostDeck is live — Bare-Metal CLI"}
                    </div>
                    <div className="text-[11px] font-mono text-neutral-400">
                      LIVE · BARE-METAL CLI
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-white shrink-0 transition-colors" />
              </a>
            </div>

            {/* Bottom Grab Bar Handle */}
            <div className="flex justify-center items-center py-2">
              <div className="flex flex-col gap-1 items-center">
                <div className="w-8 h-[2px] rounded-full bg-neutral-600/80" />
                <div className="w-8 h-[2px] rounded-full bg-neutral-600/80" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ApiPendingModal
        isOpen={isAuthPendingOpen}
        onClose={() => setIsAuthPendingOpen(false)}
        featureName={language === "vi" ? "Đăng nhập & Tài khoản Studio" : "Studio Sign In & Account"}
        endpointPath="/v1/auth/session"
      />
    </>
  );
}
