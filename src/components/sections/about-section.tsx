import { EditorialVisual } from "./editorial-visual";
import { Section } from "./section";
import { Reveal } from "./reveal";

export function AboutSection() {
  return (
    <Section id="about" eyebrow="Why ZENITH Exists" title="A Higher Standard for Growth" description="Ancient curiosity, modern tools and a clear direction forward." className="bg-[#e9f0ea]">
      <Reveal>
        <div className="grid items-center gap-12 md:grid-cols-[0.85fr_1.15fr]">
          <EditorialVisual variant="achievement" />
          <div>
            <p className="leading-relaxed text-muted-foreground">
              ZENITH began with a simple conviction: ambitious people everywhere deserve the tools, guidance and environment to grow without limits. [Placeholder — replace with your personal story, origin and reason for building ZENITH.]
            </p>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              Education, technology and creativity are not separate pursuits — they reinforce each other. Learn deeply, build carefully, share generously and keep reaching toward your own summit.
            </p>
            <div className="mt-8 border-l-2 border-champagne pl-5 font-display text-2xl text-foreground">
              Your next chapter starts with one curious question.
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
