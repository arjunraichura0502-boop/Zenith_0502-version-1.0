"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { EditorialVisual } from "./editorial-visual";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, FileText, ListChecks } from "lucide-react";

const paths = {
  discover: { label: "Discover", title: "Find your direction", description: "Explore subjects, ideas and possibilities until curiosity starts to feel like a path." },
  build: { label: "Build", title: "Practice with purpose", description: "Turn concepts into capability through projects, quizzes, notes and steady repetition." },
  achieve: { label: "Achieve", title: "Make progress visible", description: "Reflect on what you know, share what you have made and take your next confident step." },
} as const;

type PathKey = keyof typeof paths;

const resources = [
  { icon: BookOpen, title: "Learning Paths", description: "Clear routes through subjects, skills and goals — from first principles to confident practice." },
  { icon: ListChecks, title: "Practice & Quizzes", description: "Interactive questions and recall tools designed to turn passive reading into active understanding." },
  { icon: FileText, title: "Study Materials", description: "Notes, guides and resources organised to make studying calm, focused and effective." },
];

export function AcademySection() {
  const [activePath, setActivePath] = useState<PathKey>("discover");
  const path = paths[activePath];

  return (
    <Section id="academy" eyebrow="Learn" title="ZENITH Academy" description="A calm, capable learning space for the skills that shape your future." className="bg-[#e8eff7]">
      <Reveal>
        <div className="mb-10 grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="font-display text-3xl leading-tight text-foreground sm:text-4xl">Study with direction. Practice with purpose.</p>
            <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">From structured notes and subject guides to quizzes, flashcards and future study dashboards, Academy will make it easier to move from curiosity to capability.</p>
            <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Learning journey">
              {(Object.keys(paths) as PathKey[]).map((key) => (
                <button key={key} type="button" role="tab" aria-selected={activePath === key} onClick={() => setActivePath(key)} className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${activePath === key ? "bg-primary text-primary-foreground shadow-sm" : "bg-white/70 text-muted-foreground hover:bg-white hover:text-foreground"}`}>
                  {paths[key].label}
                </button>
              ))}
            </div>
            <motion.div key={activePath} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 border-l-2 border-champagne pl-5">
              <p className="font-display text-2xl text-foreground">{path.title}</p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{path.description}</p>
            </motion.div>
          </div>
          <EditorialVisual variant="digital" />
        </div>
      </Reveal>
      <div className="grid gap-6 md:grid-cols-3">
        {resources.map((resource) => (
          <Reveal key={resource.title}>
            <Card className="h-full border-white/80 bg-white/75 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-champagne hover:shadow-md">
              <CardHeader><resource.icon className="mb-2 size-6 text-gold" /><CardTitle>{resource.title}</CardTitle><CardDescription>{resource.description}</CardDescription></CardHeader>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
