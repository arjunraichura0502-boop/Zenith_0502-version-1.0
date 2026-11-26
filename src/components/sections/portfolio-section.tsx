import { Section } from "./section";
import { Reveal } from "./reveal";
import { EditorialVisual } from "./editorial-visual";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code2, Award, Wrench } from "lucide-react";

const columns = [
  { icon: Code2, title: "Featured Projects", items: ["Project one — [placeholder description]", "Project two — [placeholder description]", "Project three — [placeholder description]"] },
  { icon: Award, title: "Certificates", items: ["Certification one — [placeholder]", "Certification two — [placeholder]", "Certification three — [placeholder]"] },
  { icon: Wrench, title: "Skills & Technologies", items: ["Skill area one — [placeholder detail]", "Skill area two — [placeholder detail]", "Skill area three — [placeholder detail]"] },
];

export function PortfolioSection() {
  return (
    <Section id="portfolio" eyebrow="Create" title="Featured Work & Innovation" description="A living record of projects, experiments and capabilities — presented with care.">
      <Reveal>
        <div className="mb-10 grid items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
          <EditorialVisual variant="creativity" />
          <div>
            <p className="font-display text-3xl leading-tight text-foreground sm:text-4xl">Turn knowledge into something real.</p>
            <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">Explore the work behind the ideas: technical projects, creative experiments, certificates and the skills that make future opportunities possible.</p>
          </div>
        </div>
      </Reveal>
      <div className="grid gap-6 md:grid-cols-3">
        {columns.map((col) => (
          <Reveal key={col.title}>
            <Card className="h-full bg-white/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-champagne hover:shadow-md">
              <CardHeader>
                <col.icon className="mb-2 size-6 text-gold" />
                <CardTitle>{col.title}</CardTitle>
                <CardDescription>Placeholder content — add your real work here.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  {col.items.map((item) => <li key={item} className="flex gap-2.5"><span className="mt-2 size-1 shrink-0 rounded-full bg-gold" />{item}</li>)}
                </ul>
              </CardContent>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
