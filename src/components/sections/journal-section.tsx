import { Section } from "./section";
import { Reveal } from "./reveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Quote } from "lucide-react";

const articles = [
  {
    title: "The Discipline of Small Steps",
    excerpt:
      "[Placeholder — a short reflection on how consistent, modest progress compounds into real achievement.]",
    tag: "Learning",
  },
  {
    title: "Designing for Understanding",
    excerpt:
      "[Placeholder — notes on crafting educational material that respects the learner's attention.]",
    tag: "Craft",
  },
  {
    title: "Why Ambition Needs Patience",
    excerpt:
      "[Placeholder — thoughts on pairing high goals with sustainable daily practice.]",
    tag: "Motivation",
  },
];

export function JournalSection() {
  return (
    <Section
      id="journal"
      eyebrow="Journal & Motivation"
      title="Words Worth Reading"
      description="Articles, learning experiences and a daily thought to keep you moving."
      className="bg-[#f0eadf]"
    >
      <Reveal>
        <Card className="mb-6 border-white/80 bg-white/75 shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 py-4 text-center">
            <Quote className="size-6 text-gold" />
            <blockquote className="font-display text-xl italic leading-relaxed text-foreground sm:text-2xl">
              &ldquo;Live as if you were to die tomorrow. Learn as if you were
              to live forever.&rdquo;
            </blockquote>
            <p className="text-sm tracking-wide text-muted-foreground">
              — Attributed to Mahatma Gandhi
            </p>
            <p className="max-w-lg text-xs leading-relaxed text-muted-foreground/70">
              Widely attributed to Gandhi; the earliest known sources are
              from the 20th century and the exact original wording is debated.
            </p>
          </CardContent>
        </Card>
      </Reveal>
      <div className="grid gap-6 md:grid-cols-3">
        {articles.map((article) => (
          <Reveal key={article.title}>
            <Card className="h-full bg-white/75 shadow-sm hover:border-champagne">
              <CardHeader>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                  {article.tag}
                </p>
                <CardTitle>{article.title}</CardTitle>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {article.excerpt}
                </p>
              </CardHeader>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
