import { Section } from "./section";
import { Reveal } from "./reveal";
import { EditorialVisual } from "./editorial-visual";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Video, Clapperboard } from "lucide-react";

const formats = [
  { icon: Mic, title: "Podcasts", description: "Conversations on learning, building and the pursuit of mastery." },
  { icon: Clapperboard, title: "Interviews & Documentaries", description: "Long-form stories about people, ideas and the road to achievement." },
  { icon: Video, title: "Explainers", description: "Clear, visual breakdowns of concepts that deserve to be understood." },
];

export function MediaSection() {
  return (
    <Section id="media" eyebrow="Achieve" title="Stories in Sound & Motion" description="Ideas worth hearing, watching and passing on." className="bg-[#e8eff7]">
      <Reveal>
        <div className="mb-10 grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
          <div><p className="font-display text-3xl leading-tight text-foreground sm:text-4xl">Learn from the people who keep going.</p><p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">Podcasts, interviews, documentaries and explainers are planned for ZENITH — thoughtful media for a curious world.</p></div>
          <EditorialVisual variant="achievement" />
        </div>
      </Reveal>
      <div className="grid gap-6 md:grid-cols-3">
        {formats.map((format) => (
          <Reveal key={format.title}><Card className="h-full border-white/80 bg-white/70 shadow-sm hover:border-champagne"><CardHeader><format.icon className="mb-2 size-6 text-gold" /><CardTitle>{format.title}</CardTitle><CardDescription>{format.description}</CardDescription></CardHeader></Card></Reveal>
        ))}
      </div>
    </Section>
  );
}
