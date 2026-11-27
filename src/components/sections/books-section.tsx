"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, ExternalLink, Bookmark, Globe } from "lucide-react";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { useZenith } from "@/components/providers/zenith-provider";
import type { Book } from "@/lib/content-data";
import { BOOK_CATEGORIES } from "@/lib/content-data";

interface BooksSectionProps {
  initialBooks: Book[];
}

const LICENSE_LABELS: Record<string, string> = {
  public_domain: "Public Domain",
  open_access: "Open Access",
  commercial: "Purchase",
  restricted: "Restricted",
};

export function BooksSection({ initialBooks }: BooksSectionProps) {
  const { motion: motionMode } = useZenith();
  const [books] = useState<Book[]>(initialBooks);
  const [activeCategory, setActiveCategory] = useState("All");
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zenith-bookmarks");
      if (saved) setBookmarked(new Set(JSON.parse(saved)));
    } catch {
      // Ignore
    }
  }, []);

  function toggleBookmark(id: string) {
    setBookmarked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem("zenith-bookmarks", JSON.stringify([...next]));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  const filtered = useMemo(() => {
    if (activeCategory === "All") return books;
    return books.filter((b) => b.category === activeCategory);
  }, [books, activeCategory]);

  if (books.length === 0) {
    return (
      <Section
        id="books"
        eyebrow="Books & Reading"
        title="A Curated Library for Disciplined Readers"
        description="Books across personal development, technology, philosophy, and business — with official links for legal access."
      >
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground">
            The book library is being curated. Check back soon.
          </p>
        </div>
      </Section>
    );
  }

  return (
    <Section
      id="books"
      eyebrow="Books & Reading"
      title="A Curated Library for Disciplined Readers"
      description="Books across personal development, technology, philosophy, and business. Each listing links to official sources for legal access."
    >
      <div className="mb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Book categories"
          className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-border bg-card p-1"
        >
          {BOOK_CATEGORIES.map((cat) => {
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

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((book, idx) => (
          <motion.div
            key={book.id}
            initial={motionMode === "reduced" ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3) }}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-5"
          >
            <div className="flex gap-4">
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary">
                {book.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.cover_url}
                    alt={`Cover of ${book.title}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <BookOpen className="size-8 text-[#748198]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-semibold leading-snug text-[#F4F7FC]">
                  {book.title}
                </h3>
                <p className="mt-0.5 text-sm text-[#A8B4C8]">{book.author}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-xs font-medium text-[#A8B4C8]">
                    {book.category}
                  </span>
                  {book.difficulty ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-xs font-medium capitalize text-[#A8B4C8]">
                      {book.difficulty}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {book.description ? (
              <p className="mt-4 text-sm leading-relaxed text-[#A8B4C8]">
                {book.description}
              </p>
            ) : null}

            {book.learning_outcomes ? (
              <p className="mt-3 text-xs text-[#748198]">
                <span className="font-semibold text-[#A8B4C8]">Outcomes:</span>{" "}
                {book.learning_outcomes}
              </p>
            ) : null}

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <div className="flex items-center gap-2 text-xs text-[#748198]">
                <Globe className="size-3.5" />
                {LICENSE_LABELS[book.license_status] ?? book.license_status}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleBookmark(book.id)}
                  aria-label={bookmarked.has(book.id) ? "Remove bookmark" : "Add bookmark"}
                  className="rounded-md p-1.5 transition-colors hover:bg-secondary"
                >
                  <Bookmark
                    className={`size-3.5 ${
                      bookmarked.has(book.id)
                        ? "fill-[#7C8CFF] text-[#7C8CFF]"
                        : "text-[#748198]"
                    }`}
                  />
                </button>
                {book.source_url ? (
                  <a
                    href={book.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${book.title} on official site`}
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
