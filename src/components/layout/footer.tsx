"use client";

import Image from "next/image";
import Link from "next/link";
import { useZenith } from "@/components/providers/zenith-provider";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Vision", href: "/discover" },
      { label: "Systems", href: "/ecosystem" },
      { label: "Services", href: "/contact" },
    ],
  },
  {
    title: "Ecosystem",
    links: [
      { label: "Academy", href: "/academy" },
      { label: "Market", href: "/academy#market" },
      { label: "Journal", href: "/academy#journal" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "Feedback", href: "/feedback" },
      { label: "Contact", href: "/contact" },
      { label: "Back to Top", href: "/" },
    ],
  },
];

export default function Footer() {
  const { setBrandModalOpen, setProfileDrawerOpen, setUpdatesModalOpen } =
    useZenith();

  return (
    <footer className="border-t border-[rgba(255,255,255,0.14)] bg-black py-12">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <button
              type="button"
              onClick={() => setBrandModalOpen(true)}
              className="flex items-center gap-3 text-left transition-opacity hover:opacity-80"
            >
              <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[rgba(255,255,255,0.14)] bg-white">
                <Image
                  src="/assets/aistudio/Zenith-logo1_5972ae20.png"
                  alt="ZENITH Crest Logo"
                  width={36}
                  height={36}
                  className="h-full w-full scale-[1.48] object-cover"
                  referrerPolicy="no-referrer"
                />
              </span>
              <span className="font-display text-xl font-semibold tracking-[0.2em] text-white">
                ZENITH
              </span>
            </button>
            <p className="mt-4 text-sm leading-relaxed text-[#A0A0A0]">
              A global workspace for learning, creative engineering, curated
              resources, and member-guided progress.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-[#A0A0A0]">
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                className="underline decoration-[rgba(255,255,255,0.14)] underline-offset-4 transition-colors hover:text-white hover:decoration-white"
              >
                Member Profile
              </button>
              <button
                type="button"
                onClick={() => setUpdatesModalOpen(true)}
                className="underline decoration-[rgba(255,255,255,0.14)] underline-offset-4 transition-colors hover:text-white hover:decoration-white"
              >
                Release Notes
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[#6F6F6F]">
                  {col.title}
                </p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm font-medium text-[#A0A0A0] underline decoration-[rgba(255,255,255,0.14)] underline-offset-4 transition-colors hover:text-white hover:decoration-white"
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
        <div className="mt-10 border-t border-[rgba(255,255,255,0.14)] pt-5 text-center font-mono text-xs text-[#6F6F6F]">
          &copy; {new Date().getFullYear()} ZENITH. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
