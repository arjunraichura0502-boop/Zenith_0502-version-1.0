"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Shield, User, X } from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";
import { isStaffRole } from "@/lib/zenith-logic";

const NAV_LINKS = [
  { label: "Discover", href: "/discover" },
  { label: "Academy", href: "/academy" },
  { label: "Ecosystem", href: "/ecosystem" },
  { label: "Workspace", href: "/creator" },
  { label: "Contact", href: "/contact" },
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
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[rgba(255,255,255,0.14)] bg-black/80 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-6 sm:px-10">
        {/* Logo */}
        <button
          type="button"
          onClick={() => setBrandModalOpen(true)}
          aria-label="Open ZENITH brand and platform details"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 text-left transition-opacity hover:opacity-80"
        >
          <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[rgba(255,255,255,0.14)] bg-white">
            <Image
              src="/assets/aistudio/Zenith-logo1_5972ae20.png"
              alt="ZENITH crest logo"
              width={32}
              height={32}
              className="h-full w-full object-contain p-1"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="font-display text-lg font-semibold tracking-[0.2em] text-white">
            ZENITH
          </span>
        </button>

        {/* Center navigation */}
        <nav className="hidden min-w-0 items-center justify-center gap-5 text-sm font-medium text-[#A0A0A0] xl:flex 2xl:gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3 shrink-0">
          {isStaffRole(role) ? (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-md border border-[rgba(255,255,255,0.14)] px-3 py-2 text-xs font-medium text-[#A0A0A0] whitespace-nowrap shrink-0 transition-colors hover:border-white hover:text-white xl:inline-flex"
            >
              <Shield className="size-3.5" />
              Ops
            </Link>
          ) : null}

          <button
            type="button"
            onClick={() => setProfileDrawerOpen(true)}
            aria-label="Open profile and account settings"
            className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-xs font-semibold text-black whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
          >
            <User className="size-3.5" />
            <span className="max-w-[110px] truncate">{displayLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            className="flex size-9 items-center justify-center rounded-md border border-[rgba(255,255,255,0.14)] text-white transition-colors hover:bg-white/5 xl:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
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
            className="overflow-hidden border-b border-[rgba(255,255,255,0.14)] bg-black xl:hidden"
          >
            <div className="flex flex-col gap-1 px-6 pb-5 pt-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2.5 text-base font-medium text-[#A0A0A0] transition-colors hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
              {isStaffRole(role) ? (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2.5 text-base font-semibold text-white hover:bg-white/5"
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
