"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";

const STATS = [
  { value: "6", label: "Learning Tracks" },
  { value: "12+", label: "Digital Blueprints" },
  { value: "4", label: "Companion Guides" },
  { value: "∞", label: "Creative Potential" },
];

const DISCIPLINE_CAPTIONS = [
  { num: "01", label: "Architecture", href: "#portfolio" },
  { num: "02", label: "Learning Tracks", href: "#academy" },
  { num: "03", label: "Digital Blueprints", href: "#market" },
  { num: "04", label: "Member Feedback", href: "#feedback" },
];

export function Hero() {
  const { setBrandModalOpen, setUpdatesModalOpen } = useZenith();
  const sectionRef = useRef<HTMLElement>(null);
  const [typed, setTyped] = useState("");
  const fullText = "Learn deeper. Build cleanly. Reach your summit.";
  const typedRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const startDelay = 600;
    const charDelay = 38;
    let i = 0;
    const startTimer = window.setTimeout(() => {
      const tick = () => {
        if (i < fullText.length) {
          setTyped(fullText.slice(0, i + 1));
          i++;
          typedRef.current = window.setTimeout(tick, charDelay);
        }
      };
      tick();
    }, startDelay);
    return () => {
      window.clearTimeout(startTimer);
      if (typedRef.current) window.clearTimeout(typedRef.current);
    };
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-end overflow-hidden bg-black"
    >
      {/* Cinematic monochrome atmospheric background */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY, opacity: bgOpacity }}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 70%, #1a1a1a 0%, #0a0a0a 40%, #000000 80%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 30% 40%, rgba(60,60,60,0.35) 0%, transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 30%, transparent 60%, rgba(0,0,0,0.85) 100%)",
          }}
        />
        {/* Subtle grain texture via repeating gradient */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 3px)",
          }}
        />
      </motion.div>

      {/* Editorial brand plate — top left */}
      <div className="absolute inset-x-0 top-0 z-10 mx-auto w-full max-w-[1400px] px-6 pt-24 sm:px-10 sm:pt-28">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#A0A0A0]">
              ZENITH / Vol. 01
            </span>
            <span className="font-mono text-xs tracking-[0.2em] text-[#6F6F6F]">
              Learn. Create. Connect. Grow.
            </span>
          </div>
        </div>
      </div>

      {/* Main editorial content — bottom aligned */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pb-16 sm:px-10 sm:pb-20">
        {/* Brand crest */}
        <button
          type="button"
          onClick={() => setBrandModalOpen(true)}
          className="group mb-8 inline-flex items-center gap-3 text-left transition-opacity hover:opacity-80"
        >
          <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[rgba(255,255,255,0.14)] bg-white">
            <Image
              src="/assets/aistudio/Zenith-logo1_5972ae20.png"
              alt="ZENITH Crest"
              width={48}
              height={48}
              className="h-full w-full scale-[1.48] object-cover"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="font-display text-3xl font-semibold tracking-[0.2em] text-white sm:text-4xl">
            ZENITH
          </span>
        </button>

        {/* Typewriter headline */}
        <div className="min-h-[4.5rem] sm:min-h-[6rem]">
          <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            {typed}
            <span className="ml-1 inline-block w-[3px] animate-pulse bg-white align-middle" style={{ height: "0.85em" }} />
          </h1>
        </div>

        {/* Introduction */}
        <p className="mt-6 max-w-xl text-base leading-[1.6] text-[#A0A0A0] sm:text-lg">
          Structured learning, creative engineering craft, curated resources, and
          member-guided feedback organized in one calm, high-contrast workspace.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/workspace"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black transition-transform duration-200 hover:-translate-y-0.5"
          >
            Enter Creator Workspace
            <ArrowRight className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => setUpdatesModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[rgba(255,255,255,0.28)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/5"
          >
            Release Updates
          </button>
        </div>

        {/* Real platform statistics */}
        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[rgba(255,255,255,0.14)] sm:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 bg-[#0a0a0a] px-5 py-4"
            >
              <span className="font-display text-2xl font-semibold text-white sm:text-3xl">
                {stat.value}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider text-[#6F6F6F]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Discipline index */}
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[rgba(255,255,255,0.14)] pt-5">
          {DISCIPLINE_CAPTIONS.map((item) => (
            <Link
              key={item.num}
              href={item.href}
              className="group inline-flex items-baseline gap-2 text-sm text-[#A0A0A0] transition-colors hover:text-white"
            >
              <span className="font-mono text-xs text-[#6F6F6F]">{item.num}</span>
              <span className="underline decoration-[rgba(255,255,255,0.14)] underline-offset-4 group-hover:decoration-white">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
