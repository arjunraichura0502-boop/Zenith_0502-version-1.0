import Link from "next/link";

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Platform",
    links: [
      { label: "About", href: "#about" },
      { label: "Portfolio", href: "#portfolio" },
      { label: "Services", href: "#services" },
    ],
  },
  {
    title: "Ecosystem",
    links: [
      { label: "Academy", href: "#academy" },
      { label: "Market", href: "#market" },
      { label: "Community", href: "#community" },
    ],
  },
  {
    title: "More",
    links: [
      { label: "Journal", href: "#journal" },
      { label: "Media", href: "#media" },
      { label: "Contact", href: "#contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-[#e9f0ea] py-14">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <p className="font-display text-2xl font-semibold tracking-[0.35em] text-foreground">
              ZENITH
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              A global ecosystem for learning, creating, discovering
              opportunities and turning ideas into meaningful achievements.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                  {col.title}
                </p>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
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
        <div className="mt-12 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} ZENITH. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
