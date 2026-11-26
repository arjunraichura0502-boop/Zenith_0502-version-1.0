import { Section } from "./section";
import { Reveal } from "./reveal";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutTemplate, Download, Library } from "lucide-react";

const categories = [
  { icon: LayoutTemplate, title: "Templates", description: "Ready-to-use templates for documents, projects and creative work." },
  { icon: Download, title: "Digital Products", description: "Carefully crafted downloadable resources you can use immediately." },
  { icon: Library, title: "Educational Resources", description: "Study materials and learning aids, available for direct download." },
];

export function MarketSection() {
  return (
    <Section id="market" eyebrow="Practice" title="ZENITH Market" description="Resources that help you organise your thinking, sharpen your work and keep moving." className="bg-[#e9f0ea]">
      <div className="grid gap-6 md:grid-cols-3">
        {categories.map((category) => (
          <Reveal key={category.title}>
            <Card className="h-full border-white/80 bg-white/75 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-champagne hover:shadow-md">
              <CardHeader><category.icon className="mb-2 size-6 text-gold" /><CardTitle>{category.title}</CardTitle><CardDescription>{category.description}</CardDescription></CardHeader>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal><p className="mt-10 text-center text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">Digital marketplace — coming soon</p></Reveal>
    </Section>
  );
}
