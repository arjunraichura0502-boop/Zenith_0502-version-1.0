"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";

const HeroScene = dynamic(() => import("@/components/3d/hero-scene"), { ssr: false, loading: () => null });

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setTimeout(() => setSceneReady(true), 150);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#e8eff7]">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_62%,rgba(216,183,111,0.46)_0%,rgba(220,232,226,0.6)_24%,rgba(232,239,247,0.95)_62%,#f7f5ef_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[32%] rounded-[100%] bg-[#344b5d]/95 shadow-[0_-26px_80px_rgba(180,155,112,0.3)]" />
      {sceneReady && !prefersReducedMotion ? <div aria-hidden className="absolute inset-0 opacity-80 transition-opacity duration-1000"><HeroScene /></div> : null}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f7f5ef]/60 via-transparent to-[#f7f5ef]/75" />

      <div className="pointer-events-none relative z-10 flex flex-col items-center px-6 pb-20 text-center">
        <motion.div initial={prefersReducedMotion ? false : { opacity: 0, y: 24, letterSpacing: "0.6em" }} animate={{ opacity: 1, y: 0, letterSpacing: "0.35em" }} transition={prefersReducedMotion ? { duration: 0 } : { duration: 1.2, ease: [0.16, 1, 0.3, 1] }}>
          <h1 className="font-display text-6xl font-semibold text-foreground sm:text-7xl md:text-8xl lg:text-9xl">ZENITH</h1>
        </motion.div>
        <motion.p initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.8, delay: 0.45 }} className="mt-10 font-display text-3xl tracking-wide text-foreground sm:text-4xl md:text-5xl">
          Explore Beyond Limits.
        </motion.p>
        <motion.p initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.8, delay: 0.65 }} className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          A world of knowledge, innovation and opportunity — built to help you learn, create, discover and achieve more.
        </motion.p>
        <motion.div initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.8, delay: 0.85 }} className="pointer-events-auto mt-10 flex flex-col gap-4 sm:flex-row">
          <Link href="#welcome" className="group relative overflow-hidden rounded-md bg-primary px-8 py-3 text-sm font-medium tracking-wide text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(52,75,93,0.22)]">
            <span className="relative z-10">Explore ZENITH</span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </Link>
          <Link href="#academy" className="rounded-md border border-primary/35 bg-background/30 px-8 py-3 text-sm font-medium tracking-wide text-primary transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-white/60">
            Discover Your Potential
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
