"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Share2, Quote as QuoteIcon } from "lucide-react";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { useZenith } from "@/components/providers/zenith-provider";
import type { Quote } from "@/lib/content-data";
import { QUOTE_CATEGORIES } from "@/lib/content-data";

interface QuotesSectionProps {
  initialQuotes: Quote[];
}

export function QuotesSection({ initialQuotes }: QuotesSectionProps) {
  const { motion: motionMode } = useZenith();
  const [quotes] = useState<Quote[]>(initialQuotes);
  const [activeCategory, setActiveCategory] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return quotes;
    return quotes.filter((q) => q.category === activeCategory);
  }, [quotes, activeCategory]);

  const featured = quotes.find((q) => q.is_featured) ?? quotes[0] ?? null;

  useEffect(() => {
    if (!copiedId) return;
    const timer = window.setTimeout(() => setCopiedId(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  function handleCopy(q: Quote) {
    const text = `"${q.text}" — ${q.author}${q.source ? `, ${q.source}` : ""}`;
    navigator.clipboard.writeText(text).then(() => setCopiedId(q.id));
  }

  function handleShare(q: Quote) {
    const text = `"${q.text}" — ${q.author}`;
    if (navigator.share) {
      navigator.share({ text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => setCopiedId(q.id));
    }
  }

  if (quotes.length === 0) {
    return (
      <Section
        id="quotes"
        eyebrow="Motivation Library"
        title="Quotes That Shape Disciplined Minds"
        description="A curated collection of verified quotations from thinkers, leaders, and creators across history."
      >
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground">
            The quote library is being curated. Check back soon.
          </p>
        </div>
      </Section>
    );
  }

  return (
    <Section
      id="quotes"
      eyebrow="Motivation Library"
      title="Quotes That Shape Disciplined Minds"
      description="A curated collection of verified quotations from thinkers, leaders, and creators across history. Every quote preserves its exact wording and attribution."
    >
      {featured ? (
        <Reveal>
          <div className="mb-8 overflow-hidden rounded-2xl border border-border bg-card p-8 sm:p-10">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <QuoteIcon className="size-5 text-[#7C8CFF]" />
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#748198]">
                  Daily Quote
                </span>
              </div>
              <blockquote className="font-display text-2xl font-medium leading-[1.3] text-[#F4F7FC] sm:text-3xl lg:text-4xl">
                &ldquo;{featured.text}&rdquo;
              </blockquote>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-[#F4F7FC]">{featured.author}</p>
                  {featured.source ? (
                    <p className="text-sm text-[#A8B4C8]">{featured.source}</p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(featured)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-[#A8B4C8] transition-colors hover:border-[#7C8CFF] hover:text-[#F4F7FC]"
                  >
                    {copiedId === featured.id ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    {copiedId === featured.id ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(featured)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-[#A8B4C8] transition-colors hover:border-[#7C8CFF] hover:text-[#F4F7FC]"
                  >
                    <Share2 className="size-3.5" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      ) : null}

      <div className="mb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Quote categories"
          className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-border bg-card p-1"
        >
          {QUOTE_CATEGORIES.map((cat) => {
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((q, idx) => (
          <motion.div
            key={q.id}
            initial={motionMode === "reduced" ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3) }}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-5"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#748198]">
                {q.category}
              </p>
              <blockquote className="mt-3 font-display text-lg font-medium leading-[1.4] text-[#F4F7FC]">
                &ldquo;{q.text}&rdquo;
              </blockquote>
              <div className="mt-3 text-sm">
                <p className="font-semibold text-[#F4F7FC]">{q.author}</p>
                {q.source ? (
                  <p className="text-[#A8B4C8]">{q.source}</p>
                ) : null}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span className="font-mono text-xs text-[#748198]">
                {q.original_language ?? "en"}
                {q.translation_status && q.translation_status !== "original"
                  ? ` · ${q.translation_status}`
                  : ""}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(q)}
                  aria-label="Copy quote"
                  className="rounded-md p-1.5 text-[#748198] transition-colors hover:text-[#F4F7FC]"
                >
                  {copiedId === q.id ? (
                    <Check className="size-3.5 text-[#45D6C5]" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(q)}
                  aria-label="Share quote"
                  className="rounded-md p-1.5 text-[#748198] transition-colors hover:text-[#F4F7FC]"
                >
                  <Share2 className="size-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
