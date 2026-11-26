"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Layers, ShieldCheck } from "lucide-react";
import { CompanionAvatar } from "@/components/companion/companion-avatar";
import { useZenith } from "@/components/providers/zenith-provider";
import { getCompanionById } from "@/lib/companion-logic";
import { Section } from "./section";

type StudioTab = "vision" | "systems" | "services";

const PILLARS = [
  {
    id: "discover",
    label: "Discover",
    headline: "Clarify what is worth mastering next.",
    detail:
      "Map complex domains into clean mental models, guided reading paths, and focused weekly study milestones.",
  },
  {
    id: "create",
    label: "Create",
    headline: "Turn curiosity into durable craft.",
    detail:
      "Build full-stack software, spatial interfaces, and architectural systems with crisp engineering standards.",
  },
  {
    id: "grow",
    label: "Grow",
    headline: "Refine work through honest feedback.",
    detail:
      "Use structured critique, community review, and long-term reflection to raise quality across every iteration.",
  },
] as const;

const FEATURED_SYSTEMS = [
  {
    id: "curriculum",
    group: "Platform Architecture",
    title: "Adaptive Curriculum Engine",
    summary:
      "Modular Discover, Build, and Achieve learning tracks paired with active recall verification.",
    details:
      "Organizes study units into interactive exercises and structured reference briefs so learners retain core systems principles rather than skimming passive text.",
    stack: "Next.js App Router · TypeScript · Active Recall UI",
  },
  {
    id: "astrolabe",
    group: "Spatial Rendering",
    title: "Celestial Astrolabe Renderer",
    summary:
      "Real-time Three.js geometric horizon adapting automatically to all six ZENITH themes and motion modes.",
    details:
      "Uses physically based metallic rings, ACES Filmic tone mapping, and CPU-friendly render pacing so the hero canvas stays responsive across desktop and mobile devices.",
    stack: "Three.js · PMREM Environment · Adaptive Motion",
  },
  {
    id: "operations",
    group: "Feedback Intelligence",
    title: "Operations & Triage Hub",
    summary:
      "PostgreSQL-backed feedback intake separating public replies from internal diagnostics with automatic issue logging.",
    details:
      "Preserves explicit user sentiment, converts bug and negative reports into trackable issue records, and gates staff tools strictly behind server-verified roles.",
    stack: "PostgreSQL · Drizzle ORM · Role-Gated SSE",
  },
  {
    id: "identity",
    group: "Security Foundation",
    title: "Zero-Trust Identity Separation",
    summary:
      "Keeps Firebase authentication credentials isolated from PostgreSQL profile and preference storage.",
    details:
      "Remembers preferred sign-in methods cleanly without storing passwords or tokens, and restricts non-essential release notices to verified, opted-in accounts.",
    stack: "Firebase Admin · Verified Email Gating · Audit Logs",
  },
];

const SERVICES = [
  {
    num: "01.",
    title: "Consulting & Architecture",
    summary:
      "Guidance on product strategy, relational PostgreSQL modeling, and role-safe backend boundaries.",
  },
  {
    num: "02.",
    title: "Design & Engineering",
    summary:
      "Full-stack web applications crafted with WCAG-calibrated multi-theme systems and fast, tactile interfaces.",
  },
  {
    num: "03.",
    title: "Mentorship & Training",
    summary:
      "Structured coaching for individuals and engineering teams advancing from fundamentals to production delivery.",
  },
];

const EMBERS_CRAFT_SHEET =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061140_b66e0e91-d128-4f2f-9076-3a6fee12924e.png&w=1024&q=85";

const CRAFT_GALLERY = [
  {
    num: "01.",
    title: "Spatial Geometry",
    detail: "Three.js astrolabe calibration across all six lighting themes.",
    bgPosition: "0% 0%",
    targetSystemId: "astrolabe",
  },
  {
    num: "02.",
    title: "Curriculum Forge",
    detail: "Active-recall tracks and structured blueprints for mastery.",
    bgPosition: "100% 0%",
    targetSystemId: "curriculum",
  },
  {
    num: "03.",
    title: "Cloud Resilience",
    detail: "PostgreSQL persistence, triage logs, and zero-trust identity.",
    bgPosition: "0% 100%",
    targetSystemId: "operations",
  },
];

export function EcosystemStudio() {
  const { motion: motionMode } = useZenith();
  const [activeTab, setActiveTab] = useState<StudioTab>("vision");
  const [activePillar, setActivePillar] = useState<(typeof PILLARS)[number]["id"]>("discover");
  const [selectedSystemId, setSelectedSystemId] = useState<string>(FEATURED_SYSTEMS[0].id);
  const [loopStepIndex, setLoopStepIndex] = useState(0);
  const loopCharacter = getCompanionById("loop");

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash;
      if (h === "#portfolio") setActiveTab("systems");
      else if (h === "#services") setActiveTab("services");
      else if (h === "#welcome" || h === "#about") setActiveTab("vision");
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const currentPillar = PILLARS.find((p) => p.id === activePillar) ?? PILLARS[0];
  const currentSystem =
    FEATURED_SYSTEMS.find((s) => s.id === selectedSystemId) ?? FEATURED_SYSTEMS[0];

  return (
    <Section
      id="welcome"
      eyebrow="Platform Studio"
      title="Built for Disciplined Growth"
      description="Explore ZENITH's philosophy, core engineering systems, and advisory capabilities in one organized workspace."
      className="bg-[var(--surface-band)]"
    >
      <span id="about" className="sr-only" />
      <span id="portfolio" className="sr-only" />
      <span id="services" className="sr-only" />

      <div className="mb-8 flex justify-center">
        <div
          role="tablist"
          aria-label="Ecosystem overview"
          className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-border bg-card p-1"
        >
          {[
            { id: "vision" as const, label: "Vision & Pillars", icon: Compass },
            { id: "systems" as const, label: "Systems & Craft", icon: Layers },
            { id: "services" as const, label: "Advisory & Services", icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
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
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "vision" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Core pillars"
              className="mb-5 inline-flex gap-1 rounded-lg bg-secondary p-1"
            >
              {PILLARS.map((pillar) => {
                const active = pillar.id === activePillar;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActivePillar(pillar.id)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {pillar.label}
                  </button>
                );
              })}
            </div>

            <h3 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
              {currentPillar.headline}
            </h3>
            <p className="mt-3 text-base leading-[1.68] text-muted-foreground">
              {currentPillar.detail}
            </p>
            <div className="mt-5 border-t border-border pt-4 text-sm font-medium text-muted-foreground">
              Learn more · Think bigger · Build better · Go beyond
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-readable">
                Origin & Philosophy
              </p>
              <p className="mt-3 text-base leading-[1.68] text-foreground">
                Ambitious learners and builders deserve calm, thoughtfully engineered
                tools that respect attention and reward sustained effort.
              </p>
              <p className="mt-3 text-base leading-[1.68] text-muted-foreground">
                Study from first principles, craft software with precision, and turn
                quiet daily inquiry into measurable work.
              </p>
            </div>
            <blockquote className="mt-5 border-t border-border pt-4 font-display text-2xl italic text-foreground">
              “Every lasting achievement begins with one disciplined question.”
            </blockquote>
          </div>

          {/* Kinetic Growth Orbit Loop inspired by the uploaded studio graphic */}
          <div className="lg:col-span-12 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CompanionAvatar character={loopCharacter} sizeClass="size-10" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-readable">Kinetic Cycle</p>
                  <p className="text-base font-semibold text-foreground">
                    The ZENITH Growth Loop
                  </p>
                </div>
              </div>
              <div className="grid flex-1 gap-2 sm:grid-cols-4">
                {[
                  { label: "01. Start Small", pillar: "discover" as const },
                  { label: "02. Learn Quickly", pillar: "discover" as const },
                  { label: "03. Build Cleanly", pillar: "create" as const },
                  { label: "04. Grow Together", pillar: "grow" as const },
                ].map((stage, idx) => {
                  const active = idx === loopStepIndex;
                  return (
                    <motion.button
                      key={stage.label}
                      type="button"
                      onClick={() => {
                        setLoopStepIndex(idx);
                        setActivePillar(stage.pillar);
                      }}
                      whileHover={motionMode === "reduced" ? undefined : { y: -2 }}
                      whileTap={motionMode === "reduced" ? undefined : { scale: 0.98 }}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? "border-gold bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:border-gold/70"
                      }`}
                    >
                      <span>{stage.label}</span>
                      <ArrowRight className="size-3.5 shrink-0" />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === "systems" ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {FEATURED_SYSTEMS.map((sys) => {
                const selected = sys.id === selectedSystemId;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    onClick={() => setSelectedSystemId(sys.id)}
                    aria-pressed={selected}
                    className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                      selected
                        ? "border-gold bg-card shadow-xs"
                        : "border-border bg-card/80 hover:border-gold/60 hover:bg-card"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">{sys.group}</p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-foreground">
                        {sys.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {sys.summary}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-readable">
                      {selected ? "Inspecting" : "Inspect architecture"}
                      <ArrowRight className="size-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-readable">
                  {currentSystem.group}
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-foreground">
                  {currentSystem.title}
                </h3>
                <p className="mt-3 text-base leading-[1.68] text-muted-foreground">
                  {currentSystem.details}
                </p>
              </div>
              <div className="mt-6 border-t border-border pt-4">
                <p className="text-xs font-medium text-muted-foreground">Implementation Stack</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {currentSystem.stack}
                </p>
              </div>
            </div>
          </div>

          {/* Embers Foundry-inspired 3-Card Craft Showcase with 0.9s hover zoom & dark contrast scrim */}
          <div className="grid gap-4 md:grid-cols-3">
            {CRAFT_GALLERY.map((card) => (
              <button
                key={card.num}
                type="button"
                onClick={() => setSelectedSystemId(card.targetSystemId)}
                className="group relative flex h-56 flex-col justify-end overflow-hidden rounded-xl border border-border text-left shadow-sm"
              >
                <div
                  aria-hidden="true"
                  className="embers-card-art absolute inset-0 bg-no-repeat"
                  style={{
                    backgroundImage: `url("${EMBERS_CRAFT_SHEET}")`,
                    backgroundSize: "200% 200%",
                    backgroundPosition: card.bgPosition,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(10, 15, 28, 0.92) 0%, rgba(10, 15, 28, 0.65) 55%, rgba(10, 15, 28, 0.28) 100%)",
                  }}
                />
                <div className="relative z-10 p-5">
                  <span className="font-mono text-xs font-semibold text-[#E5C158]">
                    {card.num}
                  </span>
                  <h3 className="mt-0.5 font-display text-2xl font-semibold text-[#F8F7F4]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-sm leading-snug text-[#CBD2D9]">
                    {card.detail}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === "services" ? (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            {SERVICES.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-6"
              >
                <div>
                  <h3 className="font-display text-2xl font-semibold text-foreground">
                    {item.num} {item.title}
                  </h3>
                  <p className="mt-3 text-base leading-[1.68] text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center">
            <Link
              href="#contact"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              Request a Consultation
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      ) : null}
    </Section>
  );
}
