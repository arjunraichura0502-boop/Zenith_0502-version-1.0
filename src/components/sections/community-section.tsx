import { Section } from "./section";
import { Reveal } from "./reveal";
import { EditorialVisual } from "./editorial-visual";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Handshake, Presentation } from "lucide-react";

const pillars = [
  { icon: Users, title: "Peer Learning", description: "Meet learners, builders and curious minds who are moving in the same direction." },
  { icon: Handshake, title: "Collaboration", description: "Find partners for projects, study groups and shared ambitions." },
  { icon: Presentation, title: "Project Showcases", description: "Present your work, receive feedback and celebrate progress together." },
];

export function CommunitySection() {
  return (
    <Section id="community" eyebrow="Connect" title="Grow Together" description="A community where learning is shared and ambition is contagious." className="bg-[#dce8e2]">
      <Reveal>
        <div className="mb-10 grid items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
          <EditorialVisual variant="collaboration" />
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">The best progress is rarely made alone. ZENITH Community will bring together thoughtful conversations, supportive feedback, project collaboration and the small moments of encouragement that keep us moving.</p>
        </div>
      </Reveal>
      <div className="grid gap-6 md:grid-cols-3">
        {pillars.map((pillar) => (
          <Reveal key={pillar.title}>
            <Card className="h-full border-white/70 bg-white/60 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-white">
              <CardHeader>
                <pillar.icon className="mb-2 size-6 text-gold" />
                <CardTitle>{pillar.title}</CardTitle>
                <CardDescription>{pillar.description}</CardDescription>
              </CardHeader>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
