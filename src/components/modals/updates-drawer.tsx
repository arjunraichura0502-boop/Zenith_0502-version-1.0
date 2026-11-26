"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Megaphone, X } from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";

interface AnnouncementItem {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  publishedAt: string;
}

export function UpdatesDrawer() {
  const { updatesModalOpen, setUpdatesModalOpen } = useZenith();
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!updatesModalOpen) return;
    setLoading(true);
    fetch("/api/announcements")
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => setItems(Array.isArray(data.items) ? data.items : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [updatesModalOpen]);

  return (
    <AnimatePresence>
      {updatesModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="updates-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setUpdatesModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card text-card-foreground shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Megaphone className="size-4 text-gold" />
                <h2
                  id="updates-modal-title"
                  className="font-display text-2xl font-semibold text-foreground"
                >
                  Platform Updates & Announcements
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setUpdatesModalOpen(false)}
                aria-label="Close announcements"
                className="flex size-10 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="divide-y divide-border p-6">
              {loading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Loading published announcements...
                </p>
              ) : items.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No announcements have been published yet.
                </p>
              ) : (
                items.map((item) => (
                  <article key={item.id} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium capitalize text-gold">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time className="tabular-nums">
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </time>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-foreground/85">
                      {item.summary}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </article>
                ))
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
