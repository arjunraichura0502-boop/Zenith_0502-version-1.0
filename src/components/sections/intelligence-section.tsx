import { Section } from "./section";
import { Reveal } from "./reveal";
import { EditorialVisual } from "./editorial-visual";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, MessageSquareText, Route } from "lucide-react";

const features = [
  { icon: Brain, title: "Intelligent Study Help", description: "An assistant that understands your material and helps you master it." },
  { icon: MessageSquareText, title: "Guided Conversation", description: "Ask questions in plain language and receive clear, considered answers." },
  { icon: Route, title: "Personal Learning Paths", description: "Recommendations shaped around your goals, pace and interests." },
];

export function IntelligenceSection() {
  return (
    <Section id="intelligence" eyebrow="Think Bigger" title="ZENITH Intelligence" description="A future AI-assisted learning experience, designed to support curiosity rather than replace it." className="bg-[#f0eadf]">
      <Reveal>
        <div className="mb-10 grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="font-display text-3xl leading-tight text-foreground sm:text-4xl">Ask better questions. Understand more deeply.</p>
            <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">A preview of the tools being shaped for ZENITH: clear explanations, thoughtful prompts and learning paths that adapt to the way you think.</p>
          </div>
          <EditorialVisual variant="intelligence" />
        </div>
      </Reveal>
      <div className="grid gap-6 md:grid-cols-3">
        {features.map((feature) => (
          <Reveal key={feature.title}>
            <Card className="h-full border-white/80 bg-white/65 shadow-sm hover:border-champagne">
              <CardHeader>
                <feature.icon className="mb-2 size-6 text-gold" />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal><p className="mt-10 text-center text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">In development — coming to ZENITH</p></Reveal>
    </Section>
  );
}
