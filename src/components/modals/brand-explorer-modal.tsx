"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";

const EXPLORER_TABS = [
  {
    id: "ecosystem",
    label: "Ecosystem Pillars",
    icon: Compass,
    title: "Six Connected Environments for Growth",
    summary:
      "ZENITH unifies structured learning, creative craftsmanship, resource templates, community collaboration, and operational feedback into one cohesive platform.",
    highlights: [
      {
        name: "Academy",
        detail: "Guided Discover, Build, and Achieve learning tracks with active recall checks.",
        href: "#academy",
      },
      {
        name: "Portfolio & Craft",
        detail: "Curated technical builds, verified credentials, and architectural case studies.",
        href: "#portfolio",
      },
      {
        name: "ZENITH Market",
        detail: "Downloadable project blueprints, study guides, and structured templates.",
        href: "#market",
      },
      {
        name: "Community & Media",
        detail: "Peer collaboration cohorts, showcase reviews, essays, and recorded sessions.",
        href: "#community",
      },
    ],
  },
  {
    id: "security",
    label: "Security & Persistence",
    icon: ShieldCheck,
    title: "Privacy-First Identity & PostgreSQL Architecture",
    summary:
      "Authentication identity stays cleanly separated from application data. Preferences, profiles, feedback, and issue logs persist securely in PostgreSQL.",
    highlights: [
      {
        name: "Returning Auth Memory",
        detail:
          "Remembers your preferred sign-in provider cleanly without exposing private emails or storing passwords or tokens.",
        href: "#home",
      },
      {
        name: "Sentiment Integrity",
        detail:
          "Feedback records preserve your explicit sentiment choice without silent automated overrides.",
        href: "#feedback",
      },
      {
        name: "Verified Notification Gating",
        detail:
          "Non-essential announcements are delivered only to verified email addresses with explicit opt-in consent.",
        href: "#home",
      },
      {
        name: "Role-Gated Operations",
        detail:
          "Owner and developer diagnostics, internal notes, and audit logs are strictly verified server-side.",
        href: "#home",
      },
    ],
  },
  {
    id: "themes",
    label: "Themes & Motion",
    icon: Sparkles,
    title: "Six Calibrated Palettes & Motion Studio",
    summary:
      "Switch visual atmospheres instantly across the entire application, including the 3D celestial astrolabe and high-contrast surface tokens.",
    highlights: [
      {
        name: "Warm Ivory",
        detail: "High-contrast warm alabaster (#FAF8F5) with deep ink charcoal and Royal Navy accents.",
        href: "#home",
      },
      {
        name: "Arctic Slate",
        detail: "Crisp gallery porcelain with deep steel navy and cobalt blue.",
        href: "#home",
      },
      {
        name: "Midnight Royal",
        detail: "Deep midnight navy (#0A0F1C) paired with Cinzel display headings and champagne gold buttons.",
        href: "#home",
      },
      {
        name: "Forest Nocturne",
        detail: "Deep botanical pine calibrated for low-glare reading and focus.",
        href: "#home",
      },
      {
        name: "Kinetic Volt",
        detail: "Graphic studio charcoal energized by warm marigold gold and rose highlights.",
        href: "#home",
      },
      {
        name: "Embers Foundry",
        detail: "Warm deep stone, molten copper (#C5794B), courtyard plate hero, and kinetic zoom cards.",
        href: "#home",
      },
    ],
  },
] as const;

export function BrandExplorerModal() {
  const {
    brandModalOpen,
    setBrandModalOpen,
    setProfileDrawerOpen,
    setUpdatesModalOpen,
    theme,
    setTheme,
  } = useZenith();
  const [activeTab, setActiveTab] = useState<(typeof EXPLORER_TABS)[number]["id"]>("ecosystem");

  const currentTab = EXPLORER_TABS.find((t) => t.id === activeTab) ?? EXPLORER_TABS[0];

  return (
    <AnimatePresence>
      {brandModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="brand-explorer-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setBrandModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-border bg-card text-card-foreground shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white shadow-xs">
                  <Image
                    src="/assets/aistudio/Zenith-logo1_5972ae20.png"
                    alt="ZENITH Crest Logo"
                    width={64}
                    height={64}
                    loading="eager"
                    className="h-full w-full scale-[1.42] object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h2
                    id="brand-explorer-title"
                    className="font-display text-2xl font-semibold tracking-wide text-foreground"
                  >
                    ZENITH Platform Explorer
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Learn More · Think Bigger · Build Better · Go Beyond
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBrandModalOpen(false)}
                aria-label="Close platform explorer"
                className="flex size-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="border-b border-border px-6 py-3">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Platform details">
                {EXPLORER_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-accent"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <h3 className="font-display text-2xl font-semibold text-foreground">
                  {currentTab.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {currentTab.summary}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {currentTab.highlights.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={() => {
                      setBrandModalOpen(false);
                      if (activeTab === "themes") {
                        const map: Record<string, typeof theme> = {
                          "Warm Ivory": "ivory",
                          "Arctic Slate": "slate",
                          "Midnight Royal": "midnight",
                          "Forest Nocturne": "emerald",
                          "Kinetic Volt": "volt",
                          "Embers Foundry": "embers",
                        };
                        if (map[item.name]) setTheme(map[item.name]);
                      }
                    }}
                    className="group flex flex-col justify-between rounded-lg border border-border bg-background/70 p-4 transition-colors hover:border-gold hover:bg-secondary/60"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {item.name}
                        </span>
                        <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold" />
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </a>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBrandModalOpen(false);
                      setProfileDrawerOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <Users className="size-3.5" />
                    Open Member Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBrandModalOpen(false);
                      setUpdatesModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
                  >
                    <BookOpen className="size-3.5" />
                    View Release Announcements
                  </button>
                </div>
                <a
                  href="#feedback"
                  onClick={() => setBrandModalOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-readable underline underline-offset-4"
                >
                  <Layers className="size-3.5" />
                  Submit Platform Feedback
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
