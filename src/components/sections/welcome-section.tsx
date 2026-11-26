import { EditorialVisual } from "./editorial-visual";
import { Section } from "./section";
import { Reveal } from "./reveal";

export function WelcomeSection() {
  return (
    <Section id="welcome" eyebrow="Discover" title="Welcome to ZENITH" description="One ecosystem, many paths — designed to move you forward.">
      <Reveal>
        <div className="grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-xl leading-relaxed text-foreground sm:text-2xl">
              Learn more. Think bigger. Build better. Go beyond.
            </p>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              ZENITH is a global ecosystem for education, technology, creativity and personal growth. It brings learning, making and opportunity together so knowledge becomes capability and ideas become meaningful achievements.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <div className="rounded-xl bg-[#e9f0ea] px-3 py-4">Discover</div>
              <div className="rounded-xl bg-[#e8eff7] px-3 py-4">Create</div>
              <div className="rounded-xl bg-[#dce8e2] px-3 py-4">Grow</div>
            </div>
          </div>
          <EditorialVisual variant="reading" />
        </div>
      </Reveal>
    </Section>
  );
}
