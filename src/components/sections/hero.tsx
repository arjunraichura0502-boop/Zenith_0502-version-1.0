"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Megaphone, Palette, Sparkles } from "lucide-react";
import {
  useZenith,
  type ZenithMotion,
} from "@/components/providers/zenith-provider";
import { ZENITH_THEMES } from "@/lib/zenith-logic";

const HeroScene = dynamic(() => import("@/components/3d/hero-scene"), {
  ssr: false,
  loading: () => null,
});

const MOTION_MODES: { id: ZenithMotion; label: string }[] = [
  { id: "full", label: "Full" },
  { id: "subtle", label: "Subtle" },
  { id: "reduced", label: "Reduced" },
];

const EMBERS_HERO_PLATE =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061107_c3030a30-c49e-4b74-be3f-c8a0750c193b.png&w=1344&q=85";

const DISCIPLINE_CAPTIONS = [
  { num: "01", label: "Architecture", href: "#portfolio" },
  { num: "02", label: "Learning Tracks", href: "#academy" },
  { num: "03", label: "Digital Blueprints", href: "#market" },
  { num: "04", label: "Member Feedback", href: "#feedback" },
];

export function Hero() {
  const {
    theme,
    setTheme,
    motion: motionMode,
    setMotion,
    setBrandModalOpen,
    setUpdatesModalOpen,
  } = useZenith();

  const isEmbers = theme === "embers";
  const reduced = motionMode === "reduced";

  return (
    <section
      id="home"
      className="relative flex min-h-[85svh] flex-col justify-between overflow-hidden bg-sky pt-16"
    >
      <HeroScene theme={theme} motion={motionMode} />

      {/* Embers Foundry atmospheric architectural courtyard plate + Rule 4 protective dark scrim */}
      {isEmbers ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.img
            src={EMBERS_HERO_PLATE}
            alt=""
            referrerPolicy="no-referrer"
            initial={reduced ? false : { scale: 1.12, opacity: 0.72 }}
            animate={{ scale: 1, opacity: 0.52 }}
            transition={{ duration: 1.35, ease: [0.25, 1, 0.5, 1] }}
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, rgba(10, 15, 28, 0.76) 0%, rgba(18, 17, 16, 0.84) 60%, rgba(18, 17, 16, 0.90) 100%)",
            }}
          />
        </div>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/95 via-background/82 to-background/35 sm:from-background/90 sm:via-background/65 sm:to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/50 via-transparent to-background/88"
          />
        </>
      )}

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-start justify-center px-6 py-10 sm:py-12">
        <button
          type="button"
          onClick={() => setBrandModalOpen(true)}
          className="group mb-5 inline-flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2 text-left shadow-sm transition-colors hover:border-gold"
        >
          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white">
            <Image
              src="/assets/aistudio/Zenith-logo1_5972ae20.png"
              alt="ZENITH Crest"
              width={40}
              height={40}
              className="h-full w-full scale-[1.48] object-cover"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="text-sm font-medium text-foreground">
            Explore ZENITH Crest &amp; Blueprint
          </span>
          <ArrowRight className="size-4 shrink-0 text-gold transition-transform group-hover:translate-x-0.5" />
        </button>

        {/* Masked Embers-style slide typography reveal */}
        <div className="overflow-hidden">
          <motion.h1
            initial={reduced ? false : { y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.33, 1, 0.68, 1] }}
            className="max-w-3xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground [text-wrap:balance] sm:text-6xl"
          >
            Learn deeper. Build cleanly. Reach your summit.
          </motion.h1>
        </div>

        <div className="mt-4 overflow-hidden">
          <motion.p
            initial={reduced ? false : { y: "60%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.33, 1, 0.68, 1] }}
            className="text-base leading-[1.68] text-foreground/90 sm:text-lg"
          >
            Structured learning, creative engineering craft, curated resources, and
            member-guided feedback organized in one calm, high-contrast workspace.
          </motion.p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3.5">
          <Link
            href="#welcome"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
          >
            Explore ZENITH
            <ArrowRight className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => setUpdatesModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border-2 border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-gold hover:bg-secondary"
          >
            <Megaphone className="size-4 text-gold" />
            Release Updates
          </button>
        </div>

        {/* Embers 01-04 discipline index strip */}
        <div className="mt-10 grid w-full max-w-3xl grid-cols-2 gap-3 border-t border-border/80 pt-5 sm:grid-cols-4">
          {DISCIPLINE_CAPTIONS.map((item) => (
            <Link
              key={item.num}
              href={item.href}
              className="group flex flex-col gap-0.5 rounded-lg bg-card/90 px-3 py-2 text-left transition-colors hover:bg-secondary"
            >
              <span className="font-mono text-xs font-semibold text-gold-readable">
                {item.num}
              </span>
              <span className="text-sm font-medium text-foreground underline decoration-border underline-offset-4 group-hover:decoration-current">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Studio Theme & Motion Control Bar (keeps top navigation bar uncluttered) */}
      <div className="relative z-10 border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Palette className="size-3.5 text-gold" />
              Theme
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Theme selector">
              {ZENITH_THEMES.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-3 ${
                      active
                        ? "border-gold bg-secondary text-foreground shadow-xs"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-3.5 items-center justify-center rounded-sm border border-foreground/30"
                      style={{ backgroundColor: item.swatchBg }}
                    >
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: item.swatchAccent }}
                      />
                    </span>
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Sparkles className="size-3.5 text-gold" />
              Motion
            </span>
            <div className="flex items-center gap-1 rounded-lg bg-secondary p-1" role="group" aria-label="Motion intensity">
              {MOTION_MODES.map((m) => {
                const active = motionMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMotion(m.id)}
                    aria-pressed={active}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
