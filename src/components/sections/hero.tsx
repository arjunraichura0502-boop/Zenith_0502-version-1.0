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
  { num: "01", label: "Architecture", href: "/ecosystem#portfolio" },
  { num: "02", label: "Learning Tracks", href: "/academy" },
  { num: "03", label: "Digital Blueprints", href: "/academy#market" },
  { num: "04", label: "Member Feedback", href: "/feedback" },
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
      className="zenith-ambient-background relative flex min-h-[max(760px,100svh)] flex-col overflow-hidden"
    >
      {/* Cinematic monochrome atmospheric background */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY, opacity: bgOpacity }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 70%, rgba(124, 140, 255, 0.16) 0%, rgba(17, 27, 43, 0.7) 40%, transparent 80%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 30% 40%, rgba(69, 214, 197, 0.08) 0%, transparent 60%)",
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
          className="absolute inset-0 opacity-[0.012]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 3px)",
          }}
        />
      </motion.div>

      {/* Main editorial content stays in one predictable vertical flow. */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-6 pb-12 pt-28 sm:px-10 sm:pb-16 sm:pt-32 lg:pb-20">
        <div className="mb-10 flex flex-col gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#A0A0A0]">
            ZENITH / Vol. 01
          </span>
          <span className="font-mono text-xs tracking-[0.2em] text-[#6F6F6F]">
            Learn. Create. Connect. Grow.
          </span>
        </div>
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
              className="h-full w-full object-contain p-1"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="font-display text-3xl font-semibold tracking-[0.2em] text-white sm:text-4xl">
            ZENITH
          </span>
        </button>

        {/* Typewriter headline */}
        <div className="min-h-[8.2rem] sm:min-h-[9.5rem] lg:min-h-[7.2rem]">
          <h1 className="max-w-[920px] font-display text-[clamp(2.4rem,8vw,3.4rem)] font-medium leading-[1.04] tracking-tight text-white sm:text-[clamp(3rem,6vw,4.5rem)] lg:text-[clamp(4rem,5.5vw,5.5rem)]">
            {typed}
            <span className="ml-1 inline-block w-[3px] animate-pulse bg-white align-middle" style={{ height: "0.85em" }} />
          </h1>
        </div>

        {/* Introduction */}
        <p className="mt-4 max-w-xl text-base leading-[1.6] text-[#A0A0A0] sm:mt-5 sm:text-lg">
          Structured learning, creative engineering craft, curated resources, and
          member-guided feedback organized in one calm, high-contrast workspace.
        </p>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
          <Link
            href="/creator"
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
        <div className="mt-9 grid grid-cols-2 gap-px sm:mt-10 overflow-hidden rounded-lg border border-[rgba(255,255,255,0.14)] sm:grid-cols-4">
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
        <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-[rgba(255,255,255,0.14)] pt-5">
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
