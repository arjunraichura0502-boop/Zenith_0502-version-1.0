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
    <section id={id} className={cn("scroll-mt-20 py-12 sm:py-16", className)}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto mb-9 max-w-2xl text-center">
          {eyebrow ? (
            <p className="mx-auto mb-2 text-xs font-semibold tracking-wider uppercase text-gold-readable">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground [text-wrap:balance] sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="mx-auto mt-3 text-base leading-[1.68] text-muted-foreground">
              {description}
            </p>
          ) : null}
          <div className="mx-auto mt-5 h-px w-14 bg-gradient-to-r from-transparent via-champagne to-transparent" />
        </div>
        {children}
      </div>
    </section>
  );
}
