import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
        <Compass className="size-7 text-gold-readable" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-gold-readable">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        This summit hasn't been charted yet
      </h1>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
        The requested path does not exist or has been relocated within the ZENITH ecosystem.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <ArrowLeft className="size-4" />
          Back to ZENITH Home
        </Link>
      </div>
    </main>
  );
}
