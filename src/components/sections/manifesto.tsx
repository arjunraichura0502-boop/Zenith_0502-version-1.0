"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

const STATEMENT_WORDS = [
  "Learn",
  "with",
  "discipline.",
  "Create",
  "with",
  "intention.",
  "Connect",
  "with",
  "purpose.",
  "Grow",
  "without",
  "limits.",
];

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const wordOpacities: MotionValue<number>[] = STATEMENT_WORDS.map((_, i) => {
    const start = i / STATEMENT_WORDS.length;
    const end = start + 1 / STATEMENT_WORDS.length;
    return useTransform(scrollYProgress, [start, end], [0.15, 1]);
  });

  return (
    <section
      id="manifesto"
      ref={ref}
      className="zenith-midnight-grid flex min-h-screen items-center justify-center overflow-hidden px-6 py-24"
    >
      <div className="mx-auto max-w-4xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 font-mono text-xs uppercase tracking-[0.3em] text-[#6F6F6F]"
        >
          The ZENITH Manifesto
        </motion.p>

        <h2 className="font-display text-3xl font-medium leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
          {STATEMENT_WORDS.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              style={{ opacity: wordOpacities[i] }}
              className="inline-block"
            >
              {word}{" "}
            </motion.span>
          ))}
        </h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mx-auto mt-10 max-w-md text-base leading-[1.6] text-[#A0A0A0]"
        >
          A workspace built on the belief that deep work, honest craft, and
          community-driven progress are the foundations of meaningful growth.
        </motion.p>
      </div>
    </section>
  );
}
