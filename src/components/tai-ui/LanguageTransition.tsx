"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { TAI_EASE } from "@/lib/motion";

interface LanguageTransitionProps {
  children: React.ReactNode;
  langKey: string;
  className?: string;
  as?: "div" | "span" | "h1" | "h2" | "h3" | "p";
}

const motionMap = {
  div: motion.div,
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
};

export function LanguageTransition({
  children,
  langKey,
  className = "",
  as: Component = "div",
}: LanguageTransitionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    const PlainTag = Component;
    return <PlainTag className={className}>{children}</PlainTag>;
  }

  const MotionComponent = motionMap[Component] || motion.div;

  return (
    <MotionComponent
      key={langKey}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: TAI_EASE.luxury }}
      className={className}
    >
      {children}
    </MotionComponent>
  );
}
