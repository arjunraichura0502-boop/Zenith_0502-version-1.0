"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Shield, User, X } from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";
import { isStaffRole } from "@/lib/zenith-logic";

const NAV_LINKS = [
  { label: "Discover", href: "#welcome" },
  { label: "Academy", href: "#academy" },
  { label: "Ecosystem", href: "#market" },
  { label: "Feedback", href: "#feedback" },
  { label: "Contact", href: "#contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const {
    profile,
    firebaseUser,
    role,
    setProfileDrawerOpen,
    setBrandModalOpen,
  } = useZenith();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const displayLabel =
    profile.displayName.trim() ||
    firebaseUser?.displayName?.split(" ")[0] ||
    "Profile";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? "border-b border-border bg-background/95"
          : "border-b border-transparent bg-background/80"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Brand crest logo + wordmark (clickable website details explorer) */}
        <button
          type="button"
          onClick={() => setBrandModalOpen(true)}
          aria-label="Open ZENITH brand and platform details"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 text-left transition-opacity hover:opacity-85"
        >
          <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white">
            <Image
              src="/assets/aistudio/Zenith-logo1_5972ae20.png"
              alt="ZENITH crest logo"
              width={36}
              height={36}
              className="h-full w-full scale-[1.48] object-cover"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="font-display text-2xl font-semibold tracking-[0.24em] text-foreground">
            ZENITH
          </span>
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav className="hidden items-center gap-7 text-sm font-semibold text-foreground/85 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition-transform hover:after:scale-x-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Menu bar Profile control (plus private Ops Console link only for verified staff) */}
        <div className="flex items-center gap-3 shrink-0">
          {isStaffRole(role) ? (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-foreground whitespace-nowrap shrink-0 transition-colors hover:border-gold sm:inline-flex"
            >
              <Shield className="size-3.5 text-gold" />
              Ops Console
            </Link>
          ) : null}

          <button
            type="button"
            onClick={() => setProfileDrawerOpen(true)}
            aria-label="Open profile and account settings"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
          >
            <User className="size-3.5" />
            <span className="max-w-[110px] truncate">{displayLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            className="flex size-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-secondary lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-border bg-background lg:hidden"
          >
            <div className="flex flex-col gap-1 px-6 pb-5 pt-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground/85 transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
              {isStaffRole(role) ? (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-semibold text-gold-readable hover:bg-secondary"
                >
                  Operations Console
                </Link>
              ) : null}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
