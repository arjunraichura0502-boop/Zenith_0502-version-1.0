import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
}: SectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-24 sm:py-32", className)}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          {eyebrow ? (
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-gold">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="font-display text-4xl font-semibold tracking-wide text-foreground sm:text-5xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-5 leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
          <div className="mx-auto mt-8 h-px w-16 bg-gradient-to-r from-transparent via-champagne to-transparent" />
        </div>
        {children}
      </div>
    </section>
  );
}
