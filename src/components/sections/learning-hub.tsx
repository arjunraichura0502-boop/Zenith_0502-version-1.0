"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Headphones,
  Users,
  XCircle,
} from "lucide-react";
import { Section } from "./section";

type HubTab = "academy" | "market" | "journal";

const TRACKS = [
  {
    id: "discover",
    label: "Discover",
    title: "Find your direction",
    detail:
      "Explore foundational concepts, systems thinking, and technical disciplines until curiosity crystallizes into a clear path.",
  },
  {
    id: "build",
    label: "Build",
    title: "Practice through creation",
    detail:
      "Apply ideas directly to working architectures, design kits, and measurable milestones.",
  },
  {
    id: "achieve",
    label: "Achieve",
    title: "Verify lasting mastery",
    detail:
      "Confirm retention using active recall checks and publish peer-reviewed work.",
  },
] as const;

const RECALL_QUESTIONS = [
  {
    id: "q1",
    prompt: "1. Why keep authentication credentials separate from application profile tables?",
    options: [
      { id: "a", label: "To isolate credentials and enforce clear identity boundaries", correct: true },
      { id: "b", label: "To make CSS themes load faster", correct: false },
      { id: "c", label: "To bypass server-side input validation", correct: false },
    ],
  },
  {
    id: "q2",
    prompt: "2. What ensures non-essential announcements respect user consent?",
    options: [
      { id: "a", label: "Sending emails to every registered row automatically", correct: false },
      { id: "b", label: "Checking verified email status and per-category opt-in preferences", correct: true },
      { id: "c", label: "Hiding unsubscribe controls in the UI", correct: false },
    ],
  },
];

const MARKET_RESOURCES = [
  {
    id: "arch-brief",
    category: "Templates",
    meta: "Templates · Markdown · 14 Sections",
    title: "System Architecture Brief",
    summary:
      "Specification template covering threat modeling, PostgreSQL normalization, and release readiness.",
    contents: [
      "Threat & trust-boundary matrix",
      "Normalized schema checklist & migration notes",
      "Release verification & rollback runbook",
    ],
  },
  {
    id: "ui-kit",
    category: "Digital Products",
    meta: "Digital Products · CSS Tokens · 6 Themes",
    title: "UI Contrast & Motion Kit",
    summary:
      "Production CSS tokens for six light/dark palettes with WCAG AA/AAA contrast pairs and reduced-motion rules.",
    contents: [
      "Warm Ivory, Arctic Slate, Midnight Royal, Forest Nocturne, Kinetic Volt & Embers Foundry tokens",
      "Reduced-motion & compositor-safe animation rules",
      "Accessible focus-ring & tabular numeral presets",
    ],
  },
  {
    id: "study-atlas",
    category: "Study Guides",
    meta: "Study Guides · Interactive Guide · 6 Modules",
    title: "First-Principles Study Atlas",
    summary:
      "Curated workflows combining active recall prompts, weekly review cadences, and synthesis notes.",
    contents: [
      "Spaced active-recall review templates",
      "Engineering design-doc reading framework",
      "Weekly reflection & project retrospective prompts",
    ],
  },
];

const ESSAYS = [
  {
    id: "small-steps",
    meta: "Learning · 4 min read",
    title: "The Discipline of Small Steps",
    excerpt:
      "Why steady daily inquiry compounds further than occasional sprints of unfocused intensity.",
    body: "Consistent 45-minute study blocks build lasting mental models because sleep and spaced recall consolidate structure between sessions. Small, verifiable deliverables beat grand, unfinished plans.",
  },
  {
    id: "understanding",
    meta: "Craft · 5 min read",
    title: "Designing for Understanding",
    excerpt:
      "Interfaces and study tools work best when they remove visual noise and honor attention.",
    body: "Every border, badge, and status label competes for working memory. Removing clutter lets hierarchy, typography, and real interactive controls guide the reader effortlessly.",
  },
  {
    id: "patience",
    meta: "Motivation · 3 min read",
    title: "Why Ambition Needs Patience",
    excerpt:
      "Pairing high engineering standards with sustainable habits that endure across multi-year builds.",
    body: "Durable platforms are built through thoughtful defaults, honest diagnostics, and steady refinement rather than rushed surface polish.",
  },
];

export function LearningHub() {
  const [hubTab, setHubTab] = useState<HubTab>("academy");
  const [trackId, setTrackId] = useState<(typeof TRACKS)[number]["id"]>("discover");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marketFilter, setMarketFilter] = useState<string>("All");
  const [selectedResourceId, setSelectedResourceId] = useState<string>(MARKET_RESOURCES[0].id);
  const [selectedEssayId, setSelectedEssayId] = useState<string>(ESSAYS[0].id);

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash;
      if (h === "#market") setHubTab("market");
      else if (h === "#journal" || h === "#community" || h === "#media") setHubTab("journal");
      else if (h === "#academy" || h === "#intelligence") setHubTab("academy");
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const currentTrack = TRACKS.find((t) => t.id === trackId) ?? TRACKS[0];
  const answeredCount = Object.keys(answers).length;
  const filteredMarket =
    marketFilter === "All"
      ? MARKET_RESOURCES
      : MARKET_RESOURCES.filter((item) => item.category === marketFilter);
  const selectedResource =
    MARKET_RESOURCES.find((r) => r.id === selectedResourceId) ?? MARKET_RESOURCES[0];
  const selectedEssay = ESSAYS.find((e) => e.id === selectedEssayId) ?? ESSAYS[0];

  return (
    <Section
      id="academy"
      eyebrow="Learning & Ecosystem"
      title="Academy, Resources & Community"
      description="Switch between guided study tracks, downloadable blueprints, and curated reading without clutter."
    >
      <span id="market" className="sr-only" />
      <span id="community" className="sr-only" />
      <span id="intelligence" className="sr-only" />
      <span id="journal" className="sr-only" />
      <span id="media" className="sr-only" />

      <div className="mb-8 flex justify-center">
        <div
          role="tablist"
          aria-label="Learning and ecosystem sections"
          className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-border bg-card p-1"
        >
          {[
            { id: "academy" as const, label: "Academy & Recall", icon: GraduationCap },
            { id: "market" as const, label: "ZENITH Market", icon: FolderKanban },
            { id: "journal" as const, label: "Journal & Community", icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = hubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHubTab(tab.id)}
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

      {hubTab === "academy" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-5">
            <div>
              <div
                role="tablist"
                aria-label="Learning journey"
                className="mb-5 inline-flex gap-1 rounded-lg bg-secondary p-1"
              >
                {TRACKS.map((t) => {
                  const active = t.id === trackId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTrackId(t.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? "bg-card text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <h3 className="font-display text-2xl font-semibold text-foreground">
                {currentTrack.title}
              </h3>
              <p className="mt-3 text-base leading-[1.68] text-muted-foreground">
                {currentTrack.detail}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-border pt-4 text-sm">
              <div>
                <p className="font-semibold text-foreground">Tracks</p>
                <p className="text-xs text-muted-foreground">First principles</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Recall</p>
                <p className="text-xs text-muted-foreground">Verified prompts</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Briefs</p>
                <p className="text-xs text-muted-foreground">Concise notes</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-readable">
                  Interactive Recall Practice
                </p>
                <h3 className="font-display text-2xl font-semibold text-foreground">
                  Architecture Quick Check
                </h3>
              </div>
              <span className="tabular-nums text-xs font-semibold text-muted-foreground">
                {answeredCount} / {RECALL_QUESTIONS.length} answered
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {RECALL_QUESTIONS.map((q) => {
                const chosen = answers[q.id];
                return (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-xs font-semibold leading-snug text-foreground">
                      {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const selected = chosen === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                            }
                            className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                              selected
                                ? opt.correct
                                  ? "border-gold bg-secondary text-foreground"
                                  : "border-destructive bg-destructive/10 text-foreground"
                                : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                            }`}
                          >
                            <span>{opt.label}</span>
                            {selected ? (
                              opt.correct ? (
                                <CheckCircle2 className="size-3.5 shrink-0 text-gold" />
                              ) : (
                                <XCircle className="size-3.5 shrink-0 text-destructive" />
                              )
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {hubTab === "market" ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter market resources"
              className="inline-flex flex-wrap gap-1 rounded-lg bg-secondary p-1"
            >
              {["All", "Templates", "Digital Products", "Study Guides"].map((cat) => {
                const active = marketFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMarketFilter(cat)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Select a resource below to inspect its blueprint contents
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
              {filteredMarket.map((item) => {
                const active = item.id === selectedResourceId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedResourceId(item.id)}
                    className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                      active
                        ? "border-gold bg-card shadow-xs"
                        : "border-border bg-card/75 hover:border-gold/60 hover:bg-card"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">{item.meta}</p>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>
                    <span className="mt-4 text-xs font-semibold text-gold-readable">
                      {active ? "Selected Preview" : "Preview Details"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 lg:col-span-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-readable">{selectedResource.meta}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-foreground">
                  {selectedResource.title}
                </h3>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {selectedResource.contents.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-5 border-t border-border pt-3 text-xs font-medium text-muted-foreground">
                Included for signed-in ZENITH members.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {hubTab === "journal" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {ESSAYS.map((essay) => {
              const active = essay.id === selectedEssayId;
              return (
                <button
                  key={essay.id}
                  type="button"
                  onClick={() => setSelectedEssayId(essay.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? "border-gold bg-card shadow-xs"
                      : "border-border bg-card/75 hover:border-gold/60 hover:bg-card"
                  }`}
                >
                  <p className="text-xs font-medium text-muted-foreground">{essay.meta}</p>
                  <span className="mt-1 block font-sans text-lg font-semibold text-foreground">
                    {essay.title}
                  </span>
                  <p className="mt-1 text-sm text-muted-foreground">{essay.excerpt}</p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-readable">{selectedEssay.meta}</p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-foreground sm:text-3xl">
                {selectedEssay.title}
              </h3>
              <p className="mt-3 text-base leading-[1.68] text-foreground/95">
                {selectedEssay.body}
              </p>
            </div>

            <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 size-4 shrink-0 text-gold" />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Community Cohorts
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Peer learning circles, code reviews, and weekly project showcases.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Headphones className="mt-0.5 size-4 shrink-0 text-gold" />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Media & Field Notes
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Unrushed conversations, architectural walkthroughs, and explainers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </Section>
  );
}
