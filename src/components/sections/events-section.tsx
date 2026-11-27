"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, ExternalLink, BadgeCheck, Share2 } from "lucide-react";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { useZenith } from "@/components/providers/zenith-provider";
import type { EventItem } from "@/lib/content-data";
import { EVENT_CATEGORIES } from "@/lib/content-data";

interface EventsSectionProps {
  initialEvents: EventItem[];
}

export function EventsSection({ initialEvents }: EventsSectionProps) {
  const { motion: motionMode } = useZenith();
  const [events] = useState<EventItem[]>(initialEvents);
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = useMemo(() => {
    if (activeCategory === "All") return events;
    return events.filter((e) => e.category === activeCategory);
  }, [events, activeCategory]);

  function handleShare(e: EventItem) {
    const text = `${e.title} — ${e.source_url ?? ""}`;
    if (navigator.share) {
      navigator.share({ title: e.title, text, url: e.source_url ?? undefined }).catch(() => {});
    } else if (e.source_url) {
      navigator.clipboard.writeText(e.source_url).catch(() => {});
    }
  }

  function formatDate(dateStr: string | null): string {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  }

  if (events.length === 0) {
    return (
      <Section
        id="events"
        eyebrow="Daily Updates & Events"
        title="What's Moving the World Forward"
        description="Curated developments across technology, AI, space, research, and innovation."
      >
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground">
            The events feed is being curated. Check back soon.
          </p>
        </div>
      </Section>
    );
  }

  return (
    <Section
      id="events"
      eyebrow="Daily Updates & Events"
      title="What's Moving the World Forward"
      description="Curated developments across technology, AI, space, research, and innovation. Every entry links to its original source."
    >
      <div className="mb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Event categories"
          className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-border bg-card p-1"
        >
          {EVENT_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((e, idx) => (
          <motion.div
            key={e.id}
            initial={motionMode === "reduced" ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3) }}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-[#A8B4C8]">
                  {e.category}
                </span>
                {e.verification_status === "verified" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#45C98A]">
                    <BadgeCheck className="size-3.5" />
                    Verified
                  </span>
                ) : null}
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[#F4F7FC]">
                {e.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A8B4C8]">
                {e.summary}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <div className="flex items-center gap-3 text-xs text-[#748198]">
                {e.event_date ? (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    {formatDate(e.event_date)}
                  </span>
                ) : null}
                {e.source ? <span>{e.source}</span> : null}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleShare(e)}
                  aria-label="Share event"
                  className="rounded-md p-1.5 text-[#748198] transition-colors hover:text-[#F4F7FC]"
                >
                  <Share2 className="size-3.5" />
                </button>
                {e.source_url ? (
                  <a
                    href={e.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View source"
                    className="rounded-md p-1.5 text-[#748198] transition-colors hover:text-[#7C8CFF]"
                  >
                    <ExternalLink className="size-3.5" />
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
