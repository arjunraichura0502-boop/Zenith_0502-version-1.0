import Link from "next/link";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Compass, Palette, GraduationCap } from "lucide-react";

const services = [
  { icon: Compass, title: "Consulting & Strategy", description: "Guidance on technology direction, product thinking and growth — tailored to your goals." },
  { icon: Palette, title: "Design & Development", description: "Thoughtful digital products: elegant interfaces, solid engineering and refined detail." },
  { icon: GraduationCap, title: "Mentorship & Training", description: "One-to-one and group guidance to help you or your team learn faster and build better." },
];

export function ServicesSection() {
  return (
    <Section id="services" eyebrow="Grow" title="What ZENITH Offers" description="Professional services for people and teams ready to move from possibility to progress." className="bg-[#f0eadf]">
      <div className="grid gap-6 md:grid-cols-3">
        {services.map((service) => (
          <Reveal key={service.title}>
            <Card className="h-full border-white/80 bg-white/70 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-champagne hover:shadow-md">
              <CardHeader><service.icon className="mb-2 size-6 text-gold" /><CardTitle>{service.title}</CardTitle><CardDescription>{service.description}</CardDescription></CardHeader>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal><div className="mt-12 text-center"><Button asChild size="lg" className="tracking-wide"><Link href="#contact">Enquire About a Service</Link></Button></div></Reveal>
    </Section>
  );
}
