"use client";

import React, { useState, useEffect } from "react";
import { useReducedMotion } from "motion/react";

interface SectionItem {
  id: string;
  label: string;
}

const SECTIONS: SectionItem[] = [
  { id: "top", label: "HERO" },
  { id: "products", label: "PRODUCTS" },
  { id: "vault-preview", label: "VAULT" },
  { id: "terminal", label: "CLI" },
  { id: "skills", label: "STACK" },
  { id: "courses-preview", label: "COURSES" },
  { id: "pricing-preview", label: "PRICING" },
  { id: "faq", label: "FAQ" },
  { id: "calendar", label: "CALENDAR" },
  { id: "contact", label: "CONTACT" },
];

export function ScrollIndicator() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [isAtFooterZone, setIsAtFooterZone] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const maxScroll = Math.max(1, docHeight - winHeight);

      setScrollPct(Math.min(100, Math.max(0, Math.round((scrollY / maxScroll) * 100))));
      setIsAtFooterZone(maxScroll - scrollY <= 72);

      // Cumulative threshold: pick the last section whose top has crossed 45% of viewport
      const threshold = winHeight * 0.45;
      let currentIdx = 0;
      for (let i = 0; i < SECTIONS.length; i++) {
        const el = document.getElementById(SECTIONS[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          currentIdx = i;
        }
      }
      if (maxScroll - scrollY <= 48) {
        currentIdx = SECTIONS.length - 1;
      }

      setActiveIndex(currentIdx);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const displayIdx = hoveredIndex ?? activeIndex;
  const displaySection = SECTIONS[displayIdx] ?? SECTIONS[0];

  return (
    <nav
      aria-label="Page scroll progress"
      className={`scroll-indicator hidden md:flex fixed bottom-6 right-8 z-40 flex-col gap-2 px-3.5 py-2.5 rounded-xl bg-[#050609]/90 backdrop-blur-md border border-white/[0.1] shadow-[0_18px_48px_rgba(0,0,0,0.9)] select-none min-w-[205px] transition-opacity duration-200 ${
        isAtFooterZone ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Top Telemetry Row: Percentage + Active Section */}
      <div className="flex items-center justify-between gap-3 font-mono text-[10px] leading-none tracking-[0.14em]">
        <span className="text-[#ededed] font-bold tai-tabular">
          {String(scrollPct).padStart(2, "0")}%
        </span>
        <span className="text-neutral-400">
          {String(displayIdx + 1).padStart(2, "0")} · {displaySection.label}
        </span>
      </div>

      {/* Continuous Document Progress Hairline */}
      <div className="relative w-full h-[2px] rounded-full bg-white/[0.1] overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#38bdf8] to-[#ededed] rounded-full"
          style={{
            width: `${scrollPct}%`,
            transition: prefersReduced ? "none" : "width 0.12s linear",
          }}
        />
      </div>

      {/* Quick-Jump Section Ticks */}
      <div className="flex items-center justify-between gap-1 pt-0.5">
        {SECTIONS.map((section, idx) => {
          const isActive = activeIndex === idx;
          const isPassed = idx <= activeIndex;

          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-label={`Jump to ${section.label}`}
              aria-current={isActive ? "location" : undefined}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="scroll-indicator__item group relative flex-1 flex items-center justify-center py-1 cursor-pointer"
            >
              <span
                className={`block rounded-full transition-all duration-200 ${
                  isActive
                    ? "h-1.5 w-full bg-[#ededed]"
                    : isPassed
                      ? "h-1 w-full bg-[#38bdf8]/55 group-hover:bg-[#38bdf8]"
                      : "h-1 w-full bg-white/[0.14] group-hover:bg-white/[0.45]"
                }`}
              />
            </a>
          );
        })}
      </div>
    </nav>
  );
}
