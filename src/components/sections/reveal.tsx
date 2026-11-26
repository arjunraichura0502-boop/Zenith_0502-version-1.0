"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useZenith } from "@/components/providers/zenith-provider";

export function Reveal({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const { motion: motionMode } = useZenith();
  const isReduced = Boolean(prefersReducedMotion) || motionMode === "reduced";
  const offset = motionMode === "subtle" ? 8 : 16;

  return (
    <motion.div
      initial={isReduced ? false : { opacity: 0, y: offset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={
        isReduced
          ? { duration: 0 }
          : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
      }
    >
      {children}
    </motion.div>
  );
}
