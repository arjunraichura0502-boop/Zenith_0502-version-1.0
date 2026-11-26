"use client";

import Image from "next/image";
import Link from "next/link";
import { useZenith } from "@/components/providers/zenith-provider";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Vision", href: "#welcome" },
      { label: "Systems", href: "#portfolio" },
      { label: "Services", href: "#services" },
    ],
  },
  {
    title: "Ecosystem",
    links: [
      { label: "Academy", href: "#academy" },
      { label: "Market", href: "#market" },
      { label: "Journal", href: "#journal" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "Feedback", href: "#feedback" },
      { label: "Contact", href: "#contact" },
      { label: "Back to Top", href: "#home" },
    ],
  },
];

export default function Footer() {
  const { setBrandModalOpen, setProfileDrawerOpen, setUpdatesModalOpen } =
    useZenith();

  return (
    <footer className="border-t border-border bg-[var(--surface-band)] py-10">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <button
              type="button"
              onClick={() => setBrandModalOpen(true)}
              className="flex items-center gap-3 text-left transition-opacity hover:opacity-85"
            >
              <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white">
                <Image
                  src="/assets/aistudio/Zenith-logo1_5972ae20.png"
                  alt="ZENITH Crest Logo"
                  width={40}
                  height={40}
                  className="h-full w-full scale-[1.48] object-cover"
                  referrerPolicy="no-referrer"
                />
              </span>
              <span className="font-display text-2xl font-semibold tracking-[0.24em] text-foreground">
                ZENITH
              </span>
            </button>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              A global workspace for learning, creative engineering, curated
              resources, and member-guided progress.
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-gold-readable">
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                className="underline underline-offset-4"
              >
                Member Profile
              </button>
              <button
                type="button"
                onClick={() => setUpdatesModalOpen(true)}
                className="underline underline-offset-4"
              >
                Release Notes
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gold-readable">
                  {col.title}
                </p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-current"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-5 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} ZENITH. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
