"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface SpotlightGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  radius?: number;
}

/**
 * Neighborhood gradient-border flashlight group (MengTo/Skills gradient-border-flashlight).
 * Uses a single document pointermove + single rAF + IntersectionObserver with batched
 * getBoundingClientRect() reads before writing unclamped --mouse-x / --mouse-y.
 */
export function SpotlightGroup({
  children,
  className,
  radius = 255,
  ...props
}: SpotlightGroupProps) {
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const group = groupRef.current;
    if (!group || typeof window === "undefined") return;

    const coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (coarse || reduced) return;

    const cards = new Set<HTMLElement>();
    const visible = new Set<HTMLElement>();
    let rafId = 0;
    let pointer: { x: number; y: number } | null = null;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visible.add(el);
          else {
            visible.delete(el);
            el.style.setProperty("--spotlight-opacity", "0");
          }
        }
      },
      { threshold: 0.01 }
    );

    const registerCards = () => {
      const found = group.querySelectorAll<HTMLElement>("[data-spotlight-card]");
      found.forEach((el) => {
        if (!cards.has(el)) {
          cards.add(el);
          io.observe(el);
        }
      });
    };

    registerCards();
    const mo = new MutationObserver(registerCards);
    mo.observe(group, { childList: true, subtree: true });

    const clearAll = () => {
      pointer = null;
      for (const el of cards) {
        el.style.setProperty("--spotlight-opacity", "0");
      }
    };

    const update = () => {
      rafId = 0;
      if (!pointer) return;
      const targets = Array.from(visible);
      if (targets.length === 0) return;

      const rects = targets.map((el) => el.getBoundingClientRect());
      for (let i = 0; i < targets.length; i++) {
        const el = targets[i];
        const rect = rects[i];
        if (!el || !rect) continue;
        const x = pointer.x - rect.left;
        const y = pointer.y - rect.top;
        const dx = Math.max(0, -x, x - rect.width);
        const dy = Math.max(0, -y, y - rect.height);
        const lit = Math.hypot(dx, dy) < radius;
        if (lit) {
          el.style.setProperty("--mouse-x", `${x}px`);
          el.style.setProperty("--mouse-y", `${y}px`);
          el.style.setProperty("--spotlight-opacity", "1");
        } else {
          el.style.setProperty("--spotlight-opacity", "0");
        }
      }
    };

    const schedule = () => {
      if (!rafId && pointer) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer = { x: e.clientX, y: e.clientY };
      schedule();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("blur", clearAll);
    document.addEventListener("mouseleave", clearAll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("blur", clearAll);
      document.removeEventListener("mouseleave", clearAll);
    };
  }, [radius]);

  return (
    <div ref={groupRef} className={className} {...props}>
      {children}
    </div>
  );
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function SpotlightCard({
  children,
  className,
  ...props
}: SpotlightCardProps) {
  return (
    <div
      data-spotlight-card=""
      className={cn(
        "tai-spotlight-card tai-micro-bevel rounded-xl bg-[#101216] border border-white/[0.08]",
        className
      )}
      {...props}
    >
      <div className="relative z-[1] h-full">{children}</div>
    </div>
  );
}
